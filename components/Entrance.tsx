'use client';

import {useCallback, useEffect, useRef} from 'react';
import {RotateCcw, X} from 'lucide-react';

export default function Entrance() {
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sequence = useRef(0);
  const dismiss = useCallback(() => {
    sequence.current++;
    clearTimeout(timer.current);
    dialog.current?.close();
  }, []);

  const play = useCallback(async () => {
    const overlay = dialog.current;
    const portrait = document.querySelector<HTMLImageElement>('.portrait-print img');
    const photo = overlay?.querySelector('img');
    if (!overlay || !portrait || !photo || overlay.open || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const request = ++sequence.current;
    try { await photo.decode(); } catch { return; }
    if (request !== sequence.current || !overlay.isConnected || document.hidden || window.scrollY > 48) return;
    const target = portrait.getBoundingClientRect();
    if (!target.width || target.bottom < 0) return;
    overlay.showModal();
    const start = photo.getBoundingClientRect();
    const destination = 'translate('+(target.x-start.x)+'px,'+(target.y-start.y)+'px) scale('+
      target.width/start.width+','+target.height/start.height+')';
    const animation = photo.animate([
      {transform:'none', clipPath:'inset(49.7% 0 49.7% 0)', offset:0},
      {transform:'none', clipPath:'inset(0% 0 0% 0)', offset:.31},
      {transform:'none', clipPath:'inset(0% 0 0% 0)', offset:.58},
      {transform:destination, clipPath:'inset(0% 0 0% 0)', offset:1}
    ], {duration:2200, easing:'cubic-bezier(.33,.02,.22,1)', fill:'forwards'});
    const clean = () => animation.cancel();
    overlay.addEventListener('close',clean,{once:true});
    timer.current=setTimeout(dismiss,2200);
  }, [dismiss]);

  useEffect(() => {
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let seen=false;
    try {seen=sessionStorage.getItem('aagam-intro')==='seen';sessionStorage.setItem('aagam-intro','seen');}catch{}
    if (!seen && !location.hash) void play();
    const cancel=()=>dismiss();
    window.addEventListener('pagehide',cancel);
    window.addEventListener('hashchange',cancel);
    motion.addEventListener('change',cancel);
    return ()=>{dismiss();window.removeEventListener('pagehide',cancel);window.removeEventListener('hashchange',cancel);motion.removeEventListener('change',cancel);};
  }, [play,dismiss]);

  return <>
    <button className="replay-intro" onClick={()=>void play()} aria-label="Replay portrait intro"><RotateCcw size={14}/></button>
    <dialog ref={dialog} className="entrance" aria-label="Aagam Jain portfolio introduction" onCancel={dismiss}>
      <div className="entrance-field" aria-hidden="true"/>
      <div className="entrance-frame" aria-hidden="true"><img src="/aagam-studio.webp" width="960" height="1200" alt=""/></div>
      <div className="entrance-type" aria-hidden="true"><span>AAGAM</span><span>JAIN<i>.</i></span></div>
      <button className="skip-intro" onClick={dismiss} autoFocus>Skip intro <X size={15}/></button>
    </dialog>
  </>;
}
