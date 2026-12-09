'use client';

import {useState, type PointerEvent} from 'react';
import {Aperture, Workflow, UserRound} from 'lucide-react';
import ContractWalkthrough from './ContractWalkthrough';
import Entrance from './Entrance';

export default function HeroExhibit() {
  const [underHood, setUnderHood] = useState(false);

  function trackLight(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = event.currentTarget;
    const bounds = frame.getBoundingClientRect();
    frame.style.setProperty('--tilt', ((event.clientX - bounds.left) / bounds.width - .5) * 3 + 'deg');
  }

  return <div className="exhibit">
    <div className="exhibit-controls" role="group" aria-label="Homepage exhibit">
      <button aria-pressed={!underHood} aria-controls="exhibit-view" onClick={() => setUnderHood(false)}><Aperture size={15}/>Portrait</button>
      <button aria-pressed={underHood} aria-controls="exhibit-view" onClick={() => setUnderHood(true)}><Workflow size={15}/>Under the Hood</button>
    </div>
    {!underHood && <Entrance/>}
    <div id="exhibit-view">{underHood ? <ContractWalkthrough/> :
      <a href="#about" className="portrait-stage" aria-label="Read Aagam Jain’s profile" onPointerMove={trackLight} onPointerLeave={e=>e.currentTarget.style.removeProperty('--tilt')}>
        <div className="portrait-print"><img src="/aagam-studio.webp" width="960" height="1200" fetchPriority="high" alt="Aagam Jain wearing a black long-sleeve T-shirt and dark indigo jeans"/></div>
        <span className="portrait-registration" aria-hidden="true"/>
        <span className="portrait-title" aria-hidden="true">Aagam <i>Jain.</i></span>
        <span className="portrait-profile mono"><UserRound size={14}/> View profile</span>
      </a>}</div>
  </div>;
}
