'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowRight, Download, Github, Linkedin, Mail, Pause, Play, RotateCcw} from 'lucide-react';
import * as THREE from 'three';
import {contact} from '../lib/content';
import DataCity from './DataCity';
import {makePortrait} from './portraitCloud';

function Universe({paused}: {paused: boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stopped = useRef(paused);
  useEffect(() => { stopped.current = paused; }, [paused]);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({canvas: element, alpha: true, antialias: true});
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, 1, .1, 120);
    const world = new THREE.Group();
    scene.add(world);
    const random = (i: number) => {
      const value = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    const stars = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      stars[i * 3] = (random(i * 3) - .5) * 70;
      stars[i * 3 + 1] = (random(i * 3 + 1) - .5) * 26;
      stars[i * 3 + 2] = -random(i * 3 + 2) * 78 + 12;
    }
    const starGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stars, 3));
    const starMaterial = new THREE.PointsMaterial({color: 0xb7e4e4, size: .057, transparent: true, opacity: .7});
    world.add(new THREE.Points(starGeometry, starMaterial));
    const curves: THREE.CatmullRomCurve3[] = [];
    const routeMaterials = [
      new THREE.LineBasicMaterial({color: 0x50c9cb, transparent: true, opacity: .4}),
      new THREE.LineBasicMaterial({color: 0xe7b477, transparent: true, opacity: .38}),
    ];
    for (let i = 0; i < 22; i++) {
      const side = (i - 10.5) * .67;
      const points = Array.from({length: 25}, (_, j) => {
        const t = j / 24;
        return new THREE.Vector3(side * (1 - t * .7) + Math.sin(t * 8 + i * .12) * 3, -3.3 + Math.sin(t * 6 + i * .29) * .6, 12 - t * 68);
      });
      const curve = new THREE.CatmullRomCurve3(points);
      curves.push(curve);
      world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(100)), routeMaterials[i % 5 === 0 ? 1 : 0]));
    }
    const packetGeometry = new THREE.BufferGeometry();
    const packetPositions = new Float32Array(120 * 3);
    packetGeometry.setAttribute('position', new THREE.BufferAttribute(packetPositions, 3));
    const packets = new THREE.Points(packetGeometry, new THREE.PointsMaterial({color: 0xffdc9e, size: .13, transparent: true, opacity: .95}));
    world.add(packets);
    const rings = new THREE.Group();
    const ringMaterial = new THREE.MeshBasicMaterial({color: 0x6bc4cc, wireframe: true, transparent: true, opacity: .16});
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(5 + i * 1.4, .028, 5, 100), ringMaterial);
      ring.rotation.set(.8 + i * .35, .32 - i * .25, .7);
      rings.add(ring);
    }
    rings.position.set(7, 2, -18);
    world.add(rings);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true, raf = 0, previous = 0, elapsed = 0, px = 0, py = 0;
    let scrollProgress = 0, disposed = false;
    const point = new THREE.Vector3();
    function render(now: number) {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      const dt = Math.min((now - previous) / 1000, .05);
      previous = now;
      if (!stopped.current && !reduced.matches) elapsed += dt;
      for (let i = 0; i < 120; i++) {
        const curve = curves[i % curves.length];
        curve.getPoint((random(i + 1000) + elapsed * (.035 + random(i) * .04)) % 1, point);
        point.toArray(packetPositions, i * 3);
      }
      packetGeometry.attributes.position.needsUpdate = true;
      rings.rotation.y = elapsed * .055;
      rings.rotation.z = elapsed * .025;
      const motion = reduced.matches || stopped.current ? 0 : 1;
      camera.position.set(px * .8 * motion, 2.8 + py * .35 * motion, 14 - scrollProgress * 5 * motion);
      camera.lookAt(0, -.5, -23);
      renderer.render(scene, camera);
      if (!stopped.current && !reduced.matches) raf = requestAnimationFrame(render);
    }
    function refresh() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(render);
    }
    const resize = new ResizeObserver(() => {
      const {clientWidth: width, clientHeight: height} = element!;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      refresh();
    });
    const observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; refresh();});
    const pointer = (event: PointerEvent) => {
      px = event.clientX / window.innerWidth * 2 - 1;
      py = event.clientY / window.innerHeight * 2 - 1;
    };
    const scroll = () => {
      const bounds = element.getBoundingClientRect();
      scrollProgress = Math.max(0, Math.min(1, -bounds.top / bounds.height));
      refresh();
    };
    // Keep a paused scene responsive to a later play command without animating it.
    const heartbeat = window.setInterval(refresh, 350);
    resize.observe(element);
    observer.observe(element);
    window.addEventListener('pointermove', pointer, {passive: true});
    window.addEventListener('scroll', scroll, {passive: true});
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', refresh);
    refresh();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearInterval(heartbeat);
      resize.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('visibilitychange', refresh);
      reduced.removeEventListener('change', refresh);
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);
  return <canvas ref={canvas} className="universe-canvas" aria-hidden="true"/>;
}

function PortraitIntro({paused, replay}: {paused: boolean; replay: number}) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const photo = image.current;
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!photo || !el || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReady(false);
      return;
    }
    const skipIntro = paused || (replay === 0 && location.hash && location.hash !== '#index');
    let disposed = false, raf = 0, start = 0, width = 0, height = 0;
    let finished = Boolean(skipIntro);
    let draw: ReturnType<typeof makePortrait>;
    const measure = () => {
      width = el.clientWidth;
      height = el.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (finished) renderPortrait(2.05, 1);
    };
    const size = new ResizeObserver(measure);
    measure();
    size.observe(el);
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !draw || disposed) return;
      visibility.disconnect();
      renderPortrait(finished ? 2.05 : 0, finished ? 1 : 0);
      setReady(true);
      if (!finished) raf = requestAnimationFrame(frame);
    }, {threshold: .18});
    function renderPortrait(time: number, reveal: number) {
      if (!draw || !width || !height) return;
      draw(ctx!, width, height, {time, reveal, yaw:0, pitch:0, cursorX:-999, cursorY:-999, force:0});
    }
    function frame(now: number) {
      if (disposed || !draw || !width || !height) return;
      if (!start) start = now;
      const elapsed = (now - start) / 1000;
      const reveal = Math.min(1, elapsed / 1.75);
      renderPortrait(elapsed, reveal);
      if (elapsed < 2.05) raf = requestAnimationFrame(frame);
      else finished = true;
    }
    photo.decode().then(() => {
      if (disposed || !width || !height) return;
      draw = makePortrait(photo);
      if (!draw) return;
      visibility.observe(el);
    }).catch(() => setReady(false));
    return () => {disposed = true; cancelAnimationFrame(raf); size.disconnect(); visibility.disconnect();};
  }, [paused, replay]);
  return <figure className={'cinematic-portrait'+(ready?' portrait-ready':'')}>
    <div className="portrait-orbit" aria-hidden="true"/>
    <img ref={image} src="/aagam-studio.webp" alt="Aagam Jain in a black shirt" width="960" height="1200" fetchPriority="high"/>
    <canvas ref={canvas} className="portrait-intro" aria-hidden="true"/>
    <div className="portrait-edge" aria-hidden="true"/>
  </figure>;
}
export default function CinematicJourney() {
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  return <>
    <section className="cinematic-hero" id="index" data-paused={paused}>
      <Universe paused={paused}/>
      <div className="universe-light" aria-hidden="true"/>
      <div className="cinematic-grid wrap">
        <div className="cinematic-copy">
          <p className="cinematic-role">DATA ENGINEERING <span/> AZURE <span/> MICROSOFT FABRIC</p>
          <h1>Aagam <span>Jain.</span></h1>
          <p className="cinematic-title">Engineering the<br/>flow of data.</p>
          <p className="cinematic-description">I build reliable data pipelines, intelligent systems and analytics that turn complex information into meaningful decisions.</p>
          <div className="cinematic-actions"><a className="cinematic-primary" href="#work">Explore my work <ArrowRight size={18}/></a><a className="cinematic-secondary" href={contact.resume} download><Download size={17}/> Résumé</a></div>
          <div className="cinematic-social"><a href={contact.github} aria-label="GitHub"><Github size={18}/> GitHub</a><a href={contact.linkedin} aria-label="LinkedIn"><Linkedin size={18}/> LinkedIn</a><a href={'mailto:'+contact.email}><Mail size={18}/> Email</a></div>
        </div>
        <PortraitIntro paused={paused} replay={replay}/>
      </div>
      <div className="cinematic-bottom wrap"><div className="cinematic-controls"><button onClick={()=>setPaused(value=>!value)} className="motion-control" aria-pressed={paused}>{paused?<Play size={15}/>:<Pause size={15}/>} {paused?'Play animation':'Pause animation'}</button><button className="motion-control replay-control" onClick={()=>{setPaused(false);setReplay(value=>value+1);}} aria-label="Replay portrait intro"><RotateCcw size={15}/> Replay</button></div><a href="#data-city">Scroll to explore <ArrowDown size={16}/></a><span>Kota, India</span></div>
    </section>
    <section id="data-city" className="universe-city">
      <div className="wrap section city-section">
        <div className="section-heading"><h2>Data City<span>.</span></h2><p>Explore the systems I build. Each tower opens a real project and its engineering story.</p></div>
        <div className="city-frame"><DataCity paused={paused}/></div>
        <div className="city-route"><a href="#case-recall">RecallGraph <ArrowRight size={15}/></a><a href="#case-lake">DataOps <ArrowRight size={15}/></a><a href="#case-contract">ContractHub <ArrowRight size={15}/></a><a href="#case-health">Health AI <ArrowRight size={15}/></a></div>
      </div>
    </section>
  </>;
}
