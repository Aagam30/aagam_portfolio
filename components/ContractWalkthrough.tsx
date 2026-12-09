'use client';

import {useEffect, useState, type CSSProperties} from 'react';
import {BarChart3, Check, FileText, GitBranch, Pause, Play} from 'lucide-react';

const stages = [
  {label:'Submit', title:'Capture the contract', tools:'Power Pages · SharePoint · Dataverse', description:'The portal keeps a contract document and its metadata linked as the record enters the workflow.', icon:FileText},
  {label:'Approve', title:'Route the review', tools:'Power Automate · Power Apps', description:'An approval flow routes the record for review and keeps the decision attached to the contract.', icon:GitBranch},
  {label:'Report', title:'Show the outcome', tools:'Azure SQL · Power BI', description:'Contract data feeds a reporting model so the team can follow approvals and contract performance.', icon:BarChart3}
];

export default function ContractWalkthrough() {
  const [index,setIndex] = useState(0);
  const [playing,setPlaying] = useState(false);
  const stage = stages[index];
  const StageIcon=stage.icon;

  useEffect(()=>{
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const respectMotion=()=>{if(preference.matches) setPlaying(false);};
    if(!preference.matches) setPlaying(true);
    preference.addEventListener('change',respectMotion);
    return ()=>preference.removeEventListener('change',respectMotion);
  },[]);
  useEffect(()=>{
    if(!playing) return;
    const timer=setTimeout(()=>{
      const next=index+1;
      if(next<stages.length) setIndex(next);
      if(next>=stages.length-1) setPlaying(false);
    },3200);
    return ()=>clearTimeout(timer);
  },[index,playing]);

  return <section className="underhood" aria-label="Contract lifecycle walkthrough">
    <header><span className="mono">WORKFLOW WALKTHROUGH</span><h2>Contract lifecycle<span>.</span></h2></header>
    <div className={'hood-visual phase-'+index} aria-hidden="true">
      <div className="hood-orbit"/>
      <div className="contract-sheet">
        <FileText size={19}/><b>CONTRACT</b><i/><i/><i/>
        <span className="approval-stamp"><Check size={12}/>APPROVED</span>
      </div>
      <div className="report-sheet"><BarChart3 size={16}/><div>{[39,66,53,84,70].map((h,i)=><i key={i} style={{'--height':h+'%'} as CSSProperties}/>)}</div></div>
    </div>
    <div className="hood-nav" role="group" aria-label="Contract stages">{stages.map((s,i)=><button key={s.label} aria-pressed={i===index} aria-controls="contract-stage" onClick={()=>{setPlaying(false);setIndex(i)}}><s.icon size={16}/>{s.label}</button>)}</div>
    <div className="hood-caption" id="contract-stage" key={index}><span className="mono"><StageIcon size={14}/>{stage.tools}</span><h3>{stage.title}</h3><p>{stage.description}</p></div>
    <button className="hood-play mono" aria-label={playing?'Pause walkthrough':'Play walkthrough'} onClick={()=>{if(!playing && index===stages.length-1)setIndex(0);setPlaying(!playing);}}>{playing?<Pause size={14}/>:<Play size={14}/>} {playing?'Pause flow':'Play flow'}</button>
  </section>;
}
