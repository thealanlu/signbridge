import {catalog,normalize,type Entry} from './catalog';
import {chineseForms,zhKey} from './bilingual';
import labels from './csl-data.json';

// Use the bilingual text column only as a dictionary for vocabulary study.
// No recording number from the Chinese dataset can enter the ASL player.
type Term={word:string;entry?:Entry};
const local=new Map<string,Term>();
for(const entry of catalog){
  if(entry.ids.length!==1)continue;
  for(const form of chineseForms(entry.title)){
    const key=zhKey(form);
    if(key.length<=4)local.set(key,{word:normalize(entry.title),entry});
  }
}
const translations=new Map<string,Set<string>>();
for(const [zh,en] of labels){
  const key=String(zh).replace(/[12]-\d+$/,'');
  const word=String(en).replace(/ \(sign \d-\d\)$/i,'').trim().toLowerCase();
  if(!/^[a-z]+(?:[ -][a-z]+){0,2}$/.test(word)||!/^\p{Script=Han}{1,8}$/u.test(key))continue;
  const senses=translations.get(key)??new Set<string>();
  senses.add(normalize(word));
  translations.set(key,senses);
}
for(const [zh,word] of Object.entries({爱:'love',喝:'drink',吃:'eat',想:'want',没:'not',别:'not',他:'he',她:'she',他们:'they',地铁:'subway',车站:'station',地铁站:'subway station',最近的:'nearest',在哪:'where',在哪里:'where',机场:'airport',晚上:'evening',晚安:'good night'})){
  translations.set(zh,new Set([word]));
}
export function lookupChinese(token:string):Term|undefined{
  const term=local.get(token);
  if(term)return term;
  const words=translations.get(token);
  if(words?.size===1)return {word:[...words][0]};
}
export function chineseVocabulary(text:string){
  const pieces=text.match(/\p{Script=Han}+|[a-zA-Z0-9’']+/gu)??[];
  const result:Term[]=[];
  for(const piece of pieces){
    const value=zhKey(piece);
    if(/^[a-z0-9]/.test(value)){
      result.push({word:normalize(value)});
      continue;
    }
    const units=Array.from(value);
    for(let i=0;i<units.length;){
      // Preserve NOT + LIKE in partial phrases as in the local ASL catalog,
      // instead of requiring a different online sense of "dislike".
      if(units.slice(i,i+3).join('')==='不喜欢'){
        result.push(local.get('不')!,local.get('喜欢')!);
        i+=3;
        continue;
      }
      let end=Math.min(i+8,units.length);
      for(;end>i;end--){
        const key=units.slice(i,end).join('');
        if(!translations.has(key)&&!local.has(key))continue;
        result.push(lookupChinese(key)??{word:key});
        break;
      }
      if(end===i)result.push({word:units[i++]});
      else i=end;
    }
  }
  return result;
}
