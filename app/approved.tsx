import reviewed from './reviewed.json';
type Review={english:string;video:string;notes:string;credit:string;source:string;license:string;date:string};
export const approved=(text:string)=>typeof window!=='undefined' && !window.sbMedia
  ? (reviewed as Review[]).find(r=>r.english===text.trim()) : undefined;
export function Approved({review,onComplete}:{review:Review;onComplete:()=>void}) {
  return <section>
    <h3>Verified translation</h3>
    <video className="remoteClip" muted controls playsInline aria-label={review.english}
      src={(process.env.NEXT_PUBLIC_BASE_PATH||'')+review.video} onEnded={onComplete}/>
    <p>{review.notes}</p>
    <a href={review.source} target="_blank" rel="noreferrer">{review.credit} · {review.license}</a>
    <p>Reviewed by a Deaf signer and ASL linguist on {review.date}.</p>
  </section>;
}
