import {useEffect,useMemo,useState} from 'react';
import {ExternalLink} from 'lucide-react';
import {platforms,type Institutional} from './lessons';
import {destination,lookup,prepare,vocabulary,type Index} from './directory';

const indexes:Partial<Record<Institutional,Promise<Index>>>={};
function fetchIndex(lang:Institutional){
  return indexes[lang]??=(lang==='dgs'?import('./dgs-index.json'):import('./ksl-index.json'))
    .then(data=>prepare(data.default)).catch(error=>{delete indexes[lang];throw error});
}

export function DirectoryResults({lang,query,compact=false}:{lang:Institutional;query:string;compact?:boolean}){
  const [choice,setChoice]=useState<{input:string;word:string}>();
  const selected=choice?.input===query?choice.word:undefined;
  const [rows,setRows]=useState<Index>();
  const [failed,setFailed]=useState(false);
  const [limit,setLimit]=useState(compact?6:24);
  useEffect(()=>{
    let active=true;
    fetchIndex(lang).then(index=>{if(active)setRows(index)},()=>{if(active)setFailed(true)});
    return ()=>{active=false};
  },[lang]);
  useEffect(()=>setLimit(compact?6:24),[query,compact]);
  const full=useMemo(()=>rows?lookup(rows,query):[],[rows,query]);
  const words=useMemo(()=>rows&&!full.length?vocabulary(rows,query):[],[rows,full,query]);
  const results=useMemo(()=>rows&&selected?lookup(rows,selected):full,[rows,selected,full]);
  const [name,url]=platforms[lang];
  const language=lang==='dgs'?'German':'Korean';
  return <section className={'directoryResults'+(compact?' compact':'')} aria-label={name}>
    <h3>{name}</h3>
    {words.length>0&&<>
      <p>No full phrase match. Choose an individual word to look up.</p>
      <div className="chips">{words.map(word=><button key={word} aria-pressed={word===selected}
        onClick={()=>setChoice({input:query,word})}>{word}</button>)}</div>
    </>}
    <p role="status">{failed?'Index unavailable.':!rows?'Loading dictionary…':
      results.length?results.length.toLocaleString('en-US')+' '+(results.length===1?'entry':'entries')+' · Opens on the dictionary website':
      words.length?'':'No matching dictionary entries. Try a word in '+language+'.'}</p>
    {!results.length&&<a className="link" href={url} target="_blank" rel="noreferrer">Open {name} <ExternalLink size={16}/></a>}
    <div className="directoryGrid">{results.slice(0,limit).map(({label,ref})=>
      <a key={ref+' '+label} href={destination(lang,ref)} target="_blank" rel="noreferrer">
        <span><strong lang={lang==='ksl'?'ko':'de'}>{label}</strong>
        <small>{lang==='ksl'?(ref.startsWith('SPE')?'Specialist':'Everyday')+' · #'+ref.slice(3):
          'DGS #'+ref.replace('.html#reading',' · Sense ').replace('.html#compounds',' · Compounds')}</small></span>
        <ExternalLink aria-hidden="true" size={16}/>
      </a>)}</div>
    {limit<results.length&&<button className="outline" onClick={()=>setLimit(n=>n+(compact?6:24))}>More dictionary entries</button>}
  </section>;
}
