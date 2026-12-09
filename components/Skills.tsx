'use client';
import {useState} from 'react';
import {Network} from 'lucide-react';
import {systems} from '../lib/content';
import {referenceLinks} from '../lib/resources';
export default function Skills(){
  const [index,setIndex]=useState(0);
  const system=systems[index];
  return <section id="systems" className="section wrap"><div className="section-kicker"><Network size={16}/> TECHNICAL ECOSYSTEM</div><div className="section-heading"><h2>Inside the stack<span>.</span></h2></div>
    <div className="ecosystem"><div className="system-list">{systems.map((s,i)=><button key={s.name} onClick={()=>setIndex(i)} aria-pressed={index===i} aria-controls="system-map"><i/>{s.name}<span className="mono">{String(s.items.length).padStart(2,'0')}</span></button>)}</div>
    <div className="system-map" id="system-map" aria-live="polite"><div className="system-core"><Network size={24}/><strong>{system.name}</strong></div><ul key={index}>{system.items.map((s,i)=><li key={s} style={{animationDelay:i*45+'ms'}}><a href={referenceLinks[s]}>{s}</a></li>)}</ul></div></div></section>;
}
