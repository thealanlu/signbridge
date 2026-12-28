import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Part } from './passage';

export function Queue({parts,position,select}:{parts:Part[];position:number;select:(i:number)=>void}) {
  const box=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=box.current!, el=node.querySelector<HTMLElement>('[aria-current=true]');
    if(el)node.scrollTop=el.offsetTop-(node.clientHeight-el.clientHeight)/2;
  },[position]);
  const waiting=(p:Part)=>p.entry?.plan?.spans.some(s=>s.pending);
  const matched=parts.filter(p=>p.entry && !p.entry.gap && !p.missing?.length&&!waiting(p)).length;
  return <section className="sentenceQueue" aria-label="Sentence navigation">
    <div className="spread">
      <div><h3>Sentence {position+1} of {parts.length}</h3>
        <small>{matched<parts.length?'Partial coverage · ':''}{matched} of {parts.length} matched</small>
      </div>
      <div className="row">
        <button className="icon" aria-label="Previous sentence" disabled={!position} onClick={()=>select(position-1)}><ChevronLeft/></button>
        <button className="icon" aria-label="Next sentence" disabled={position===parts.length-1} onClick={()=>select(position+1)}><ChevronRight/></button>
      </div>
    </div>
    <div className="sentences" ref={box}>{parts.map((p,i)=>
      <button key={i} aria-current={position===i} onClick={()=>select(i)}><span>{i+1}</span><span>{p.text}</span>{!p.entry?<small>Unmatched</small>:waiting(p)?<small>Choose</small>:p.missing?.length||p.entry.gap?<small>Partial</small>:null}</button>)}</div>
    <small>Playback pauses when a sign is missing or needs a choice.</small>
  </section>
}
