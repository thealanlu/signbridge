import {PhraseVideo} from './player';
import reviewed from './reviewed.json';
import type {Target} from './inputLanguages';
type Review={target:Target;english:string;video:string;notes:string;credit:string;source:string;license:string;date:string};
export const approved=(text:string,target:Target)=>typeof window!=='undefined' && !window.sbMedia
  ? (reviewed as Review[]).find(r=>r.target===target&&r.english===text.trim()) : undefined;
export function Approved({review,onComplete}:{review:Review;onComplete:()=>void}) {
  return <section>
    <h3>Verified translation</h3>
    <PhraseVideo title={review.english} url={(process.env.NEXT_PUBLIC_BASE_PATH||'')+review.video} onComplete={onComplete}/>
    <p>{review.notes}</p>
    <a href={review.source} target="_blank" rel="noreferrer">{review.credit} · {review.license}</a>
    <p>Reviewed by a Deaf signer and {review.target.toUpperCase()} linguist on {review.date}.</p>
  </section>;
}
