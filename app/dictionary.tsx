import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { media, normalize } from './catalog';
import { vocabulary } from './passage';
import { Player } from './player';

export type RecordRow = [number, string, string, string];
declare global { interface Window { sbIndex?: RecordRow[] } }
let loaded: Promise<RecordRow[]> | undefined;
function index() {
  if (window.sbIndex) return Promise.resolve(window.sbIndex);
  return loaded ??= fetch((process.env.NEXT_PUBLIC_BASE_PATH || '')+'/signbank.json')
    .then(r => { if (!r.ok) throw Error(); return r.json() as Promise<RecordRow[]>; })
    .catch(e => { loaded=undefined; throw e; });
}

const source = (id:number) => 'https://aslsignbank.com/dictionary/gloss/'+id+'.html';
const video = (row:RecordRow) => media[row[0]]
  ? (window.sbMedia?.(media[row[0]].file) || (process.env.NEXT_PUBLIC_BASE_PATH||'')+'/clips/'+media[row[0]].file)
  : 'https://aslsignbank.com/dictionary/protected_media/glossvideo/ASL/'+row[3];

export function findRecords(rows: RecordRow[], term: string) {
  const query=normalize(term);
  if (!query || query.length>100) return [];
  const direct:RecordRow[]=[], equivalent:RecordRow[]=[];
  for(const row of rows) {
    if(normalize(row[1])===query) direct.push(row);
    else if(row[2].split(', ').some(t=>normalize(t)===query)) equivalent.push(row);
  }
  return [...direct,...equivalent];
}

export function Dictionary({text,library=false}:{text:string;library?:boolean}) {
  const [rows,setRows]=useState<RecordRow[]>([]), [failed,setFailed]=useState(false);
  const [chosen,choose]=useState(''),[watch,setWatch]=useState<RecordRow>(),[error,setError]=useState(false);
  useEffect(()=>{
    let disposed=false;
    index().then(r=>{if(!disposed)setRows(r)}).catch(()=>{if(!disposed)setFailed(true)});
    return ()=>{disposed=true};
  },[]);
  const words=useMemo(()=>vocabulary(text),[text]);
  const exact=useMemo(()=>findRecords(rows,text),[rows,text]);
  const options=useMemo(()=>{
    if (library) return [];
    const keys=new Set(words.map(w=>w.word));
    const known=new Set<string>();
    for(const [,label,terms] of rows) for(const s of [label,...terms.split(', ')]) {
      const key=normalize(s);
      if(keys.has(key))known.add(key);
    }
    return words.filter(w=>w.entry||known.has(w.word));
  },[words,rows,library]);
  const term=chosen || (exact.length ? text : options[0]?.word);
  const local=options.find(o=>o.word===term)?.entry;
  const matches=useMemo(()=>term===text ? exact : term ? findRecords(rows,term) : [],[term,rows,text,exact]);
  if (!failed&&!rows.length) return <p role="status">Looking up signs…</p>;
  if (!term || (library && !exact.length)) return failed?<a href="https://aslsignbank.com/" target="_blank" rel="noreferrer">Search ASL Signbank</a>:null;
  return <div className="wordStudy">
    <h3>{library?'ASL Signbank matches':exact.length?'Dictionary matches':'Individual signs'}</h3>
    <p>Choose the meaning that fits. These are individual examples. Online clips load from ASL Signbank when selected.</p>
    {!library && options.length>0 && !exact.length && <div className="chips wordList">
      {options.map(({word})=><button key={word} aria-current={term===word} onClick={()=>{choose(word);setWatch(undefined)}}>{word}</button>)}
    </div>}
    {watch ? <div>
      <div className="spread"><strong>{watch[1]}</strong><button className="link" onClick={()=>setWatch(undefined)}>Back to matches</button></div>
      <p>{watch[2]}</p>
      {error?<p role="alert">Video unavailable here. Open the original entry below.</p>:<video controls playsInline muted autoPlay className="remoteClip" src={video(watch)} aria-label={watch[1]+' dictionary video'} onError={()=>setError(true)}/>}
      <a href={source(watch[0])} target="_blank" rel="noreferrer">ASL Signbank, 2026 <ExternalLink size={14}/></a>
    </div>:<>
    {local && !library && !exact.length && <Player key={term} entry={local} compact/>}
    <div className="definitions">{matches.filter(r=>library||exact.length||!local?.ids.includes(r[0])).map(row=><button key={row[0]} onClick={()=>{setError(false);setWatch(row)}}><Play size={16}/><span><strong>{row[1]}</strong><small>{row[2]}</small></span></button>)}</div>
    </>}
  </div>
}
