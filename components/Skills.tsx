'use client';

import {useState} from 'react';
import {ArrowUpRight, BarChart3, Braces, Cloud, Database, GitBranch, Network, Workflow} from 'lucide-react';
import {systems} from '../lib/content';
import {referenceLinks} from '../lib/resources';

const icons = [Database, Braces, BarChart3, Workflow, GitBranch];
const descriptions: Record<string, string> = {
  'Microsoft Fabric': 'Unified cloud analytics and lakehouse',
  'PySpark': 'Distributed data processing',
  'Azure Data Factory': 'Pipeline orchestration and ingestion',
  'Azure Data Lake': 'Scalable storage for raw data',
  'ETL pipelines': 'Reliable extraction and transformation',
  'Apache Spark': 'Distributed computation',
  'Delta Lake': 'Transactional lakehouse tables',
  'Data warehousing': 'Analytics-ready relational storage',
  Python: 'Data processing and automation',
  Java: 'Object-oriented development',
  SQL: 'Data transformation and querying',
  'Power BI': 'Interactive reporting',
  Pandas: 'Tabular data transformation',
  NumPy: 'Numerical computation',
  'Data modeling': 'Relationships and dimensional models',
  'Power Apps': 'Business applications',
  'Power Automate': 'Workflow orchestration',
  'Power Pages': 'Business portals',
  Dataverse: 'Business data platform',
  SharePoint: 'Document and content integration',
  'Copilot Studio': 'Conversational automation',
  Git: 'Version control',
  GitHub: 'Source hosting and collaboration',
  'VS Code': 'Development environment',
  'REST APIs': 'Service and data integration',
};

export default function Skills(){
  const [index,setIndex] = useState(0);
  const system = systems[index];
  const ActiveIcon = icons[index];
  return <section id="systems" className="section wrap stack-section">
    <div className="section-kicker"><Network size={16}/> TECHNICAL ECOSYSTEM</div>
    <div className="section-heading"><h2>Inside the stack<span>.</span></h2><p>The technologies behind my pipelines, analytics and enterprise applications.</p></div>
    <div className="stack-universe">
      <div className="stack-tabs" role="group" aria-label="Technology categories">
        {systems.map((s,i)=>{
          const Icon = icons[i];
          return <button key={s.name} onClick={()=>setIndex(i)} aria-pressed={index===i} aria-controls="stack-detail"><Icon size={19}/><span>{s.name}</span></button>;
        })}
      </div>
      <div className="stack-detail" id="stack-detail">
        <div className="stack-core">
          <div className="core-sphere" aria-hidden="true"><span/><span/><span/><ActiveIcon size={49}/></div>
          <h3>{system.name}</h3>
          <p>{system.items.length} technologies</p>
        </div>
        <div className="stack-nodes" key={index} aria-live="polite">
          {system.items.map((skill,i)=><a className="stack-node" key={skill} href={referenceLinks[skill]} target="_blank" rel="noreferrer" style={{animationDelay:i*55+'ms'}}><span className="stack-node-icon"><Cloud size={18}/></span><span><strong>{skill}</strong><small>{descriptions[skill]}</small></span><ArrowUpRight size={15}/></a>)}
        </div>
      </div>
    </div>
  </section>;
}
