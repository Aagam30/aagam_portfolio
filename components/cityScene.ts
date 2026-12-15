// Orthographic camera. The same projected roofs position the links and the drawing.
import {projects} from '../lib/content';

type Project=typeof projects[number]['art'];
type Point=[number,number];
type Building={x:number;z:number;size:number;height:number;id?:Project;skin:number};

const landmarks:Building[]=[
  {x:-2,z:-2,size:1.22,height:3.16,id:'recall',skin:0},
  {x:-2,z:2,size:1.31,height:2.32,id:'lake',skin:1},
  {x:2,z:-2,size:1.16,height:2.25,id:'health',skin:2},
  {x:2,z:2,size:1.37,height:1.58,id:'contract',skin:3}
];

export function createCity(){
  let seed=146;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const blocks=[...landmarks];
  for(let x=-7;x<7;x++)for(let z=-7;z<7;z++){
    if(Math.abs(x-z)>9 || x+z>8 || (Math.abs(x)<4 && Math.abs(z)<4))continue;
    if(rand()<.27)continue;
    const far=x+z<-6;
    blocks.push({x:x+.5,z:z+.5,size:.32+rand()*.45,height:.09+rand()**2*(far?1.65:.82),skin:4});
  }
  for(const {x,z} of landmarks){
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        blocks.push({x:x+.93*side,z:z+.93*sign,size:.34,height:.15+rand()*.46,skin:4});
      }
    }
  }
  // Cache lit window patterns once. Map each texture to the visible wall planes.
  const skins=Array.from({length:5},(_,i)=>{
    const tile=document.createElement('canvas');
    tile.width=144;
    tile.height=340;
    const g=tile.getContext('2d')!;
    const gradient=g.createLinearGradient(0,0,0,340);
    gradient.addColorStop(0,i===4?'#263327':'#52664d');
    gradient.addColorStop(.19,'#16221e');
    gradient.addColorStop(.8,'#0a100e');
    gradient.addColorStop(1,'#263622');
    g.fillStyle=gradient;
    g.fillRect(0,0,144,340);
    for(let y=4;y<340;y+=9){
      g.fillStyle='#02070a88';
      g.fillRect(0,y+5,144,3);
      for(let x=4;x<142;x+=10){
        const lit=rand();
        g.fillStyle=lit>.95?'#f4ffb6':lit>.72?'#afdf72':lit>.55?'#658665':'#304235';
        g.fillRect(x,y,i===1?8:5,i===2?6:4);
      }
    }
    g.fillStyle='#060d0d';
    for(let x=0;x<144;x+=i===0?24:48)g.fillRect(x,0,4,340);
    return tile;
  });

  const hits=new Map<Project,Path2D>();
  function render(c:CanvasRenderingContext2D,w:number,h:number,time:number,turn:number,tilt:number,active?:string){
    hits.clear();
    c.clearRect(0,0,w,h);
    const angle=Math.PI/4+turn*.145;
    const slope=.405+tilt*.045;
    const scale=Math.min(w/9.4,(h-48)/7.9);
    const heightScale=scale*Math.sqrt(1-slope*slope);
    const u=Math.cos(angle),v=Math.sin(angle);
    const base=(h+12)/2+scale*1.18;
    const depth=(x:number,z:number)=>v*x+u*z;
    const project=(x:number,z:number,y=0):Point=>[w/2+(u*x-v*z)*scale,base+depth(x,z)*slope*scale-y*heightScale];
    const path=(points:Point[])=>{
      const shape=new Path2D();
      shape.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)shape.lineTo(...points[i]);
      return shape;
    };
    function stroke(points:Point[],color:string,width=1){
      c.strokeStyle=color;
      c.lineWidth=width;
      c.stroke(path(points));
    }
    function polygon(points:Point[],color:string,edge?:string){
      const p=path(points);
      p.closePath();
      c.fillStyle=color;
      c.fill(p);
      if(edge){c.strokeStyle=edge;c.lineWidth=.85;c.stroke(p);}
      return p;
    }
    function glow([x,y]:Point,r:number,color:string){
      const grad=c.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,color);
      grad.addColorStop(1,'#baff4400');
      c.fillStyle=grad;
      c.fillRect(x-r,y-r,r*2,r*2);
    }
    // Circuit streets with a raised median and independent lanes in each direction.
    for(let i=-12;i<=12;i++){
      const major=i%3===0 && Math.abs(i)<7;
      for(const axis of [0,1]){
        const lane=(t:number,offset=0)=>axis?project(i+offset,t):project(t,i+offset);
        stroke([lane(-15),lane(15)],major?'#435537':'#273024',major?scale*.14:.65);
        if(!major)continue;
        stroke([lane(-15),lane(15)],'#0b140d',scale*.105);
        stroke([lane(-15),lane(15)],'#99c544',.7);
        for(const direction of [-1,1]){
          const offset=direction*.061;
          stroke([lane(-15,offset),lane(15,offset)],'#87b74788',.75);
          for(let j=0;j<5;j++){
            const t=direction*((time*1.47+j*4+i*.7+axis*2+20)%20-10);
            const head=lane(t,offset);
            const tail=lane(t-.56*direction,offset);
            const beam=c.createLinearGradient(...tail,...head);
            beam.addColorStop(0,'#c6ff5700');
            beam.addColorStop(1,'#edffa9');
            c.strokeStyle=beam;
            c.lineWidth=1.9;
            c.stroke(path([tail,head]));
            glow(head,scale*.14,'#bcff40bb');
          }
        }
      }
    }
    const labels=new Map<Project,Point>();
    const rise=Math.min(1,time*1.4);
    for(const b of blocks.sort((a,b)=>depth(a.x,a.z)-depth(b.x,b.z))){
      const {x,z,size,id,skin}=b;
      const hot=id!==undefined && active===id;
      const high=b.height*(1-Math.pow(1-rise,3));
      const lime=hot?'#fcffcf':'#c8fe63';
      const tone=id?lime:'#647f56';
      const at=(y:number,dx=0,dz=0)=>project(x+dx,z+dz,y);
      function roof(y:number,r:number):Point[]{
        return [at(y,-r,-r),at(y,r,-r),at(y,r,r),at(y,-r,r)];
      }
      function box(bottom:number,top:number,width:number,light=false,glass=true){
        const cap=roof(top,width/2),foot=roof(bottom,width/2);
        for(let side=1;side<=2;side++){
          const a=cap[side],d=cap[side+1];
          const wall=polygon([a,d,foot[side+1],foot[side]],'#101b15');
          if(glass){
            c.save();
            const panelHeight=Math.min(340,Math.max(36,(top-bottom)*143));
            const panelWidth=id?144:72;
            c.transform((d[0]-a[0])/panelWidth,(d[1]-a[1])/panelWidth,0,(top-bottom)*heightScale/panelHeight,...a);
            c.drawImage(skins[skin],0,0,panelWidth,panelHeight,0,0,panelWidth,panelHeight);
            c.restore();
          }
          c.fillStyle=side===2?'#03090977':'#879a7414';
          c.fill(wall);
          stroke([a,foot[side]],id?'#caff7177':'#65806955',.8);
        }
        polygon(cap,id?'#384d32':'#263026',light?lime:'#657956');
        if(light)stroke([cap[1],cap[2],cap[3]],lime,hot?2.7:1.6);
      }
      if(!id){
        c.globalAlpha=.61;
        box(0,high,size);
        c.globalAlpha=1;
        continue;
      }
      const platform=roof(.02,1.2);
      glow(at(.02),scale*1.43,hot?'#bfff5ecc':'#a6f83e55');
      polygon(platform,'#111d16','#718950');
      box(.025,.12,1.82,true,false);
      box(.12,.24,1.61,false,false);
      const top=Math.max(.26,high);
      if(id==='lake'){
        // Stacked slabs with bright floor plates.
        for(let j=0;j<5;j++){
          const a=.24+(top-.24)*j/5;
          box(a,a+(top-.24)/5,size-j*.065,true);
        }
      }else if(id==='recall'){
        box(.24,top*.68+.08,size);
        box(top*.68+.08,top*.9+.04,size*.82,true);
        box(top*.9+.04,top+.06,size*.6,true);
        for(const dx of [-.45,-.22,0,.22,.45]){
          stroke([at(.24,dx,size/2),at(top*.68+.08,dx,size/2)],'#bdff6988',1.3);
        }
      }else{
        box(.24,top,size,true);
        if(id==='health'){
          for(const side of [0,1]){
            const face=(t:number,y:number)=>side?at(y,t,size/2):at(y,size/2,t);
            const mid=top*.69;
            stroke([face(-.28,mid),face(.28,mid)],lime,scale*.145);
            stroke([face(0,mid-.28),face(0,mid+.28)],lime,scale*.145);
          }
        }else{
          for(let i=0;i<3;i++){
            const y=top*(.43+.18*i);
            stroke(roof(y,size/2).slice(1),'#c6f776bb',1.6);
          }
        }
      }
      box(top+.07,top+.16,size*.43,true,false);
      const pin=at(top+.39);
      stroke([at(top+.16),pin],tone,1.3);
      glow(pin,scale*(.22+.05*Math.sin(time*3+x)),hot?'#ffffff':'#bdff52cc');
      c.fillStyle='#fcffdb';
      c.beginPath();c.arc(...pin,2.5,0,Math.PI*2);c.fill();
      if(hot)glow(at(top),scale*1.18,'#cbff6844');
      // A single silhouette also covers the seams between glass panels and slabs.
      const cap=roof(top+.12,size*.55),foot=roof(.06,size*.55);
      const target=path([cap[0],cap[1],foot[1],foot[2],foot[3],cap[3]]);
      target.closePath();
      hits.set(id,target);
      labels.set(id,pin);
    }
    return labels;
  }
  return {render,hits};
}
