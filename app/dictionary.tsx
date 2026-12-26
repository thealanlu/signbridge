import {hasHan,zhKey} from './bilingual';
import {chineseVocabulary,lookupChinese} from './zh-vocabulary';
import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { OnlineClip } from './sequence';
import { gloss,media, normalize } from './catalog';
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

type Word = {word:string; ids:number[];local?:boolean};
type Bank = {byTerm:Map<string,number[]>; records:Map<number,RecordRow>};
const cache = new WeakMap<RecordRow[],Bank>();
function buildIndex(rows:RecordRow[]){
  const cached=cache.get(rows);
  if(cached)return cached;
  const byTerm=new Map<string,number[]>(), records=new Map<number,RecordRow>();
  for (const row of rows) {
    records.set(row[0],row);
    const title=normalize(row[1]);
    for(const term of new Set([title,...row[2].split(', ').map(normalize)])){
      if(!term)continue;
      const ids=byTerm.get(term) || [];
      if(title===term)ids.unshift(row[0]);else ids.push(row[0]);
      byTerm.set(term,ids);
    }
  }
  const bank={byTerm,records};
  cache.set(rows,bank);
  return bank;
}

export function findRecords(rows:RecordRow[],term:string){
  const {byTerm,records}=buildIndex(rows);
  const key=hasHan(term)?lookupChinese(zhKey(term))?.word:normalize(term);
  if(!key)return [];
  return (byTerm.get(key) || []).map(id=>records.get(id)!);
}

export function sequenceFor(text:string,rows:RecordRow[]){
  const {byTerm,records}=buildIndex(rows);
  const missing:string[]=[], words:Word[]=[];
  for(const {word,entry} of hasHan(text)?chineseVocabulary(text):vocabulary(text)){
    const related=byTerm.get(word)||[];
    // Prefer a local mapping, then the exact gloss. When several keyword
    // matches remain without either, ask for a choice before playback.
    const ids=entry ? [entry.ids[0],...related.filter(n=>n!==entry.ids[0])] : related;
    if(ids.length)words.push({word,ids,...(entry?{local:true}:{})});else missing.push(word);
  }
  return {words,missing:[...new Set(missing)],records};
}

function Practice({text,rows}:{text:string;rows:RecordRow[]}){
  const {words,missing,records}=useMemo(()=>sequenceFor(text,rows),[text,rows]);
  const [choices,change]=useState<Record<number,number>>({});
  const [started,start]=useState(false);
  const [page,setPage]=useState(0);
  const size=32;
  const items=words.slice(page*size,(page+1)*size);
  const ids=items.map((w,i)=>choices[page*size+i]??w.ids[0]);
  const online:Record<number,OnlineClip>={};
  const needsChoice=items.map((w,i)=>choices[page*size+i]===undefined &&
    (hasHan(text)?!w.local:!media[ids[i]] && w.ids.length>1) &&
    normalize(records.get(ids[i])?.[1]??'')!==w.word);
  const uncertain=needsChoice.filter(Boolean).length;
  for(const id of ids)if(!media[id]) {
    const row=records.get(id)!;
    online[id]={label:row[1],url:video(row)};
  }
  const network=Object.keys(online).length>0;
  if(!ids.length)return <div className="noSigns"><h3>No matching signs yet</h3><p>Try a shorter expression or explore the phrase library.</p></div>;
  const displayName=(id:number)=>media[id]?gloss(id):records.get(id)![1];
  const editable=!!uncertain||items.some(w=>w.ids.length>1);
  return <div className="practice">
    <div className="practiceTitle"><strong>Vocabulary practice</strong><span>{ids.length} {ids.length===1?'sign':'signs'}</span></div>
    <p className="practiceNote">Individual signs in {hasHan(text)?'input':'English'} order. No full ASL translation.</p>
    {missing.length>0 && <div className="omitted">No recording for {missing.slice(0,6).join(', ')}{missing.length>6?' and '+(missing.length-6)+' more':''}.</div>}
    {words.length>size&&<div className="spread"><button className="link" disabled={!page} onClick={()=>{start(false);setPage(page-1)}}>Previous</button><span>{page+1} / {Math.ceil(words.length/size)}</span><button className="link" disabled={(page+1)*size>=words.length} onClick={()=>{start(false);setPage(page+1)}}>Next</button></div>}
    {(!network || started) && !uncertain ?
      <Player key={ids.join('-')+page} compact auto={started} online={online} entry={{title:'Vocabulary practice',cat:11,usage:'',aliases:[],ids}}/> :
      <div className="sequenceStart">
        <div className="sequencePreview">{items.map((w,i)=><span key={i}>{needsChoice[i]?w.word+' ?':displayName(ids[i])}</span>)}</div>
        {!uncertain?<><button className="primary" onClick={()=>start(true)}><Play size={17} fill="currentColor"/>Play {ids.length===1?'sign':'all '+ids.length+' signs'}</button>
        <small>Loads recordings from ASL Signbank</small></>:<strong>Choose {uncertain===1?'a meaning':uncertain+' meanings'} below to play.</strong>}
      </div>}
    {editable&&<details className="meaningPicker" key={page} open={uncertain>0 || undefined}>
      <summary>Choose meanings</summary>
      {items.map((w,i)=>(w.ids.length>1 || needsChoice[i]) && <label key={i}>{w.word}
        <select className="field" value={needsChoice[i]?'':ids[i]} onChange={e=>{
          start(false);
          change({...choices,[page*size+i]:Number(e.target.value)});
        }}>
          {needsChoice[i]&&<option value="" disabled>Choose a meaning</option>}
          {w.ids.map(id=><option key={id} value={id}>{displayName(id)} · {records.get(id)?.[2] || w.word}</option>)}
        </select>
      </label>)}
    </details>}
  </div>;
}

export function Dictionary({text,library=false}:{text:string;library?:boolean}) {
  const [rows,setRows]=useState<RecordRow[]>([]), [failed,setFailed]=useState(false);
  const [watch,setWatch]=useState<RecordRow>();
  useEffect(()=>{
    let disposed=false;
    index().then(r=>{if(!disposed)setRows(r)}).catch(()=>{if(!disposed)setFailed(true)});
    return ()=>{disposed=true};
  },[]);
  const exact=useMemo(()=>findRecords(rows,text),[rows,text]);
  if (!failed&&!rows.length) return <p role="status">Looking up signs…</p>;
  if(!library && (!exact.length || normalize(text).split(' ').length>2))return <Practice text={text} rows={rows}/>;
  if (!exact.length) return failed?<a href="https://aslsignbank.com/" target="_blank" rel="noreferrer">Search ASL Signbank</a>:null;
  return <div className="wordStudy">
    {watch ? <div>
      <div className="spread"><strong>{watch[1]}</strong><button className="link" onClick={()=>setWatch(undefined)}>Back to matches</button></div>
      <p>{watch[2]}</p>
      <Player compact auto online={{[watch[0]]:{label:watch[1],url:video(watch)}}}
        entry={{title:watch[1],cat:11,usage:'',aliases:[],ids:[watch[0]]}}/>
    </div>:<>
      <h3>{library?'ASL Signbank matches':'Choose a meaning'}</h3>
      <p>Select a recording to play it from ASL Signbank.</p>
      <div className="definitions">{exact.map(row=><button key={row[0]} onClick={()=>setWatch(row)}><Play size={16}/><span><strong>{row[1]}</strong><small>{row[2]}</small></span></button>)}</div>
    </>}
  </div>
}
