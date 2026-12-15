'use client';

import {useEffect, useRef, useState} from 'react';
import {Aperture, ArrowUpRight, Pause, Play, RotateCcw, Building2} from 'lucide-react';
import {makePortrait} from './portraitCloud';
import DataCity from './DataCity';

const limit=(n:number)=>Math.max(-1,Math.min(1,n));

export default function HeroExhibit(){
  const photo=useRef<HTMLImageElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState(false);
  const [city,setCity]=useState(false);
  const [replay,setReplay]=useState(0);
  const [paused,setPaused]=useState(false);
  const controls=useRef({paused:false,yaw:0,pitch:0,restart:false,refresh:()=>{}});

  useEffect(()=>{
    const deepLink=()=>{if(location.hash==='#data-city')setCity(true);};
    deepLink();
    window.addEventListener('hashchange',deepLink);
    return ()=>window.removeEventListener('hashchange',deepLink);
  },[]);

  useEffect(()=>{
    const image=photo.current,el=canvas.current,ctx=el?.getContext('2d');
    if(!image||!el||!ctx)return;
    const input=controls.current;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let alive=true,visible=false,width=0,height=0,raf=0,last=0;
    let mouse=false;
    const scene={time:0,reveal:1,yaw:0,pitch:0,cursorX:-999,cursorY:-999,force:0};
    let draw:ReturnType<typeof makePortrait>;
    function tick(now:number){
      raf=0;
      if(!draw||!ctx||!width||!height||document.hidden||!visible)return;
      const animate=!motion.matches&&!input.paused;
      if(animate && now-last<1000/48){
        raf=requestAnimationFrame(tick);
        return;
      }
      const dt=Math.min((now-last)/1000,.065);
      last=now;
      if(input.restart){scene.reveal=0;scene.time=0;input.restart=false;}
      if(animate) scene.time+=dt;
      scene.reveal=animate?Math.min(1,scene.reveal+dt*.51):1;
      const smooth=animate?1-Math.exp(-dt*7):1;
      scene.yaw+=(input.yaw-scene.yaw)*smooth;
      scene.pitch+=(input.pitch-scene.pitch)*smooth;
      scene.force+=(Number(mouse && animate)-scene.force)*smooth;
      draw(ctx,width,height,scene);
      if(animate)raf=requestAnimationFrame(tick);
    }
    function refresh(){
      if(!raf&&visible&&!document.hidden&&draw)raf=requestAnimationFrame(tick);
    }
    input.refresh=refresh;
    const resize=new ResizeObserver(([entry])=>{
      width=entry.contentRect.width;
      height=entry.contentRect.height;
      const ratio=Math.min(devicePixelRatio,2);
      el.width=Math.round(width*ratio);
      el.height=Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      refresh();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
    resize.observe(el);
    observer.observe(el);
    function pointer(e:PointerEvent){
      if(!el||!width||!height)return;
      const rect=el.getBoundingClientRect();
      scene.cursorX=e.clientX-rect.left;
      scene.cursorY=e.clientY-rect.top;
      mouse=e.pointerType==='mouse';
      if(!motion.matches && !input.paused && mouse){
        input.yaw=limit(scene.cursorX/width*2-1);
        input.pitch=limit(scene.cursorY/height*2-1)*.3;
      }
    }
    function leave(){mouse=false;input.yaw=0;input.pitch=0;}
    el.addEventListener('pointermove',pointer);
    el.addEventListener('pointerleave',leave);
    motion.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    image.decode().then(()=>{
      if(!alive)return;
      draw=makePortrait(image);
      if(!draw)return;
      if(!location.hash && window.scrollY<50)scene.reveal=0;
      setReady(true);
      refresh();
    }).catch(()=>setReady(false));
    return ()=>{
      alive=false;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(raf);
      motion.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
      el.removeEventListener('pointermove',pointer);
      el.removeEventListener('pointerleave',leave);
    };
  },[]);

  function restart(){
    setPaused(false);
    controls.current.paused=false;
    if(city)setReplay(value=>value+1);
    else{
      controls.current.restart=true;
      controls.current.refresh();
    }
  }

  return <div className="exhibit">
    <div className="exhibit-controls" role="group" aria-label="Homepage exhibit">
      <button aria-pressed={!city} aria-controls="exhibit-view" onClick={()=>setCity(false)}><Aperture size={15}/>Portrait</button>
      <button aria-pressed={city} aria-controls="exhibit-view" onClick={()=>setCity(true)}><Building2 size={15}/>Data City</button>
    </div>
    {(ready||city) && <div className="portrait-tools">
      <button aria-label={city?'Replay city build':'Replay portrait intro'} onClick={restart}><RotateCcw size={15}/></button>
      <button aria-label={paused?'Play animation':'Pause animation'} onClick={()=>{
        controls.current.paused=!paused;
        setPaused(!paused);
        controls.current.refresh();
      }}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
    </div>}
    <div id="exhibit-view">
      <div className="portrait-stage" hidden={city}>
        <img ref={photo} src="/aagam-studio.webp" width="960" height="1200" fetchPriority="high" alt="Aagam Jain" hidden={ready}/>
        <canvas ref={canvas} role="img" aria-label="Aagam Jain, digital portrait"/>
      </div>
      {city?<DataCity key={replay} paused={paused}/>:<div className="portrait-footer">
        <span className="portrait-title">Aagam <i>Jain.</i></span>
        <a className="portrait-profile mono" href="#about">View profile <ArrowUpRight size={15}/></a>
      </div>}
    </div>
  </div>;
}
