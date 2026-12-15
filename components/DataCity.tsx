'use client';

import {useEffect, useRef} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {projects} from '../lib/content';
import {createCity} from './cityScene';

const labels={recall:'RecallGraph',lake:'DataOps',health:'Health AI',contract:'Contracts'};

export default function DataCity({paused}:{paused:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const links=useRef(new Map<string,HTMLAnchorElement>());
  const playback=useRef({paused,refresh:()=>{}});
  useEffect(()=>{
    playback.current.paused=paused;
    playback.current.refresh();
  },[paused]);
  useEffect(()=>{
    const el=canvas.current;
    const ctx=el?.getContext('2d');
    if(!el||!ctx)return;
    const city=createCity();
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const buttons=links.current;
    const padding=new Map<string,number>();
    const player=playback.current;
    let time=0,last=0,raf=0,w=0,h=0,visible=false;
    let yaw=0,pitch=0,tx=0,ty=0;
    let active:string|undefined;
    function frame(now:number){
      raf=0;
      if(!visible||document.hidden||!w||!h||!ctx)return;
      const playing=!player.paused&&!motion.matches;
      if(playing && now-last<32){refresh();return;}
      const dt=Math.min((now-last)/1000,.06);
      last=now;
      if(playing){
        time+=dt;
        const ease=1-Math.exp(-dt*5);
        yaw+=((tx*.67+Math.sin(time*.42)*.33)-yaw)*ease;
        pitch+=(ty-pitch)*ease;
      }else{
        time=Math.max(time,1);
      }
      const pins=city.render(ctx,w,h,time,yaw,pitch,active);
      for(const [id,[x,y]] of pins){
        const link=buttons.get(id);
        if(!link)continue;
        const half=padding.get(id)??0;
        const left=Math.max(half,Math.min(w-half,x));
        link.style.transform='translate('+left+'px,'+y+'px) translate(-50%,calc(-100% - 10px))';
        link.style.visibility='visible';
        link.classList.toggle('active',id===active);
      }
      if(playing)refresh();
    }
    function refresh(){
      if(!raf)raf=requestAnimationFrame(frame);
    }
    player.refresh=refresh;
    const size=new ResizeObserver(([entry])=>{
      w=entry.contentRect.width;
      h=entry.contentRect.height;
      for(const [id,link] of buttons)padding.set(id,link.offsetWidth/2+3);
      const dpr=Math.min(2,devicePixelRatio);
      el.width=Math.round(w*dpr);
      el.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      refresh();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
    size.observe(el);
    observer.observe(el);
    function hit(e:MouseEvent){
      const {left,top}=el!.getBoundingClientRect();
      const x=e.clientX-left,y=e.clientY-top;
      const ratio=ctx!.getTransform().a;
      for(const [id,path] of Array.from(city.hits).reverse()){
        if(ctx!.isPointInPath(path,x*ratio,y*ratio))return id;
      }
    }
    function highlight(id?:string){
      active=id;
      el!.style.cursor=id?'pointer':'default';
      refresh();
    }
    function move(e:PointerEvent){
      if(e.pointerType!=='mouse')return;
      const id=hit(e);
      if(!id){
        tx=e.offsetX/w*2-1;
        ty=e.offsetY/h*2-1;
      }
      highlight(id);
    }
    function leave(){tx=ty=0;highlight();}
    function click(e:MouseEvent){
      const id=hit(e);
      if(id)buttons.get(id)?.click();
    }
    const focus=(event:Event)=>highlight((event.currentTarget as HTMLElement).dataset.tower);
    const events=new AbortController();
    const options={signal:events.signal};
    for(const link of buttons.values()){
      link.addEventListener('focus',focus,options);
      link.addEventListener('pointerenter',focus,options);
      link.addEventListener('blur',leave,options);
      link.addEventListener('pointerleave',leave,options);
    }
    el.addEventListener('pointermove',move,options);
    el.addEventListener('pointerleave',leave,options);
    el.addEventListener('click',click,options);
    document.addEventListener('visibilitychange',refresh,options);
    motion.addEventListener('change',refresh,options);
    return ()=>{
      events.abort();
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(raf);
    };
  },[]);
  return <div className="city" role="group" aria-label="Data City projects">
    <canvas ref={canvas} aria-hidden="true"/>
    {projects.map(({art,name})=><a key={art} data-tower={art}
      ref={node=>{if(node)links.current.set(art,node);else links.current.delete(art);}}
      href={'#case-'+art} aria-label={'Open '+name+' case study'} className="tower mono">
      {labels[art]}<ArrowUpRight size={12}/>
    </a>)}
    <div className="city-caption mono">Select a tower to explore a project</div>
  </div>;
}
