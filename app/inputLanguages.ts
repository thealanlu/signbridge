import {extra,nativeMeaning,nativeLabel,terms} from './native';
import {passage,type Part} from './passage';
import {bslPassage} from './bsl';
import {cslPassage} from './csl';
import {frenchPassage} from './french';
import {expression} from './expressions';
import {localSigns,sentences} from './localSigns';

export const inputs={
  en:{name:'English (US)',flag:'🇺🇸',locale:'en-US'},
  'en-GB':{name:'English (UK)',flag:'🇬🇧',locale:'en-GB'},
  'en-AU':{name:'English (AU)',flag:'🇦🇺',locale:'en-AU'},
  zh:{name:'Mandarin Chinese',flag:'🇨🇳',locale:'zh-CN'},
  fr:{name:'French',flag:'🇫🇷',locale:'fr-FR'},
  yue:{name:'Cantonese',flag:'🇭🇰',locale:'yue-Hant-HK'},
  ja:{name:'Japanese',flag:'🇯🇵',locale:'ja-JP'},
  ko:{name:'Korean',flag:'🇰🇷',locale:'ko-KR'},
  de:{name:'German',flag:'🇩🇪',locale:'de-DE'}
} as const;
export type Source=keyof typeof inputs;
export const sourceCodes=Object.keys(inputs) as Source[];
export function sourceFor(value:string|null):Source{
  return sourceCodes.find(code=>code===value||inputs[code].locale===value)??'en';
}

// Only substitute whole expressions. Keep the text people typed in the
// input, playback queue and share URL, even when a regional alias matches.
const shared:Record<string,string>={
  'aeroplane':'Airplane','colour':'Color',
  'loo':'Toilet','where is the loo':'Where is the toilet?',
  'where’s the loo':'Where is the toilet?', 'ta':'Thank you',
  'i’m knackered':'I am tired','i am knackered':'I am tired'
};
const australia:Record<string,string>={
  'g’day':'Hello','gday':'Hello',
  'how are you going':'How are you?','how’re you going':'How are you?',
  'thanks heaps':'Thank you',
  'arvo':'Afternoon'
};
const examples={
  fr:['Bonjour','Merci','Comment ça va ?','Je voudrais de l’eau','Au revoir','Pardon','Oui','Non'],
  'en-GB':['Hello','How are you?','Ta!','Where’s the loo?','I’m knackered','See you soon','Goodbye'],
  'en-AU':['G’day!','How are you going?','Thanks heaps!','Water, please','I’m happy','Goodbye']
};
export function regionalMeaning(text:string,code:Source){
  if(extra(code))return nativeMeaning(text,code);
  if(code==='fr')return;
  const meaning=expression(text,code==='zh');
  if(meaning||code==='zh'||code==='en')return meaning;
  const key=text.trim().toLowerCase().replace(/'/g,'’').replace(/[.!?]+$/,'').replace(/\s+/g,' ');
  if(code==='en-AU'&&Object.hasOwn(australia,key))return australia[key];
  if(Object.hasOwn(shared,key))return shared[key];
}
function regionalPassage(input:string,code:Source,resolve:(s:string)=>Part[]):Part[]{
  const chunks=sentences(input);
  if(!chunks.some(text=>regionalMeaning(text,code)))return resolve(input);
  return chunks.flatMap(text=>{
    const term=regionalMeaning(text,code);
    if(!term)return resolve(text);
    const result=resolve(term);
    // Preserve a target's own entries and missing-word feedback if it
    // cannot cover the complete expression.
    const hit=result[0];
    if(result.length===1&&hit.entry&&!hit.missing?.length&&!hit.entry.gap)return [{...hit,text}];
    return resolve(text);
  });
}

const resolvers={dgs:localSigns.dgs.passage,hksl:localSigns.hksl.passage,jsl:localSigns.jsl.passage,ksl:localSigns.ksl.passage,
  asl:passage, auslan:localSigns.auslan.passage, bsl:bslPassage,
  csl:cslPassage, lsf:localSigns.lsf.passage
};
export type Target=keyof typeof resolvers;
export function translateText(text:string,source:Source,target:Target):Part[]{
  const resolve=resolvers[target];
  if(extra(source))return sentences(text).flatMap(original=>{
    const en=nativeMeaning(original,source);
    if(!en)return [{entry:null,text:original}];
    return translateText(en,'en',target).map(p=>({...p,text:original}));
  });
  if(target==='dgs'||target==='hksl'||target==='jsl'||target==='ksl')
    return regionalPassage(text,source,resolve);
  return source==='fr'?frenchPassage(text,resolve):regionalPassage(text,source,resolve);
}

export function inputExamples(source:Source,target:Target){
  if(extra(source)){
    const list:string[]=[];
    for(const term of terms){
      const label=nativeLabel(term,source)!;
      const [p]=translateText(term,'en',target);
      if(p?.entry&&!p.entry.gap&&!p.missing?.length)list.push(label);
      if(list.length===5)break;
    }
    return list;
  }
  if(target==='dgs'||target==='hksl'||target==='jsl'||target==='ksl')return localSigns[target].examples.map(e=>source==='fr'?e.fr:source==='zh'?e.zh:e.title);
  if(source==='en'||source==='zh')return null;
  return examples[source].filter(text=>{
    const parts=translateText(text,source,target);
    return parts.length===1 && !!parts[0].entry && !parts[0].missing?.length && !parts[0].entry.gap;
  });
}
