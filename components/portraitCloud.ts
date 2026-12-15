// The studio image supplies color and detail. Depth is an artistic approximation
// of the visible side of the head and shoulders, not a biometric measurement.
const silhouette = 'M381 220 Q359 155 397 127 Q410 105 452 97 Q472 81 505 99 Q557 100 563 158 L560 204 Q570 195 573 215 Q574 251 551 261 L543 260 Q543 318 549 348 L570 357 L691 405 Q720 408 738 473 L761 548 Q760 571 774 598 L794 678 L800 704 L797 718 Q820 749 774 810 L748 868 L715 912 L681 958 L651 1028 L665 1087 L666 1200 H292 L299 1041 L285 970 L264 914 L235 824 L224 747 L234 708 L225 701 L246 637 L253 580 Q256 501 294 441 L393 387 L426 370 Q427 343 421 307 L402 278 Q382 288 381 220 Z M350 746 L328 838 L329 895 L333 884 Z M676 656 L662 765 L675 851 L692 811 L714 739 L700 717 Z';
const {sin,cos,sqrt,max,min,abs} = Math;
const clamp = (t:number) => min(1,max(0,t));
function ramp(t:number){
  const u=clamp(t);
  return u*u*(3-2*u);
}

function relief(x:number,y:number){
  const dome=(cx:number,cy:number,rx:number,ry:number)=>
    sqrt(max(0,1-((x-cx)/rx)**2-((y-cy)/ry)**2));
  const face=91*dome(473,207,111,144);
  const nose=17*dome(470,231,26,42)**3;
  const cheeks=7*(dome(422,238,40,36)**2+dome(520,238,40,36)**2);
  const neck=61*dome(484,356,69,141);
  const chest=132*dome(492,621,290,280);
  return max(face+nose+cheeks,neck,chest);
}

type Particle={
  x:number;y:number;z:number;seed:number;tone:number;drift:number;pitch:number;
};
export type SceneState={
  time:number; reveal:number; yaw:number; pitch:number;
  cursorX:number; cursorY:number; force:number;
};

export function makePortrait(photo:HTMLImageElement){
  const layer=document.createElement('canvas');
  layer.width=960;
  layer.height=840;
  const ctx=layer.getContext('2d',{willReadFrequently:true});
  if(!ctx) return;
  ctx.clip(new Path2D(silhouette),'evenodd');
  ctx.drawImage(photo,0,0,960,1200);
  const frame=ctx.getImageData(0,0,960,840);
  const pixels=frame.data;
  let seed=31;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const points:Particle[]=[];
  const dust:Particle[]=[];
  const boundary=(y:number)=> (y<346?531:533+(y-346)*.30)+9*sin(y*.068)+6*sin(y*.2);
  // Use denser samples around the eyes and glasses. Stagger the rows to
  // keep fine details when projecting the points onto a narrow phone.
  for(let y=80;y<820;y+=y<350?2:4){
    const pitch=y<350?2:4;
    const edge=boundary(y);
    for(let x=180+y/2%2;x<825;x+=pitch){
      const at=(y*960+x)*4;
      if(pixels[at+3]<120)continue;
      const light=(pixels[at]+2*pixels[at+1]+pixels[at+2])/1020;
      const border=!pixels[at-4*pitch+3]||!pixels[at+4*pitch+3]||!pixels[at-960*4*pitch+3];
      const tone=clamp((border ? .72:0)+light*1.18+(y>340 ? .045:0));
      const p={x:x-475,y:y-393,z:relief(x,y)-50,seed:random(),tone,drift:0,pitch};
      points.push(p);
      const spill=ramp((x-edge+23)/94);
      if(spill>0 && random()<spill*.66){
        dust.push({...p,drift:spill*(.12+random()**2*1.4)});
      }
      if(border && random()<.55) dust.push({...p,drift:(x<470?-1:1)*random()*.62});
    }
  }
  // Preserve the face at native resolution, then break up the exposed edge
  // into short, offset strips that feed the moving point cloud.
  for(let y=0;y<840;y++){
    const edge=boundary(y)+random()*10+sin(Math.floor(y/5)*12.73)*17;
    for(let x=180;x<825;x++){
      const at=(y*960+x)*4;
      if(!pixels[at+3])continue;
      const l=(pixels[at]*.29+pixels[at+1]*.6+pixels[at+2]*.11);
      const tone=(l-16)*1.22+11;
      pixels[at]=tone*.86+pixels[at]*.14;
      pixels[at+1]=tone*.87+pixels[at+1]*.14;
      pixels[at+2]=tone*.82+pixels[at+2]*.14;
      pixels[at+3]*=1-ramp((x-edge+random()*24)/74);
    }
  }
  ctx.putImageData(frame,0,0);
  const palette=Array.from({length:64},(_,i)=>{
    const light=i/63;
    return 'rgb('+Math.round(31+213*light)+','+Math.round(63+192*light)+','+Math.round(18+187*light**3)+')';
  });

  return function draw(c:CanvasRenderingContext2D,w:number,h:number,state:SceneState){
    const {time,reveal,yaw,pitch,force}=state;
    const scale=min(w/729,h/654);
    const cy=h*.51;
    const xCenter=w*.48;
    const dx=(state.cursorX-xCenter)/scale;
    const dy=(state.cursorY-cy)/scale;
    const assemble=ramp(reveal/.76);
    const cloud=1-ramp((reveal-.65)/.35);
    const angle=yaw*.07-.84*(1-assemble);
    const ca=cos(angle),sa=sin(angle);
    const float=sin(time*1.1)*3.2;
    const inspect=force>.02 && cloud<.01;
    c.clearRect(0,0,w,h);
    c.save();
    c.translate(xCenter,cy+float);
    c.scale(scale,scale);
    if(cloud<1){
      c.save();
      c.globalAlpha=1-cloud;
      c.translate(17*yaw,pitch*25);
      c.drawImage(layer,-475,-393);
      c.restore();
      if(inspect){
        c.save();
        const mask=c.createRadialGradient(dx,dy,0,dx,dy,104);
        mask.addColorStop(0,'#000');
        mask.addColorStop(.54,'#000d');
        mask.addColorStop(1,'#0000');
        c.globalCompositeOperation='destination-out';
        c.globalAlpha=force;
        c.fillStyle=mask;
        c.fillRect(dx-104,dy-104,208,208);
        c.restore();
      }
    }

    function project(p:Particle,spray:boolean){
      const {x,y,z,seed,tone,drift}=p;
      let u=x*ca+z*sa;
      let v=y,d=z*ca-x*sa;
      let shine=0;
      if(spray){
        const t=(seed+time*(.078+seed*.047))%1;
        const wave=sin(t*6.283);
        u+=drift*(43+172*t)+19*yaw;
        v+=drift*(43*wave-88*t)+pitch*30;
        d+=drift*65*wave;
        shine=.28+.54*sin(t*3.14159)+tone*.25;
        if(t<.08 || t>.9) shine*=min(t/.08,(1-t)*10);
      }else if(assemble<1){
        const mix=1-ramp((reveal-.18*seed-.00017*(y+300))/.47);
        const swirl=x*.018+seed*4+time*4;
        u+=(x*.55+122*sin(swirl)+170*(seed-.5))*mix;
        v+=(-y*.86+97*cos(swirl)+120*sin(x*.012+time*4)+150*(seed-.5))*mix;
        d+=mix*(seed-.5)*860;
      }
      // Repel points near the pointer, preserving the rest of the face.
      if(force>.01){
        const ax=u-dx,ay=v-dy;
        const push=force*max(0,1-(ax*ax+ay*ay)/9600)**3;
        u+=ax*push*(spray?1.7:.32);
        v+=ay*push*(spray?1.7:.32);
        d+=push*26;
        shine+=push*.16;
      }
      const perspective=1/(1-d/(1120+1000*assemble));
      const px=u*perspective,py=v*perspective;
      const scanLight=spray?0:max(0,1-abs(py-(time*165%980-440))/28);
      const glow=clamp(tone+shine+scanLight*.48+(1-assemble)*seed*.69);
      const size=(spray ? .85+seed**5*3.6:p.pitch*(.45+.46*glow))*perspective;
      c.fillStyle=palette[Math.round(63*glow)];
      c.fillRect(px-size/2,py-size/2,spray && seed>.977?size*3:size,size);
    }
    if(inspect){
      for(const point of points){
        const distance=(point.x-dx)**2+(point.y-dy)**2;
        if(distance>110**2) continue;
        c.globalAlpha=force*ramp((110**2-distance)/8500);
        project(point,false);
      }
    }else if(cloud>.005){
      c.globalAlpha=cloud;
      for(const point of points)project(point,false);
    }
    c.globalAlpha=assemble;
    for(const point of dust)project(point,true);
    c.restore();
  };
}
