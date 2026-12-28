import auslan from './auslan-streams.json';
import lsf from './lsf-streams.json';
import asl from '../public/signbank.json';
import {media, type Entry} from './catalog';
import {simplify} from './bilingual';
import type {Target} from './inputLanguages';

export type Stream = {
  id:number; lang:'asl'|'lsf'|'auslan'; language:'ASL'|'LSF'|'Auslan';
  label:string; terms:string[]; source:string; url:string; credit:string;
  fr?:string; zh?:string;
};
export const wordKey=(value:string)=>simplify(value).replace(/[’']/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const bank=new Map<number,Stream>();
const index=new Map<string,Stream[]>();
export const streams:Record<Target,Stream[]>={dgs:[],hksl:[],jsl:[],ksl:[],asl:[],auslan:[],lsf:[],bsl:[],csl:[]};
function register(row:Stream){
  bank.set(row.id,row);
  streams[row.lang].push(row);
  for(const term of new Set(row.terms.map(wordKey).filter(Boolean))){
    const key=row.lang+':'+term;
    const matches=index.get(key)??[];
    if(wordKey(row.label)===term)matches.unshift(row);
    else matches.push(row);
    index.set(key,matches);
  }
}
export const stream=(id:number)=>bank.get(id);
export const streamMatches=(target:Target,term:string)=>index.get(target+':'+wordKey(term))??[];
const auslanBase='https://object-store.rc.nectar.org.au/v1/AUTH_92e2f9b70316412697cddc6f3ac0ee4e/staticauslanorgau/';
for(const [i,[path,label,...terms]] of auslan.entries()){
  const url=auslanBase+path;
  register({id:400000+i,lang:'auslan',language:'Auslan',url,source:url,credit:'Auslan Signbank',label,terms:[label,...terms]});
}
for(const [id,path,fr,en,zh,...terms] of lsf as [number,string,string,string,string,...string[]][]){
  register({id,lang:'lsf',language:'LSF',fr,zh,label:fr,terms:[en,...terms],
    credit:'Laura Jauvert · Wikimedia Commons',url:'https://upload.wikimedia.org/wikipedia/commons/'+path,
    source:'https://commons.wikimedia.org/wiki/Special:Redirect/page/'+id});
}
for(const [id,label,keywords,path] of asl as [number,string,string,string][]){
  if(media[id])continue;
  register({id,lang:'asl',language:'ASL',label,terms:[label,...keywords.split(', ')],
    source:'https://aslsignbank.com/dictionary/gloss/'+id+'.html',credit:'ASL Signbank',
    url:'https://aslsignbank.com/dictionary/protected_media/glossvideo/ASL/'+path});
}

// Use a source path as an identifier in bookmarks. The index position of
// an Auslan recording may change as new source files are added.
export function recordingKey(id:number){
  const s=stream(id);
  return s?.lang==='auslan'?s.url.slice(auslanBase.length):String(id);
}
export function streamEntry(s:Stream):Entry{
  return {title:s.terms[0],zh:s.zh,aliases:[...s.terms.slice(1),s.fr??'',s.zh??''].filter(Boolean),
    cat:11,ids:[s.id],usage:s.credit+' · '+(s.fr||s.terms.slice(1,4).join(', ')||'Online recording')};
}
export function searchStreams(lang:Target,query:string,limit:number){
  const term=wordKey(query);
  if(!term||!streams[lang].length)return [];
  const found=new Set<Stream>(streamMatches(lang,term));
  for(const s of streams[lang]){
    if(found.size>=limit)break;
    if(s.terms.some(t=>wordKey(t).includes(term))||(s.fr&&wordKey(s.fr).includes(term))||s.zh===term)found.add(s);
  }
  return [...found].slice(0,limit).map(streamEntry);
}
