import {Award, BriefcaseBusiness, ChevronDown, Download, FolderOpen, Github, Linkedin, Mail, MapPin, Plus, ScanFace, Terminal} from 'lucide-react';
import HeroExhibit from '../components/HeroExhibit';
import {issuerLinks} from '../lib/resources';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import {Header, Effects, Sound, LocalClock} from '../components/Chrome';
import {contact,credentials} from '../lib/content';
import MuseumExperience from '../components/MuseumExperience';
import {CertificateGallery} from '../components/MuseumCollections';

export default function Home(){
  return <><a className="skip-link" href="#content">Skip to content</a><Header/><main id="content">
    <MuseumExperience/>
    <section className="hero" id="profile-exhibit"><span id="data-city"/><div className="hero-stage wrap"><div className="hero-copy">
      <div className="hero-kicker mono"><i/> INTERACTIVE EXHIBIT</div>
      <h2>The engineer<br/>behind the data<span>.</span></h2>
      <div className="hero-byline"><a href="#about">Aagam Jain</a><span/>Data &amp; AI Engineer</div>
      <p className="hero-sub">Engineering Data. Building Intelligence.<br/>Automating Possibilities.</p>
      <div className="hero-actions"><a href="#work" className="primary magnetic"><FolderOpen size={18}/>Explore work</a><a href={contact.resume} download className="secondary magnetic"><Download size={17}/>Résumé</a></div>
      <div className="social-index"><a href={contact.github}><Github size={15}/>GitHub</a><a href={contact.linkedin}><Linkedin size={15}/>LinkedIn</a><a href={'mailto:'+contact.email}><Mail size={15}/>Email</a></div>
    </div><HeroExhibit/></div>
    <div className="hero-foot wrap"><div className="online mono"><i/> SYSTEM ONLINE</div><span className="location mono"><MapPin size={13}/> KOTA, INDIA <b>/</b> <LocalClock/></span><a href="#work" className="scroll-link mono">SCROLL TO EXPLORE <ChevronDown size={14}/></a></div></section>
    <Projects/>
    <section id="about" className="about-band"><div className="about wrap"><figure><img src="/aagam-studio.webp" width="960" height="1200" loading="lazy" alt="Studio portrait of Aagam Jain"/><figcaption className="mono"><ScanFace size={15}/> AAGAM JAIN</figcaption></figure><div className="about-copy"><div className="section-kicker"><ScanFace size={16}/> PROFILE</div><div className="section-heading"><h2>The human behind<br/>the system<span>.</span></h2></div>
    <p className="intro">I’m Aagam. I like following a piece of data from the moment it enters a system to the decision it helps someone make.</p><p>That curiosity led me to data engineering, AI and workflow automation. When I build a pipeline, I want to understand how its parts communicate, where a record can go missing, and how someone will know when it does.</p>
    <details className="education"><summary>Education <Plus size={17}/></summary><div><strong>B.Tech · Computer Science Engineering</strong><p>AI &amp; Data Science specialization<br/><a className="inline-source" href="https://www.aryacollege.in/">Arya College of Engineering &amp; IT, Jaipur</a><br/>2023–2027 · CGPA 8.1/10</p></div></details></div></div></section>
    <Skills/>
    <section className="experience-band" id="experience"><div className="wrap section"><div className="section-kicker"><BriefcaseBusiness size={16}/> EXPERIENCE</div><div className="section-heading"><h2>In practice<span>.</span></h2></div><div className="timeline">
    <article><div className="mono dates">MAY — JUN 2026</div><div><span className="category mono">DATA INTERN · NOIDA</span><h3><a className="inline-source" href="https://ifi.tech/">IFI Tech Solutions Ltd.</a></h3><p>I connected contract metadata and documents across Azure SQL, Dataverse and SharePoint. Power Automate kept approvals moving, and Power BI made the workflow visible to the team.</p></div></article>
    <article><div className="mono dates">JUN — JUL 2025</div><div><span className="category mono">AI AZURE INTERN · REMOTE</span><h3><a className="inline-source" href="https://edunetfoundation.org/">Edunet Foundation</a></h3><p>I built Python and SQL pipelines for retail data in Azure, shaped reporting-ready datasets and created Power BI dashboards to explore business performance.</p></div></article></div></div></section>
    <section id="credentials" className="wrap section"><div className="section-kicker"><Award size={16}/> CREDENTIAL GALLERY</div><div className="section-heading"><h2>Proof of work<span>.</span></h2><p>Professional certifications, technical training and practical simulations.</p></div><CertificateGallery/><details className="cert-evidence"><summary>Exam and accreditation details <Plus size={18}/></summary><div className="credentials">{credentials.map(([issuer,title,code,detail])=><details key={title}><summary><span className="mono issuer">{issuer}</span><strong>{title}</strong><span className="mono cert-code">{code}</span><Plus size={18}/></summary><p>{detail} <a className="inline-source" href={issuerLinks[code]}>{issuer==='Microsoft'?'Exam guide':issuer+' training'}</a></p></details>)}</div></details></section>
    <section className="contact-band" id="contact"><div className="wrap section"><div className="section-kicker"><Terminal size={16}/> CONTACT</div><div className="contact-grid"><div><p className="contact-lead">Have an interesting problem?</p><h2>Let’s engineer<br/>a solution<span>.</span></h2></div><div className="contact-links"><a className="primary magnetic" href={'mailto:'+contact.email}><Mail size={17}/> {contact.email}</a><div><a href={contact.linkedin}><Linkedin size={16}/>LinkedIn</a><a href={contact.github}><Github size={16}/>GitHub</a><a download href={contact.resume}><Download size={16}/>Résumé</a></div></div></div></div></section>
  </main><footer className="wrap"><a href="#index" className="footer-name"><img src="/monogram.svg" alt="" width="26" height="26"/> AAGAM JAIN</a><Sound/><a className="mono" href="#index">BACK TO TOP</a></footer><Effects/></>;
}
