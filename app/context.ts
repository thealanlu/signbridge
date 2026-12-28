import {englishLabel} from './french';
import type {Source,Target} from './inputLanguages';
import {trainingExamples} from './expressions';
import {simplify} from './bilingual';
import {phraseKey} from './localSigns';

export function detect(text:string):Source{
  if(/唔|哋|咩|喺|冇|嘅|嘢|畀|多謝|聽日|早唞|返學|早晨|好攰|尋日/.test(text))return 'yue';
  if(/\p{Script=Han}/u.test(text))return 'zh';
  const s=phraseKey(text);
  const meaning=englishLabel(text);
 if(meaning&&phraseKey(meaning)!==s&&!['hi','hello','thanks','bye','ok','okay','café'].includes(s))return 'fr';
 if(/[àâçèêëîïôùûÿœ]/i.test(s)||/^(?:café|résumé)$/i.test(s)===false&&/é/.test(s)||
    /\b(bonjour|bonsoir|salut|coucou|merci|moi|je|nous|vous|comment|eau|suis|vais|veux|peux|pouvez|voudrais|demain|au revoir|mon|ma|une|les|dans|avec|pour|pas|quoi|aide|manger|oui|non|pain au chocolat|heureux|encore|ami|s il te|s il vous)\b/.test(s))return 'fr';
  if(/\b(g day|arvo|brekkie|thanks heaps)\b/.test(s))return 'en-AU';
  if(/\b(loo|cheers mate|lorry|chemist s)\b/.test(s))return 'en-GB';
  return 'en';
}

// Cosine nearest-neighbour intent classifier. Adjacent pairs retain local
// order. Reject unfamiliar content, negations and weak or ambiguous winners.
const extra:Record<string,string[]>={
 'Can we eat together?':['would you like to grab a bite with me','want to grab a bite together','shall we grab a bite to eat','would you like to get some food with me','do you want to grab a bite with me','ça te dit de manger ensemble','on mange ensemble','一起吃个饭好吗'],
 'Can you help me?':['could you lend me a hand','would you mind giving me a hand','can you give me a helping hand','could you help me out','tu peux me donner un coup de main','可以帮我个忙吗'],
 'Can you repeat that?':['could you say that one more time','would you mind repeating that','could you repeat that for me','can you say that once more','sorry could you say that again','would you mind saying that again','could you run that by me again','pouvez vous redire ça','请再说一遍'],
 'I am tired':['i feel completely worn out','i am worn out','i am exhausted','i feel exhausted','i am totally exhausted','i am feeling wiped out','je suis épuisé','我累坏了'],
 'How are you?':['how is everything going','how are things going','how have things been','comment allez vous','你最近怎么样'],
 'I need help':['i could really use some help','i need some assistance','i need a helping hand','j ai besoin d aide','我需要有人帮忙'],
 'Nice to meet you!':['it is a pleasure to meet you','glad to meet you','delighted to meet you','ravi de faire votre connaissance','很高兴见到你'],
 'Thank you':['i really appreciate it','thanks a million','thank you so much','merci infiniment','非常感谢'],
 'Goodbye':['catch you later','see you around','see you later','à la prochaine','回头见'],
 'Hello':['hello there','hey there','bonjour','你好'],
 'Sorry':['i am so sorry','my apologies','je suis désolé','真的很抱歉']
};
function vector(text:string){
 const words=simplify(phraseKey(text)).replace(/\bi m\b/g,'i am').replace(/\b(please|really|just|very|perhaps|possibly|kindly|totally|completely|actually|so)\b/g,' ').match(/\p{Script=Han}|[\p{Script=Latin}]+|\d+/gu)??[];
 return {words,features:new Set([...words,...words.slice(1).map((w,i)=>words[i]+' '+w)])};
}
const train=[...trainingExamples(),...Object.entries(extra).flatMap(([label,list])=>list.map(s=>[s,label]))].map(([s,label])=>({...vector(s),label}));
export function infer(text:string){
 if(text.length>130||/[0-9]|\b(no|not|never|without|if|unless|ne|pas|jamais|sans|don|won|can t|didn|isn)\b|[没不无未别勿]/iu.test(phraseKey(text)))return;
 const {words,features}=vector(text);
 if(words.length>15||new Set(words).size!==words.length)return;
 if(words.length<2)return;
 const votes=new Map<string,number>();
 for(const sample of train){
   if(words.some(w=>!sample.features.has(w))||sample.words.some(w=>!features.has(w)&&!['would','could','can','do'].includes(w)))continue;
   if(words.join(' ')!==sample.words.filter(w=>features.has(w)).join(' '))continue;
   let hits=0;
   for(const feature of features)if(sample.features.has(feature))hits++;
   const score=hits/Math.sqrt(features.size*sample.features.size);
   votes.set(sample.label,Math.max(votes.get(sample.label)??0,score));
 }
 const [best,next]=[...votes].sort((a,b)=>b[1]-a[1]);
 if(best&&best[1]>=.86&&best[1]-(next?.[1]??0)>.1)return best[0];
}

// Narrow, positive movement clauses only. Leave other constructions to
// the target's own dictionary. Never reorder incomplete or ambiguous signs.
export function movement(text:string,target:Target){
 const s=phraseKey(text);
 const places:Record<string,string>={
   école:'School',église:'Church',hôpital:'Hospital',aéroport:'Airport',restaurant:'Restaurant',banque:'Bank',gare:'Train station',bibliothèque:'Library',
   学校:'School',医院:'Hospital',机场:'Airport',餐厅:'Restaurant',银行:'Bank',教堂:'Church',火车站:'Train station',图书馆:'Library'
 };
 const en=/^(?:(today|tomorrow) )?i (?:am going|go|will go|m going|am heading) to (?:the )?(school|hospital|airport|restaurant|bank|church|train station|library|park|beach|cinema|zoo|hotel|museum)(?: (today|tomorrow))?$/.exec(s);
 const fr=/^(?:(demain|aujourd hui) )?je vais (?:à l |à la |au )(école|église|hôpital|aéroport|restaurant|banque|gare|bibliothèque)(?: (demain|aujourd hui))?$/.exec(s);
 const zh=/^(?:(明天|今天)我|我(明天|今天))去(学校|医院|机场|餐厅|银行|教堂|火车站|图书馆)$/.exec(simplify(s));
 const match=en??fr;
 if(!zh&&(!match||!!match[1]===!!match[3]))return;
 const when=/tomorrow|demain|明天/.test(s)?'Tomorrow':'Today';
 const destination=zh?places[zh[3]]:fr?places[fr[2]]:en![2];
 if(target==='auslan')return [when,'Me','Go',destination];
 if(target==='bsl')return [when,'I',destination,'Go'];
 if(target==='asl')return [when,'I','Go',destination];
 if(target==='lsf')return [when,destination,'Me','Go'];
 if(target==='csl')return ['I',when,'Go',destination];
}
