'use client';

import {useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowRight,ArrowUpRight,Download,Pause,Play} from 'lucide-react';
import {createMuseum} from './museumScene';

const rooms=[
  {name:'Entrance', title:'AAGAM JAIN', tag:'DATA & AI ENGINEERING', text:'An interactive exhibition of the systems I build, the problems I solve, and how I learn.',link:'#profile-exhibit',action:'Meet the engineer',image:'/aagam-studio.webp'},
  {name:'Project gallery',title:'SELECTED WORK',tag:'DATA SYSTEMS & AUTOMATION',text:'Explore the engineering behind RecallGraph, AI BlackBox, retail analytics and enterprise workflows.',link:'#work',action:'Explore projects',image:'/recallgraph-dashboard.png'},
  {name:'Credentials',title:'PROOF OF WORK',tag:'CERTIFICATIONS & LEARNING',text:'Microsoft, Databricks, NVIDIA, AWS and more. Explore the achievements behind my technical journey.',link:'#credentials',action:'View credentials',image:'/museum/ibm-data.jpg'},
] as const;

export default function MuseumExperience(){
  const section=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const input=useRef({progress:0,paused:false,parallax:{x:0,y:0}});
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [webgl,setWebgl]=useState(false);
  const room=rooms[active];

  useEffect(()=>{
    const el=canvas.current, root=section.current, view=stage.current;
    if(!el||!root||!view)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let scene:ReturnType<typeof createMuseum>|undefined;
    try{scene=createMuseum(el);setWebgl(true);}catch{setWebgl(false);}
    let raf=0, visible=true, last=0, seconds=0;
    const resize=()=>{
      const rect=view.getBoundingClientRect();
      if(rect.width>0&&rect.height>0)scene?.resize(rect.width,rect.height);
    };
    const scroll=()=>{
      const max=Math.max(1,root.offsetHeight-view.offsetHeight);
      const top=root.getBoundingClientRect().top;
      const header=document.querySelector('header.mast')?.getBoundingClientRect().height??0;
      const p=Math.max(0,Math.min(2,(header-top)/max*2));
      input.current.progress=p;
      setActive(Math.min(2,Math.round(p)));
    };
    const draw=(now:number)=>{
      raf=0;
      if(!scene||!visible||document.hidden)return;
      if(now-last<1000/40){raf=requestAnimationFrame(draw);return;}
      if(!input.current.paused && !motion.matches)seconds+=Math.min(.05,(now-last)/1000);
      last=now;
      scene.render(input.current.progress,seconds,input.current.parallax,motion.matches||input.current.paused);
      if(!raf)raf=requestAnimationFrame(draw);
    };
    const refresh=()=>{if(scene&&!raf&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(draw);}};
    const onPointer=(e:PointerEvent)=>{
      if(e.pointerType!=='mouse'||motion.matches||input.current.paused)return;
      const r=el.getBoundingClientRect();
      input.current.parallax={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1};
      el.style.cursor=scene?.hit(e.clientX,e.clientY)?'pointer':'default';
    };
    const onClick=(e:MouseEvent)=>{
      const link=scene?.hit(e.clientX,e.clientY);
      if(link)location.hash=link;
    };
    const exit=()=>{input.current.parallax={x:0,y:0};};
    const observer=new ResizeObserver(resize);observer.observe(view);
    const intersection=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh();});intersection.observe(view);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',scroll,{passive:true});
    document.addEventListener('visibilitychange',refresh);
    el.addEventListener('pointermove',onPointer,{passive:true});
    el.addEventListener('pointerleave',exit);
    el.addEventListener('click',onClick);
    resize();scroll();refresh();
    return ()=>{
      observer.disconnect();intersection.disconnect();cancelAnimationFrame(raf);
      window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);
      document.removeEventListener('visibilitychange',refresh);
      el.removeEventListener('pointermove',onPointer);el.removeEventListener('pointerleave',exit);el.removeEventListener('click',onClick);
      scene?.dispose();
    };
  },[]);

  function go(index:number){
    if(!section.current||!stage.current)return;
    const max=Math.max(1,section.current.offsetHeight-stage.current.offsetHeight);
    const header=document.querySelector('header.mast')?.getBoundingClientRect().height??0;
    const top=section.current.getBoundingClientRect().top+window.scrollY-header;
    window.scrollTo({top:top+max*index/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }

  return <section id="index" className="museum" ref={section}>
    <div className="museum-stage" ref={stage}>
      <div className="museum-fallback" aria-hidden="true" hidden={webgl}><img src={room.image} alt="" /></div>
      <canvas ref={canvas} className="museum-canvas" aria-hidden="true" style={{visibility:webgl?'visible':'hidden'}}/>
      <div className="museum-vignette" aria-hidden="true"/>
      <div className="museum-top"><a href="#profile-exhibit" className="museum-mark"><span/> THE DIGITAL MUSEUM</a>
        <button onClick={()=>{setPaused(!paused);input.current.paused=!paused;}} aria-label={paused?'Resume museum movement':'Pause museum movement'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?'Resume':'Pause'}</span></button>
      </div>
      <div className="museum-copy" key={active}>
        <p className="museum-tag">{room.tag}</p>
        {active===0?<h1>AAGAM<br/> JAIN<span>.</span></h1>:<h2>{room.title}<span>.</span></h2>}
        <p className="museum-intro">{room.text}</p>
        <div className="museum-actions"><a className="museum-primary" href={room.link}>{room.action}<ArrowUpRight size={18}/></a>
          {active===0&&<a href="/Aagam-Jain-Resume.pdf" download className="museum-resume"><Download size={16}/> Résumé</a>}
        </div>
      </div>
      <div className="museum-bottom">
        <div className="museum-tour" role="group" aria-label="Museum rooms">{rooms.map((item,i)=><button key={item.name} onClick={()=>go(i)} aria-pressed={i===active}><span className="museum-roomdot"/>{item.name}</button>)}</div>
        {active<2?<button className="museum-next" onClick={()=>go(active+1)}>Next room <ArrowRight size={16}/></button>:<a href="#work" className="museum-next">View collections <ArrowDown size={16}/></a>}
      </div>
    </div>
  </section>;
}
