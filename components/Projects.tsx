'use client';
import {useState} from 'react';
import Image from 'next/image';
import {FolderGit2, Plus, Minus, Github} from 'lucide-react';
import DemoLink from './DemoLink';
import {projects} from '../lib/content';
import ProjectArt from './ProjectArt';
import {referenceLinks} from '../lib/resources';

export default function Projects(){
  const [open,setOpen]=useState<number|null>(null);
  return <section id="work" className="section wrap"><div className="section-kicker"><FolderGit2 size={16}/> PROJECT ARCHIVE</div>
    <div className="section-heading"><h2>Selected work<span>.</span></h2><p>Data infrastructure, applied AI<br/>and enterprise automation.</p></div>
    <div className="project-list">{projects.map((p,i)=><article id={p.art==='recall'?'recallgraph':undefined} className="project" key={p.name}>
      <div className="project-front">{'dashboard' in p ? <a href={p.dashboard} className="project-art project-dashboard" aria-label="Open the full RecallGraph dashboard screenshot"><Image src={p.dashboard} alt="RecallGraph dashboard showing 10,008 Batch Passports, affected stock and orders, and shipment evidence" width={1345} height={825}/></a> : <ProjectArt kind={p.art}/>}<div className="project-copy">
        <span className="mono category">{p.type}</span><h3>{p.name}</h3><p className="project-sub">{p.subtitle}</p><p>{p.summary}</p>
        <div className="project-actions"><button onClick={()=>setOpen(open===i?null:i)} aria-expanded={open===i} aria-controls={'project-'+i} className="text-action">{open===i?'Close case study':'Explore case study'} {open===i?<Minus size={16}/>:<Plus size={16}/>}</button>
        {p.demo ? <DemoLink repo={p.repo} demo={p.demo}/> : p.repo ? <a href={p.repo}><Github size={15}/>Source code</a> : <a href="#experience">Internship experience</a>}
        {'dashboard' in p && <a href={p.dashboard}>Dashboard screenshot</a>}</div></div></div>
      <div hidden={open!==i} id={'project-'+i} className="case-details"><div><span className="mono category">{p.status}</span><h4>Problem</h4><p>{p.problem}</p><h4>Engineering approach</h4><p>{p.approach}</p></div><div><h4>Implemented</h4><p>{p.built}</p>{p.planned&&<><h4>Planned & experimental</h4><p>{p.planned}</p></>}<div className="stack">{p.stack.map(s=><a href={referenceLinks[s]} key={s}>{s}</a>)}</div></div></div>
    </article>)}</div>
  </section>;
}
