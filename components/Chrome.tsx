'use client';
import {useState,useEffect,useRef} from 'react';
import {Menu, X, Download, AudioLines, VolumeX} from 'lucide-react';
const links=[['Work','work'],['Experience','experience'],['Credentials','credentials'],['Contact','contact']];
export function Header(){
  const [menu,setMenu]=useState(false),[active,setActive]=useState('index');
  const toggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const watch=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)setActive(e.target.id);},{rootMargin:'-10% 0px -55% 0px'});
    document.querySelectorAll('main section[id]').forEach(s=>watch.observe(s));return ()=>watch.disconnect();
  },[]);
  useEffect(()=>{const esc=(e:KeyboardEvent)=>{if(menu&&e.key==='Escape'){setMenu(false);toggle.current?.focus();}};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc);},[menu]);
  return <header className="mast"><div className="mast-inner wrap"><a href="#index" className="brand" aria-label="Aagam Jain home" onClick={()=>setMenu(false)}><img src="/monogram.svg" width="38" height="38" alt=""/><strong>AAGAM JAIN<span>.</span></strong></a>
    <nav aria-label="Main navigation" className={menu?'main-nav shown':'main-nav'} id="navigation">{links.map(([name,id])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} className={active===id?'current':''} onClick={()=>setMenu(false)}>{name}</a>)}
    {menu&&<><a href="#about" onClick={()=>setMenu(false)}>About</a><a href="#systems" onClick={()=>setMenu(false)}>Systems</a></>}</nav>
    <div className="head-actions"><a className="contact-nav" href="/Aagam-Jain-Resume.pdf" download onClick={()=>setMenu(false)}><Download size={15}/>Résumé</a><button ref={toggle} className="menu-btn" aria-expanded={menu} aria-controls="navigation" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></div></header>
}

export function LocalClock(){
  const [time,setTime]=useState('IST');
  useEffect(()=>{const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});const tick=()=>setTime(format.format(Date.now())+' IST');tick();const timer=setInterval(tick,1000);return ()=>clearInterval(timer)},[]);
  return <span className="local-time">{time}</span>;
}

export function Sound(){
  const [on,setOn]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>{
    if(!on)return;
    function beep(e:Event){if(!(e.target as HTMLElement).closest('a,button,summary'))return;const c=audio.current;if(!c||c.state!=='running')return;const wave=c.createOscillator(),gain=c.createGain();wave.frequency.value=410;gain.gain.setValueAtTime(.027,c.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.07);wave.connect(gain);gain.connect(c.destination);wave.start();wave.stop(c.currentTime+.08);}
    document.addEventListener('click',beep);return ()=>document.removeEventListener('click',beep);
  },[on]);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  return <button className="sound mono" aria-pressed={on} onClick={async()=>{if(!on){if(!window.AudioContext)return;audio.current??=new AudioContext();await audio.current.resume();}setOn(!on);}}>{on?<AudioLines size={15}/>:<VolumeX size={15}/>} SOUND {on?'ON':'OFF'}</button>
}

export function Effects(){
  const cursor=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}}),{threshold:.06});
    document.querySelectorAll('.section-heading,.project-front,.timeline article,.about figure').forEach(e=>{e.classList.add('reveal');observer.observe(e)});
    const move=(e:PointerEvent)=>{if(!cursor.current||e.pointerType!=='mouse'||reduced.matches)return;const target=(e.target as HTMLElement).closest<HTMLElement>('a,button,summary');cursor.current.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';cursor.current.classList.toggle('visible',Boolean(target));if(target?.classList.contains('magnetic')){const r=target.getBoundingClientRect();target.style.setProperty('--mx',(e.clientX-r.left-r.width/2)*.055+'px');target.style.setProperty('--my',(e.clientY-r.top-r.height/2)*.09+'px');}};
    const out=(e:PointerEvent)=>{(e.target as HTMLElement)?.closest?.('.magnetic')?.removeAttribute('style');cursor.current?.classList.remove('visible');};
    window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerout',out,{passive:true});return ()=>{observer.disconnect();window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',out);};
  },[]);
  return <span className="cursor-ring" ref={cursor} aria-hidden="true"/>;
}
