'use client';
import {useEffect, useRef, useState} from 'react';
import {Maximize, Pause, Play, Radio} from 'lucide-react';

const TAU = Math.PI * 2;
const rings = 192, sides = 96;
// Skew the cross sections along the orbit so each filament sweeps across the torus.
const mesh = Array.from({length:rings}, (_,i) => Array.from({length:sides},(_,j) => {
  const u = i / rings * TAU, v = j / sides * TAU;
  const orbit = u + .67*Math.sin(v) + .13*Math.sin(v+2*u);
  const radius = .98 + .47*Math.cos(v) + .07*Math.cos(2*orbit-.7);
  return [radius*Math.cos(orbit)*1.05, radius*Math.sin(orbit), .42*Math.sin(v)+.14*Math.sin(2*orbit+.6)];
}));

export default function Flux() {
  const canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const pointer = useRef({x:0,y:0}), pulse = useRef(-10000);
  const [paused,setPaused] = useState(false);
  const [expanded,setExpanded] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  const [count,setCount] = useState(0);
  useEffect(()=>{
    if(!expanded) return;
    const escape = (e:KeyboardEvent)=> {if(e.key==='Escape'){setExpanded(false);control.current?.focus();}};
    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[expanded]);
  useEffect(()=>{
    const el = canvas.current!, parent = box.current!, ctx = el.getContext('2d');
    if(!ctx) return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,frame=0,visible=true,angle=0,last=0,mx=0,my=0;
    function draw(now:number) {
      if(!ctx || !width || !height) return;
      const animate=!motion.matches && !paused;
      if(animate) {angle+=.0018;mx+=(pointer.current.x-mx)*.09; my+=(pointer.current.y-my)*.09;}
      ctx.clearRect(0,0,width,height);
      const scale=Math.min(width*.293,height*.30);
      const ax=.67+my*.17+.045*Math.sin(angle), az=-.54+mx*.12, ay=.14+.17*Math.sin(angle);
      const sx=Math.sin(ax),cx=Math.cos(ax),sz=Math.sin(az),cz=Math.cos(az),sy=Math.sin(ay),cy=Math.cos(ay);
      const projected=mesh.map((row,index)=>{
        const path=new Path2D();
        let depth=0;
        row.forEach(([x,y,z],j)=>{
        const x1=x*cy+z*sy,z1=-x*sy+z*cy;
        const y1=y*cx-z1*sx,z2=y*sx+z1*cx;
        const factor=scale*4.9/(4.9-z2*.48);
        const screenX=width*.515+(x1*cz-y1*sz)*factor;
        const screenY=height*.493+(x1*sz+y1*cz)*factor;
        if(j===0)path.moveTo(screenX,screenY);
        else path.lineTo(screenX,screenY);
        depth+=z2;
        });
        path.closePath();
        return {path,depth:depth/sides,index};
      }).sort((a,b)=>a.depth-b.depth);
      const progress=(now-pulse.current)/1400;
      for(const {path,index,depth} of projected){
        const wave= progress>=0 && progress<1 ? Math.max(0,1-Math.abs(index/rings-progress)*14) : 0;
        const light=Math.min(1,.51+.29*depth+.13*Math.cos(index/rings*TAU*2-.6)+wave);
        ctx.fillStyle='rgba(9,13,4,.085)';
        ctx.fill(path);
        ctx.strokeStyle='rgb('+Math.round(61+light*157)+','+Math.round(85+light*170)+','+Math.round(12+light*60)+')';
        ctx.lineWidth=Math.max(.62,scale*.0042);
        ctx.stroke(path);
      }
    }
    function tick(now:number){frame=0;if(!visible || document.hidden)return;
      if(now-last>49){draw(now);last=now;}
      if(!paused&&!motion.matches)frame=requestAnimationFrame(tick);
    }
    const refresh=()=>{cancelAnimationFrame(frame);draw(performance.now());if(visible&&!document.hidden&&!paused&&!motion.matches)frame=requestAnimationFrame(tick);};
    const resize=new ResizeObserver(()=>{width=parent.clientWidth;height=parent.clientHeight;const dpr=Math.min(devicePixelRatio,1.5);el.width=width*dpr;el.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);refresh();});
    resize.observe(parent);
    const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});watch.observe(parent);
    motion.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
    return ()=>{cancelAnimationFrame(frame);resize.disconnect();watch.disconnect();motion.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[paused,count]);
  return <div className={'instrument'+(expanded?' expanded':'')} ref={box}
    onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1};}}
    onPointerLeave={()=>{pointer.current={x:0,y:0}}}>
    <div className="scope" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="model-id mono"><span className="square"/>FIG. 01 <b>/</b> FLUX TORUS</div>
    <canvas ref={canvas} aria-label="Lime wireframe torus representing a continuous flow of data" role="img"/>
    <span className="axis axis-y" aria-hidden="true">Y</span><span className="axis axis-x" aria-hidden="true">X</span>
    <div className="model-bar"><button className="signal mono" onClick={()=>{pulse.current=performance.now();setCount(v=>v+1);}}><Radio size={15}/> {count?'PULSE '+String(count).padStart(2,'0'):'SEND PULSE'}</button>
    <div><button aria-label={paused?'Resume model animation':'Pause model animation'} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
    <button ref={control} aria-label={expanded?'Close expanded model':'Expand model'} aria-pressed={expanded} onClick={()=>setExpanded(!expanded)}><Maximize size={14}/></button></div></div>
  </div>
}
