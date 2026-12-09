'use client';

import {useEffect, useState} from 'react';
import {ExternalLink, Github} from 'lucide-react';
import healthDemo from '../lib/health-demo.json';

export default function DemoLink({repo, demo}: {repo:string; demo:string}) {
  const [available,setAvailable]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    async function refresh() {
      try {
        const response=await fetch(healthDemo.statusUrl,{signal:controller.signal,cache:'no-cache'});
        if(!response.ok) throw new Error('Status unavailable');
        const status=await response.json();
        if(!controller.signal.aborted) setAvailable(status.available===true);
      } catch {
        if(!controller.signal.aborted) setAvailable(false);
      }
    }
    const onFocus=()=>{void refresh();};
    void refresh();
    window.addEventListener('focus',onFocus);
    return ()=>{controller.abort();window.removeEventListener('focus',onFocus);};
  },[]);
  return <>{available && <a href={demo}><ExternalLink size={15}/>Live demo</a>}
    <a href={repo}><Github size={15}/>{available?'Source code':'View source code'}</a></>;
}
