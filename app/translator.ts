import {extra,nativeMeaning} from './native';
import {infer,movement} from './context';
import {catalog,media,gloss,spell,type Entry} from './catalog';
import {bslCatalog,bslWord} from './bsl';
import {cslCatalog,cslVocabulary,cslWord} from './csl';
import {chineseForms,hasHan,simplify} from './bilingual';
import {localMedia,localSigns,sentences} from './localSigns';
import {sourceFor,translateText,regionalMeaning,type Target,type Source} from './inputLanguages';
import {recordingKey,stream,streamEntry,streams,streamMatches,wordKey} from './streams';
import {concept} from './concepts';
import type {Part} from './passage';

export type Span={text:string; ids:number[]; choices?:number[]; pending?:boolean; spelled?:boolean};
export type Plan={source:Source;target:Target;spans:Span[]};
const libraries={asl:catalog,csl:cslCatalog,bsl:bslCatalog,auslan:localSigns.auslan.catalog,lsf:localSigns.lsf.catalog};
const indices=new Map<Target,Map<string,Entry[]>>();
const cslPreferred=new Set(cslVocabulary);
const curated=new Set<Entry>(Object.values(libraries).flat());
const key=(text:string)=>hasHan(text)?simplify(text).replace(/[\s，。！？、,.?!]/gu,''):wordKey(text);
function dictionary(target:Target){
  const cached=indices.get(target);
  if(cached)return cached;
  const index=new Map<string,Entry[]>();
  for(const e of libraries[target]){
    if(e.gap||e.spell)continue;
    const forms=[e.title,...e.aliases,e.zh??'',...(target==='asl'?chineseForms(e.title):[])];
    for(const s of new Set(forms.map(key).filter(Boolean))){
      const matches=index.get(s)??[];
      if(key(e.title)===s||e.zh===s)matches.unshift(e);else matches.push(e);
      index.set(s,matches);
    }
  }
  indices.set(target,index);
  return index;
}
export function labelOf(id:number){
  return stream(id)?.label??localMedia(id)?.label??bslWord(id)?.title??cslWord(id)?.title??(media[id]?gloss(id):'');
}
const stop=new Set(['a','an','the','am','is','are','was','were','be','to','of','do','does','did']);
const frenchStop=new Set(['le','la','les','l','à','au','aux','de','des','du','d','un','une','suis','es','est','sont','ne','n','que','qu']);
function isConnector(token:string,src:Source){
  if(src==='zh')return ['的','了','吗','呢','啊'].includes(token);
  return (src==='fr'?frenchStop:stop).has(wordKey(token));
}
function tokens(text:string,src:Source){
  let input=text.normalize('NFKC').replace(/’/g,"'");
  if(src==='fr')input=input.replace(/\b([jldnmts])'(?=\p{L})/gui,"$1' ");
  else if(src!=='zh')input=input.replace(/\b(can't|cannot)\b/gi,'can not')
    .replace(/\b(could|would|should|will|must)n['’]?t\b/gi,'$1 not')
    .replace(/\b(?:don|doesn|didn|isn|aren|wasn|weren|won|hasn|hadn|haven)['’]?t\b/gi,'not')
    .replace(/\b(we|they|you)'re\b/gi,'$1 are').replace(/\bI'm\b/gi,'I am')
    .replace(/\b(I|we|you|they)'d like\b/gi,'$1 want');
  return input.match(/\p{Script=Han}|[\p{Script=Latin}\p{M}\p{N}]+(?:'[\p{Script=Latin}\p{M}]+)*|[.,:;?!，。！？、]|[^\s]/gu)??[];
}
const punct=/^[.,:;?!，。！？、]$/u;
const negative=/^(?:not|never|without|neither|nor|no|cannot|cant|dont|wont|pas|jamais|sans|aucun|rien|不|没|未|无|別|别|勿|不要|没有)$/iu;
function variants(word:string){
  const forms=[word];
  if(/^[a-z]{4,}$/i.test(word)){
    if(word.endsWith('ies'))forms.push(word.slice(0,-3)+'y');
    if(word.endsWith('s')&&!word.endsWith('ss'))forms.push(word.slice(0,-1));
    if(word.endsWith('ing')||word.endsWith('ed')){
      const base=word.replace(/(ing|ed)$/,'');
      forms.push(base,base+'e',base.replace(/([a-z])\1$/,'$1'));
    }
  }
  return forms;
}

function resolveUnit(text:string,src:Source,target:Target):Span|undefined{
  const index=dictionary(target);
  const raw=key(text);
  if(!raw)return;
  const meaning=concept(text,src);
  const translated=src==='en-GB'||src==='en-AU'?regionalMeaning(text,src):undefined;
  const terms=src==='fr'?[meaning]:[text,meaning,translated];
  if(src==='zh'&&raw==='想')terms.unshift('want');
  if(src==='zh'&&['不要','没有'].includes(raw))return; // split negation from verb
  if(src==='zh'&&['不','没'].includes(raw)&&(target==='lsf'||target==='auslan'))return;
  if(src==='zh'&&raw==='想想')terms.unshift('Think');
  if(target==='csl'&&['eat','吃饭','吃'].includes(raw))terms.push('Meal');
  if(src==='fr'&&!meaning)return;
  if(target==='csl'){
    const pivot=key(meaning??raw);
    if(pivot==='at a location')terms.push('在');
    if(pivot==='because')terms.push('因为');
  }
  if(target==='lsf'){
    const pivot=key(meaning??raw);
    if(pivot==='i')terms.push('Me');
    if(pivot==='phone')terms.push('Telephone');
  }
  if(target==='auslan'){
    // The specific Auslan entries for these verbs and prepositions share
    // recordings with FOOD and TOGETHER in the bundled dictionary.
    const pivot=meaning?.toLowerCase()??raw;
    if(pivot==='eat')terms.push('Food');
    if(pivot==='with')terms.push('Together');
  }
  const negated=negative.test(raw)||meaning==='not';
  for(const term of terms){
    if(!term)continue;
    const forms=variants(key(term));
    for(const s of forms){
      if(negated&&s!=='not'&&s!=='no'&&s!=='不'&&s!=='没'&&s!=='没有')continue;
      const entries=index.get(s);
      if(entries?.length){
        const best=entries.find(e=>cslPreferred.has(e))??entries[0];
        if(cslPreferred.has(best))return {text,ids:best.ids};
        if(entries.length>1&&entries.every(e=>e.ids.length===1)){
          return {text,ids:best.ids,choices:entries.map(e=>e.ids[0]),pending:true};
        }
        return {text,ids:best.ids};
      }
    }
  }
  if(negated)return;
  for(const term of [meaning,translated,...(src==='fr'?[]:[text])]){
    if(!term||hasHan(term))continue;
    for(const form of variants(key(term))){
      const matches=streamMatches(target,form);
      if(!matches.length)continue;
      // A broad keyword can be a related concept. Never automatically
      // present such a keyword as an exact dictionary entry.
      const exact=matches.filter(s=>wordKey(s.terms[0])===form||
        (target==='asl'&&wordKey(s.label.replace(/[a-z0-9]+$/,''))===form));
      if(!exact.length&&(form.includes(' ')||form.length<3))continue;
      const best=exact[0]??matches[0];
      const options=[...new Set([...exact,...matches].map(s=>s.id))];
      const pending=form==='park'||!exact.length||(['right','left','light','bank','spring','watch','match','bat','fair','kind','fly','can'].includes(form)&&options.length>1);
      return {text,ids:[best.id],...(options.length>1||pending?{choices:options,pending}:{})};
    }
  }
}

function asPart(text:string,plan:Plan):Part{
  const ids=plan.spans.flatMap(s=>s.ids);
  const missing=plan.spans.filter(s=>!s.ids.length).map(s=>s.text);
  if(!ids.length||missing.some(w=>negative.test(simplify(w))))return {text,entry:null,missing};
  const entry:Entry={title:text,ids,aliases:[],cat:11,plan,gap:missing.join(' · '),
    usage:'Vocabulary in input order. Check the meaning and any missing words before using these signs.'};
  return {text,entry,missing};
}

function assemble(text:string,src:Source,target:Target):Part[]{
  // Keep temporal 'at' and spatial 'at' distinct. Do not silently drop
  // a place, possessive, negative or time marker when no clip exists.
  const words=tokens(text,src);
  const cache=new Map<string,Span|undefined>();
  if(src==='fr'&&words.some(w=>/^n(e)?$/i.test(w))&&!words.some(w=>/^(pas|jamais|rien|aucun)$/i.test(w))){
    return [{text,entry:null,blocked:true,missing:['ne']}];
  }
  const spans:Span[]=[];
  for(let i=0;i<words.length;){
    const token=words[i];
    if(punct.test(token)){i++;continue}
    let hit:Span|undefined;
    const max=hasHan(token)?10:6;
    let end=i+1;
    while(end<Math.min(words.length,i+max)&&!punct.test(words[end])&&hasHan(words[end])===hasHan(token))end++;
    for(;end>i;end--){
      const fragment=words.slice(i,end).join(hasHan(token)?'':' ');
      if(end===i+1){
        if(words.length>1&&isConnector(token,src))break;
      }
      if(target==='csl'&&/^at$/i.test(fragment)&&/^(?:the )?(?:home|school|hospital|airport|station|library|restaurant|bank|church)\b/i.test(words.slice(end,end+2).join(' '))){
        hit=resolveUnit('At a location','en',target);
        if(hit){hit={...hit,text:fragment};break}
      }
      if(!cache.has(fragment))cache.set(fragment,resolveUnit(fragment,src,target));
      hit=cache.get(fragment);
      if(hit)break;
      // Don't split a known compound into unrelated individual characters.
      if(src==='zh'&&end>i+1&&concept(fragment,src)&&!/^不|^没/.test(fragment)){
        hit={text:fragment,ids:[]};
        break;
      }
    }
    if(hit){spans.push(hit);i=end;continue}
    if(!isConnector(token,src)||words.length===1)spans.push({text:token,ids:[]});
    i++;
  }
  // If a negation cannot be demonstrated, don't play the affirmative.
  if(spans.some(s=>!s.ids.length&&negative.test(simplify(s.text))))return [{text,entry:null,blocked:true,missing:spans.filter(s=>!s.ids.length).map(s=>s.text)}];
  if(!spans.length)return [{text,entry:null}];
  const groups:Span[][]=[[]];
  let length=0;
  for(const span of spans){
    if(length+span.ids.length>32||groups.at(-1)!.length>=40){groups.push([]);length=0}
    groups.at(-1)!.push(span);
    length+=span.ids.length;
  }
  return groups.map(group=>asPart(groups.length===1?text:group.map(s=>s.text).join(src==='zh'?'':' '),{source:src,target,spans:group}));
}
export function translatePassage(input:string,src:Source,target:Target):Part[]{
  // Preserve original recordings, approved study lists, and names first.
  const chunks=sentences(input);
  return chunks.flatMap(text=>{
    if(extra(src)){
      const en=nativeMeaning(text,src);
      if(!en)return [{text,entry:null,missing:[text]}];
      return translatePassage(en,'en',target).map(p=>{
        if(!p.entry?.plan)return {...p,text};
        const entry={...p.entry,title:text,plan:{...p.entry.plan,source:src}};
        return {...p,entry,text};
      });
    }
    const exact=translateText(text,src,target);
    if(exact.length&&exact.every(p=>p.entry&&(p.entry.spell||curated.has(p.entry))))return exact;
    const meaning=infer(text);
    if(meaning){
      const result=translateText(meaning,'en',target);
      const candidate=result[0]?.entry;
      if(result.length===1&&candidate&&curated.has(candidate)&&!candidate.gap&&!result[0].missing?.length){
        return [{text,entry:candidate,guidance:'AI interpretation · '+meaning+' · Check the intended meaning.'}];
      }
    }
    if(exact.length===1&&exact[0].choices?.length&&!exact[0].entry)return exact;
    const intro=/^(?:(?:je m[’']appelle|mon nom est|my name is)\s+|(?:我叫|我的名字是)\s*)([a-z]{1,24})[.!。！]?$/i.exec(text);
    if(intro){
      if(target==='asl'||target==='bsl'){
        const result=translateText((target==='asl'?'My name is ':'Spell ')+intro[1],'en',target);
        return result.map(p=>({...p,text}));
      }
      return [{text,entry:null}];
    }
    if(/^(?:je m[’']appelle |mon nom est |my name is |我叫|我的名字是)/i.test(text))return [{text,entry:null}];
    const order=movement(text,target);
    if(order){
      const signs=order.map(word=>resolveUnit(word,'en',target));
      if(signs.every((s):s is Span=>!!s&&!s.pending&&s.ids.length===1)){
        const part=asPart(text,{target,source:src,spans:signs});
        part.guidance=target.toUpperCase()+' word order · '+signs.map(s=>labelOf(s.ids[0])).join(' → ')+' · Unreviewed practice';
        if(part.entry)part.entry.usage=part.guidance;
        return [part];
      }
    }
    return assemble(text,src,target);
  });
}
export const pending=(e:Entry)=>!!e.plan?.spans.some(s=>s.pending);
export function choose(entry:Entry,index:number,id:number){
  if(!entry.plan?.spans[index]?.choices?.includes(id))return entry;
  const spans=entry.plan.spans.map((s,i)=>i===index?{...s,ids:[id],pending:false}:s);
  return asPart(entry.title,{...entry.plan,spans}).entry!;
}

export function spellMissing(entry:Entry,index:number){
  const plan=entry.plan;
  if(!plan||plan.target!=='asl')return entry;
  const span=plan.spans[index];
  if(!span||span.ids.length||negative.test(span.text))return entry;
  const letters=spell(span.text);
  if(!letters||letters.ids.length+entry.ids.length>64)return entry;
  const spans=plan.spans.map((s,i)=>i===index?{text:s.text,ids:letters.ids,spelled:true}:s);
  return asPart(entry.title,{...plan,spans}).entry!;
}
export function planKey(e:Entry,lang:Target,src:Source){
  const source=e.plan?.source??(stream(e.ids[0])?'en':src);
  const picks=e.plan?.spans.map(s=>s.spelled?'spell':s.choices&&!s.pending?recordingKey(s.ids[0]):'')??[];
  return 'study:'+lang+':'+JSON.stringify([source,e.title,picks,stream(e.ids[0])&&!e.plan?recordingKey(e.ids[0]):'']);
}
export function readPlan(value:string,lang:Target):Entry|undefined{
  const prefix='study:'+lang+':';
  if(!value.startsWith(prefix)||value.length>30000)return;
  try{
    const [source,text,picks,key]=JSON.parse(value.slice(prefix.length));
    if(typeof text!=='string'||text.length>20000||!Array.isArray(picks))return;
    if(key){
      const s=streams[lang].find(item=>recordingKey(item.id)===key);
      return s?streamEntry(s):undefined;
    }
    let e=translatePassage(text,sourceFor(source),lang)[0]?.entry;
    if(!e)return;
    for(let i=0;i<(e.plan?.spans.length??0);i++){
      if(picks[i]==='spell'){e=spellMissing(e,i);continue}
      const id=e.plan?.spans[i].choices?.find(n=>recordingKey(n)===(picks[i]||key));
      if(id)e=choose(e,i,id);
    }
    return e;
  }catch{return}
}
