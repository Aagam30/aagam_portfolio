'use client';
import {useEffect,useState, type PointerEvent} from 'react';
import Image from 'next/image';
import {FolderGit2, Plus, Minus, Github, Play} from 'lucide-react';
import DemoLink from './DemoLink';
import {projects} from '../lib/content';
import ProjectArt from './ProjectArt';
import ContractWalkthrough from './ContractWalkthrough';
import {referenceLinks} from '../lib/resources';
import {FeaturedCollections} from './MuseumCollections';

function tiltPreview(event:PointerEvent<HTMLDivElement>){
  if(event.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const preview=event.currentTarget.querySelector<HTMLElement>('.project-art');
  if(!preview) return;
  const bounds=event.currentTarget.getBoundingClientRect();
  const x=(event.clientX-bounds.left)/bounds.width-.5;
  const y=(event.clientY-bounds.top)/bounds.height-.5;
  preview.style.setProperty('--rx',-y*13+'deg');
  preview.style.setProperty('--ry',x*16+'deg');
  preview.style.setProperty('--reflection',(x+.5)*100+'%');
}

export default function Projects(){
  const [open,setOpen]=useState<number|null>(null);
  useEffect(()=>{
    function followCityLink(){
      const index=projects.findIndex(p=>location.hash==='#case-'+p.art);
      if(index<0)return;
      setOpen(index);
      requestAnimationFrame(()=>{
        const section=document.getElementById('case-'+projects[index].art);
        section?.focus({preventScroll:true});
        section?.scrollIntoView({block:'start'});
      });
    }
    followCityLink();
    window.addEventListener('hashchange',followCityLink);
    return ()=>window.removeEventListener('hashchange',followCityLink);
  },[]);
  function toggle(index:number){
    if(location.hash.startsWith('#case-'))history.replaceState(history.state,'','#work');
    setOpen(open===index?null:index);
  }
  return <section id="work" className="section wrap"><div className="section-kicker"><FolderGit2 size={16}/> PROJECT ARCHIVE</div>
    <div className="section-heading"><h2>Selected work<span>.</span></h2><p>Data infrastructure, applied AI<br/>and enterprise automation.</p></div>
    <FeaturedCollections/><div className="project-list">{projects.map((p,i)=><article id={p.art==='recall'?'recallgraph':undefined} className="project" key={p.name}>
      <div className="project-front" onPointerMove={tiltPreview}>{'dashboard' in p ? <a href={p.dashboard} className="project-art project-dashboard" aria-label="Open the full RecallGraph dashboard screenshot"><Image src={p.dashboard} alt="RecallGraph dashboard showing 10,008 Batch Passports, affected stock and orders, and shipment evidence" width={1345} height={825}/></a> : <ProjectArt kind={p.art}/>}<div className="project-copy">
        <span className="mono category">{p.type}</span><h3>{p.name}</h3><p className="project-sub">{p.subtitle}</p><p>{p.summary}</p>
        <div className="project-actions"><button onClick={()=>toggle(i)} aria-expanded={open===i} aria-controls={'project-'+i} className="text-action">{open===i?'Close case study':'Explore case study'} {open===i?<Minus size={16}/>:<Plus size={16}/>}</button>
        {p.demo ? <DemoLink repo={p.repo} demo={p.demo}/> : p.repo ? <a href={p.repo}><Github size={15}/>Source code</a> : <a href="#experience">Internship experience</a>}
        {'video' in p && <a href={p.video}><Play size={15}/>Watch demo video</a>}
        {'dashboard' in p && <a href={p.dashboard}>Dashboard screenshot</a>}</div></div></div>
      <div id={'case-'+p.art} tabIndex={-1} aria-label={p.name+' case study'} role="region">
        <div hidden={open!==i} id={'project-'+i} className="case-details"><div><span className="mono category">{p.status}</span><h4>Problem</h4><p>{p.problem}</p><h4>Engineering approach</h4><p>{p.approach}</p></div><div><h4>Implemented</h4><p>{p.built}</p>{p.planned&&<><h4>Planned & experimental</h4><p>{p.planned}</p></>}<div className="stack">{p.stack.map(s=><a href={referenceLinks[s]} key={s}>{s}</a>)}</div></div></div>
      </div>
      {p.art==='contract' && open===i && <ContractWalkthrough/>}
    </article>)}</div>
  </section>;
}
