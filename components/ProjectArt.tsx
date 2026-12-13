export default function ProjectArt({kind}:{kind:string}) {
  const lakehouse=kind==='lake'||kind==='recall';
  const hue=lakehouse?'#c6fc64':kind==='contract'?'#91c3f5':'#b6a4ef';
  return <div className={'project-art '+kind} aria-hidden="true" style={{color:hue}}>
    <svg viewBox="0 0 500 280" fill="none" preserveAspectRatio="xMidYMid meet">
      <defs><pattern id={'grid'+kind} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="currentColor" opacity=".12"/></pattern></defs>
      <rect width="500" height="280" fill={'url(#grid'+kind+')'}/>
      {lakehouse?<g stroke="currentColor">
        {[0,1,2,3,4,5].map((v)=><g key={v} transform={'translate(0 '+(-v*17)+')'}>
        <path d="m125 183 114-62 132 53-115 67z" fill="#141d12"/>
        <path d="m125 183 0 6 131 59 115-68v-6l-115 67z" fill="#25361a" opacity=".9"/>
        {v===5&&Array.from({length:12},(_,i)=><path key={i} opacity=".4" d={'M'+(133+9*i)+' '+(179-4.9*i)+'l128 55'}/>)}</g>)}
        <path d="M55 135h57l29-16m215 41h47l24-18" strokeDasharray="3 4"/><circle cx="55" cy="135" r="3"/><circle cx="426" cy="142" r="3"/></g>
      :kind==='contract'?<g stroke="currentColor">{[0,1,2].map(i=><g key={i} transform={'translate('+(i*40)+' '+(-i*15)+') skewY(-8)'}><path fill="#13202b" d="M150 110h72l25 25v104h-97z"/><path d="M222 110v25h25m-77 27h55m-55 14h44m-44 14h49m-49 22h18"/></g>)}<path d="M60 192h58l32-19m177-78 37-20h43" strokeDasharray="4 4"/><circle cx="408" cy="75" r="4"/></g>
      :<g stroke="currentColor">{[0,1,2,3,4,5,6].map((v)=><g key={v}><path opacity=".45" d={'M100 '+(58+v*26)+'L235 140L370 '+(66+v*24)}/><circle fill="#302939" cx="100" cy={58+v*26} r="5"/><circle fill="#17121f" cx="370" cy={66+v*24} r="5"/></g>)}{[48,35,22].map(r=><circle key={r} fill="#17151c" cx="235" cy="140" r={r}/>)}<path d="M201 140h17l7-13 8 29 8-21 4 5h21"/></g>}
    </svg><span className="diagram-caption mono">{kind==='recall'?'NOTICE / LOT / ORDER':kind==='lake'?'BRONZE / SILVER / GOLD':kind==='contract'?'DOCUMENT / REVIEW / APPROVAL':'INPUT / CLASSIFIER / RANKING'}</span></div>
}
