'use client';

import {useEffect} from 'react';
import {contact} from '../lib/content';
import {visitSource} from '../lib/visitSource';

export default function VisitAlerts() {
  useEffect(() => {
    const privacy = navigator as Navigator & {globalPrivacyControl?: boolean};
    if (location.hostname !== 'aagamportfolio.vercel.app' || navigator.webdriver ||
        navigator.doNotTrack === '1' || privacy.globalPrivacyControl) return;

    const source = visitSource(new URLSearchParams(location.search).get('src'));
    const sent = new Set<string>();
    function report(event: 'visit' | 'resume') {
      if (sent.has(event)) return;
      sent.add(event);
      void fetch('/api/visit', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({event, source}),
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      }).catch(() => {});
    }
    function onVisible() {
      if (document.visibilityState === 'visible') report('visit');
    }
    function onClick(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const link = event.target.closest('a');
      if (link?.getAttribute('href') === contact.resume) report('resume');
    }
    onVisible();
    document.addEventListener('visibilitychange', onVisible);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  return <p className="visit-notice">This site sends visit and résumé click alerts with the link’s source tag, when present.</p>;
}
