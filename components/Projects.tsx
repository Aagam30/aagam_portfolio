'use client';
import {useState} from 'react';
import {FolderGit2, Plus, Minus, ExternalLink, Github} from 'lucide-react';
import {projects} from '../lib/content';
import ProjectArt from './ProjectArt';
import {referenceLinks} from '../lib/resources';

export default function Projects(){
  const [open,setOpen]=useState<number|null>(null);
  return <section id="work" className="section wrap"><div className="section-kicker"><FolderGit2 size={16}/> PROJECT ARCHIVE</div>
    <div className="section-heading"><h2>Selected work<span>.</span></h2><p>Data infrastructure, applied AI<br/>and enterprise automation.</p></div>
    <div className="project-list">{projects.map((p,i)=><article className="project" key={p.name}>
      <div className="project-front"><ProjectArt kind={p.art}/><div className="project-copy">
        <span className="mono category">{p.type}</span><h3>{p.name}</h3><p className="project-sub">{p.subtitle}</p><p>{p.summary}</p>
        <div className="project-actions"><button onClick={()=>setOpen(open===i?null:i)} aria-expanded={open===i} aria-controls={'project-'+i} className="text-action">{open===i?'Close case study':'Explore case study'} {open===i?<Minus size={16}/>:<Plus size={16}/>}</button>
        {p.repo&&<a href={p.repo}><Github size={15}/>Source code</a>}{p.demo&&<a href={p.demo}><ExternalLink size={15}/>Live demo</a>}{!p.repo&&<a href="#experience">Internship experience</a>}</div></div></div>
      <div hidden={open!==i} id={'project-'+i} className="case-details"><div><span className="mono category">{p.status}</span><h4>Problem</h4><p>{p.problem}</p><h4>Engineering approach</h4><p>{p.approach}</p></div><div><h4>Implemented</h4><p>{p.built}</p>{p.planned&&<><h4>Planned & experimental</h4><p>{p.planned}</p></>}<div className="stack">{p.stack.map(s=><a href={referenceLinks[s]} key={s}>{s}</a>)}</div></div></div>
    </article>)}</div>
  </section>;
}
