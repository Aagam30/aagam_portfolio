import {ArrowUpRight,Award,FileText,Plus} from 'lucide-react';

export function FeaturedCollections(){
  return <div className="featured-gallery">
    <article className="gallery-card" id="featured-blackbox">
      <div className="gallery-image"><div className="ai-graph" aria-label="Kafka to Fabric to analytical tables">
        <div className="ai-graph-row"><span>Kafka</span><i/><span>Eventstream</span><i/><span>Delta Lake</span></div>
        <strong>14,697</strong><small>Unique model calls reconciled from 29,394 deliveries</small>
      </div></div>
      <div className="gallery-copy"><span className="mono">AI OBSERVABILITY · FABRIC · KAFKA</span><h3>AI BlackBox</h3><p>AI usage and estimated-cost pipeline that reconciles duplicate deliveries, late events and replayed calls. Validated on historical public agent traces.</p><a href="https://github.com/Aagam30/AI-BlackBox">Explore project <ArrowUpRight size={16}/></a></div>
    </article>
    <article className="gallery-card" id="featured-retail">
      <div className="gallery-image"><img src="/museum/retail.png" alt="Retail promotion Power BI scorecard" loading="lazy"/></div>
      <div className="gallery-copy"><span className="mono">ANALYTICS ENGINEERING · DUCKDB · POWER BI</span><h3>Retail Growth &amp; Promotion</h3><p>Analyzed 1.46 million transaction lines and 20 promotion events, with controls to distinguish category sales lift from post-promotion offsets.</p><a href="https://github.com/Aagam30/retail-growth-promotion-intelligence">Explore project <ArrowUpRight size={16}/></a></div>
    </article>
  </div>;
}

const featured=[
  ['Microsoft','Fabric Data Engineer Associate','DP-700','https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/'],
  ['Microsoft','SQL AI Developer Associate','DP-800','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-800'],
  ['Microsoft','Azure Data Fundamentals','DP-900','https://learn.microsoft.com/en-us/credentials/certifications/azure-data-fundamentals/'],
  ['Databricks','Databricks Fundamentals','Accreditation','/museum/databricks.pdf'],
  ['NVIDIA','Getting Started with AI on Jetson Nano','Certificate of Competency','/museum/nvidia.pdf'],
  ['AWS Training & Certification','Data Engineering on AWS — Foundations','Course completion','/museum/aws-data.pdf'],
  ['NPTEL','Programming in Java','Gold + Elite · 97%','https://nptel.ac.in/'],
  ['IBM SkillsBuild','Data Fundamentals','Digital badge','https://www.credly.com/badges/ff887b71-24a6-41da-b147-578ec6d53ccd'],
  ['IBM Developer Skills Network','SQL and Relational Databases 101','Course completion','/museum/ibm-sql.pdf'],
];

const additional=[
  ['AWS Training & Certification','Generative AI with Diffusion Models','/museum/aws-ai.pdf'],
  ['AWS Training & Certification','Foundations of Prompt Engineering','/museum/aws-prompt.pdf'],
  ['Deloitte via Forage','Data Analytics Job Simulation','/museum/deloitte-analytics.pdf'],
  ['Deloitte via Forage','GenAI Powered Data Analytics Job Simulation','/museum/deloitte-genai.pdf'],
  ['AWS via Forage','Solutions Architecture Job Simulation','/museum/aws-architecture.pdf'],
  ['HP LIFE','Data Science & Analytics','/museum/hp-data.pdf'],
  ['NPTEL','Problem Solving Through Programming in C','https://nptel.ac.in/'],
  ['HP LIFE','Presenting Data; Introduction to Cybersecurity Awareness','https://www.life-global.org/'],
  ['IBM SkillsBuild','Use Generative AI for Software Development','https://skillsbuild.org/'],
  ['Infosys Springboard','Data Science; Generative AI for All; Java for Beginners; C++ Programming — Advanced; Introduction to Unity Game Development','https://infyspringboard.onwingspan.com/'],
  ['Edunet Foundation / Microsoft','AI Azure internship completion','https://edunetfoundation.org/'],
];

export function CertificateGallery(){
  return <>
    <div className="cert-gallery">{featured.map(([issuer,title,kind,link])=>
      <a className="cert-tile" key={title} href={link} target="_blank" rel="noreferrer">
        <span className="mono"><Award size={13}/> {issuer}</span><b>{title}</b><span className="mono">{kind}</span>
        <span className="cert-link">{link.endsWith('.pdf')?'View certificate':link.includes('credly')?'View badge':'Credential information'} <ArrowUpRight size={14}/></span>
      </a>)}</div>
    <details className="cert-evidence"><summary>Additional training, certificates and practical simulations <Plus size={19}/></summary>
      <ul>{additional.map(([issuer,title,url])=><li key={title}><span>{issuer}</span><a href={url} target="_blank" rel="noreferrer">{title} {url.endsWith('.pdf')?<FileText size={12}/>:<ArrowUpRight size={12}/>}</a></li>)}</ul>
    </details>
  </>;
}
