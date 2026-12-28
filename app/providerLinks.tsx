import {useEffect,useMemo,useState} from 'react';
import {ExternalLink} from 'lucide-react';
import {makeIndex,providerUrl,findLinks,type IndexLanguage,type LinkRow} from './externalIndex';
import {relatedFrench} from './linkTranslations';
import type {Source} from './inputLanguages';
import {concept} from './concepts';
import {frenchLabel} from './french';
import {localSigns} from './localSigns';
import {streams,wordKey} from './streams';

const french=new Map(relatedFrench);
for(const row of localSigns.lsf.vocabulary)french.set(wordKey(row.title),row.fr);
for(const row of streams.lsf)french.set(wordKey(row.terms[0]),row.fr!);
const cache:Partial<Record<IndexLanguage,Promise<LinkRow[]>>>={};
function load(lang:IndexLanguage){
  return cache[lang]??=(lang==='lsf'?import('./lsf-links.json'):import('./bsl-links.json'))
    .then(m=>makeIndex(m.default)).catch(err=>{delete cache[lang];throw err});
}
export function ProviderLinks({lang,query:input,source,inline=false,missing=[]}:{lang:IndexLanguage;query:string;source:Source;inline?:boolean;missing?:string[]}){
  const [selected,setSelected]=useState('');
  const choices=[...new Set(missing)];
  const query=choices.includes(selected)?selected:choices[0]??input;
  const [index,setIndex]=useState<LinkRow[]>();
  const [failed,setFailed]=useState(false);
  const [limit,setLimit]=useState(inline?5:18);
  useEffect(()=>{
    let active=true;
    load(lang).then(rows=>{if(active)setIndex(rows)},()=>{if(active)setFailed(true)});
    return ()=>{active=false};
  },[lang]);
  useEffect(()=>setLimit(inline?5:18),[query,inline]);
  const english=concept(query,source)??query;
  const related=lang==='lsf'?(french.get(wordKey(english))??frenchLabel(english)):english;
  const results=useMemo(()=>{
    if(!index)return [];
    const direct=findLinks(index,query);
    if(!related||wordKey(query)===wordKey(related))return direct;
    const extra=findLinks(index,related).filter(r=>wordKey(r.label)===wordKey(related));
    return [...new Set([...extra,...direct])];
  },[query,related,index]);
  const name=lang==='lsf'?'Le Dico Elix':'SignBSL';
  return <section className="providerLinks">
    <h3>{name} · {lang==='lsf'?'French':'English'} dictionary</h3>
    {choices.length>1&&<div className="chips">{choices.map(item=><button key={item} aria-pressed={query===item} onClick={()=>setSelected(item)}>{item}</button>)}</div>}
    {inline&&<p>Look up “{query}”{related&&wordKey(related)!==wordKey(query)?' · Related term: '+related:''}</p>}
    <p role="status">{failed?'Dictionary index unavailable.':!index?'Loading index…':
      results.length?results.length.toLocaleString('en-US')+' matching links. Open a dictionary entry to check meanings and video availability.':
      'No dictionary links found. Try a shorter '+(lang==='lsf'?'French':'English')+' term.'}</p>
    <div className="providerGrid">{results.slice(0,limit).map(r=>
      <a lang={lang==='lsf'?'fr':'en'} href={providerUrl(lang,r.path)} key={r.path} target="_blank" rel="noreferrer">
        {r.label}<ExternalLink size={15} aria-hidden="true"/>
      </a>)}</div>
    {limit<results.length&&<button className="outline" onClick={()=>setLimit(n=>n+(inline?8:36))}>More dictionary links</button>}
  </section>;
}
