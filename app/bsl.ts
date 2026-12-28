import recordings from './bsl-data.json';
import forms from './zh-asl.json';
import {categories, type Entry} from './catalog';
import {simplify} from './bilingual';
import type {Part} from './passage';

type Sign = Entry & {slug:string; refs:string[]; zh:string};
type Row = [string,string,string,number,string[]];
const base=200000;
const tokens=(s:string)=>simplify(s).replace(/['’]/g,'').match(/\p{Script=Han}|[a-z0-9]+|[^\s.,?!，。！？、。;；:\-]/gu)??[];
const key=(s:string)=>tokens(s).join(' ');
const chinese=new Map(Object.entries(forms).map(([title,aliases])=>[key(title),aliases]));
const aliases:Record<string,string[]>={
  neighbour:['Neighbor'], grey:['Gray'], colour:['Color'], keys:['Keys'], mountains:['Mountain'], swim:['Swimming'], exercise:['Exercise (physical)'],
  hello:['Hi','Hey','您好','嗨'], 'how-are-you':['How are you doing','最近怎么样'],
  'what-is-your-name':["What’s your name"], 'nice-to-meet-you':['Pleased to meet you'],
  'thank-you':['Thanks','Thank you very much','非常感谢'],goodbye:['Bye','Good bye','拜拜'],
  'youre-welcome':['You are welcome','不用谢'], 'i-dont-understand':['I do not understand','我不懂'],
  'are-you-ok':['Are you okay','你没事吧'], 'can-i-help-you':['我能帮你吗'],
  bsl:['BSL','英國手語','英式手语'], 'sign-language':['手語'], 'how-much':['How much is it','价格多少'],
  we:['Us'], mum:['Mom'], dad:['Daddy'], sister:['姐姐','妹妹'],brother:['哥哥','弟弟'],
  plane:['Airplane','Aeroplane'], toilet:['Restroom','洗手间','卫生间'], underground:['Subway','Metro'],
  'united-kingdom':['UK','Britain'], america:['USA','United States'], learn:['Learning','学'],
  interpreter:['翻译员'], teacher:['教师'], repeat:['再说一遍'], hungry:['饿了'], eat:['Eating','吃饭'],
  food:['食品'], like:['喜爱'],happy:['高兴'], sad:['难过'],okay:['OK'], speak:['说'], together:['一块儿'],
  can:['可以'], what:['啥'], where:['哪儿','在哪儿'], not:['没有'], no:['不行'],yes:['是'],
  monday:['周一'],tuesday:['周二'],wednesday:['周三'],thursday:['周四'],friday:['周五'],saturday:['周六'],sunday:['周日'],
};
['zero','one','two','three','four','five','six','seven','eight','nine','ten'].forEach((s,i)=>aliases[s]=[String(i)]);
// Rows are append-only. The numeric IDs are used exclusively for study progress.
const signs:Sign[]=(recordings as Row[]).map(([slug,title,zh,cat,refs],index)=>{
  const letter=zh.startsWith('字母');
  return {slug,title,zh,cat,refs,ids:[base+index],usage:refs.length===1?'1 recording':refs.length+' recordings',
    aliases:letter?[]:[...new Set([...(aliases[slug]??[]),...(chinese.get(key(title))??[])])]};
});
export const bslWord=(id:number)=>signs[id-base];
export const bslLetters=signs.filter(s=>s.zh.startsWith('字母'));
export const bslVocabulary=signs.filter(s=>!s.zh.startsWith('字母'));
export const bslUrl=(id:number)=>'https://www.signbsl.com/sign/'+bslWord(id).slug;
const bySlug=new Map(bslVocabulary.map(s=>[s.slug,s]));
export const bslExamples=['how-are-you','what-is-your-name','i-dont-understand','nice-to-meet-you','thank-you','bsl'].map(s=>bySlug.get(s)!);
const lookup=new Map<string,Sign>();
for(const sign of bslVocabulary){
  for(const text of [sign.title,sign.zh, ...sign.aliases])if(!lookup.has(key(text)))lookup.set(key(text),sign);
}
for(const sign of bslVocabulary)for(const text of [sign.title,sign.zh])lookup.set(key(text),sign);
const maxWords=Math.max(...Array.from(lookup.keys(),x=>x.split(' ').length));
export function bslSpell(word:string):Entry|null {
  if(!/^[a-z]{1,24}$/i.test(word))return null;
  const title=word.toUpperCase();
  return {title, ids:Array.from(title,c=>bslLetters[c.charCodeAt(0)-65].ids[0]),cat:5,aliases:[],spell:true,usage:'BSL fingerspelling · Individual letter recordings'};
}
// These are study lists of related concepts. Never treat them as recordings
// of whole sentences or as instructions for British Sign Language word order.
const sets=new Map<string,Entry>();
export const bslCatalog:Entry[]=[...bslVocabulary];
function study(slugs:string,...phrases:string[]){
  const ids=slugs.split(' ').map(slug=>bySlug.get(slug)!.ids[0]);
  const [title,...aliases]=phrases;
  const zh=aliases.find(s=>/\p{Script=Han}/u.test(s));
  const e={title,zh,aliases,ids,cat:bslWord(ids[0]).cat,usage:ids.map(id=>bslWord(id).title).join(' → ')};
  bslCatalog.push(e);
  for(const phrase of phrases)sets.set(key(phrase),e);
}
study('we can eat together','Can we have food together','Can we eat together','我们可以一起吃饭吗','我们能一起吃饭吗');
study('today you think what',"What's on your mind today","What's in your mind today",'What are you thinking about today','你今天在想什么','你今天想什么');
study('i learn bsl','I am learning British Sign Language','I am learning BSL',"I'm learning BSL",'我正在学习英国手语','我在学英国手语');
study('you can repeat','Can you repeat that','Could you repeat that','你能重复一遍吗','请再说一遍');
study('you can help me','Can you help me','你能帮我吗','你可以帮我吗');
study('toilet where','Where is the toilet','Where is the restroom','Where is the bathroom','厕所在哪里','洗手间在哪里','卫生间在哪儿');
study('i deaf','I am deaf',"I'm deaf",'我是聋人');
study('i hungry','I am hungry',"I'm hungry",'我饿了');
study('i happy','I am happy',"I'm happy",'我很高兴','我很开心');
study('time what','What time is it','现在几点了','几点了');
study('i sad','I am sad',"I'm sad",'我很难过');
study('i tired','I am tired',"I'm tired",'我累了');
study('i thirsty','I am thirsty',"I'm thirsty",'我渴了');
study('i ill','I am sick',"I'm sick",'我生病了');
study('i not hungry','I am not hungry',"I'm not hungry",'我不饿');
study('i not thirsty','I am not thirsty',"I'm not thirsty",'我不渴');
study('i need help','I need help','我需要帮助');
study('you need help','Do you need help','你需要帮助吗');
study('please help-me','Please help me','请帮帮我','请帮助我');
study('i need interpreter','I need an interpreter','我需要翻译员');
study('i need doctor','I need a doctor','我需要医生');
study('i teacher','I am a teacher',"I'm a teacher",'我是老师');
study('i student','I am a student',"I'm a student",'我是学生');
study('please wait','Please wait','请等一下');
study('you understand','Do you understand','你明白吗');
study('thank-you goodbye','Thank you goodbye','谢谢再见');
for(const [slug,zh] of [['breakfast','早饭'],['lunch','午饭'],['dinner','晚饭']]){
  study('we can '+slug+' together','Can we have '+slug+' together','我们可以一起吃'+zh+'吗');
}
for(const [slug,zh] of [['train-station','火车站'],['school','学校'],['hospital','医院'],['airport','机场'],
  ['hotel','酒店'],['restaurant','餐厅'],['church','教堂'],['bank','银行'],['bus','公交车'],['train','火车'],['book','书'],['taxi','出租车']]){
  if(bySlug.has(slug))study(slug+' where','Where is the '+slug.replace('-',' '),zh+'在哪里',zh+'在哪');
}
for(const [slug,zh] of [['water','水'],['coffee','咖啡'],['tea','茶'],['milk','牛奶'],['juice','果汁']]){
  study(slug+' please',slug+' please','请给我'+zh);
  study('i want '+slug,'I want '+slug,'I would like '+slug,'我想喝'+zh,'我要'+zh);
  study('you want '+slug,'Do you want '+slug,'Would you like '+slug,'你想喝'+zh+'吗','你要'+zh+'吗');
  study('i need '+slug,'I need '+slug,'我需要'+zh);
  study('i like '+slug,'I like '+slug,'我喜欢'+zh);
  study('you like '+slug,'Do you like '+slug,'你喜欢'+zh+'吗');
  for(const [verb,cn] of [['want','想喝'],['like','喜欢'],['need','需要']]){
    study('i not '+verb+' '+slug,'I do not '+verb+' '+slug,'I don’t '+verb+' '+slug,'我不'+cn+zh);
  }
  study('more '+slug+' please','More '+slug+' please','请再给我一些'+zh);
}
function part(text:string):Part {
  const words=tokens(text), normalized=words.join(' ');
  const spelled=/^(?:spell|fingerspell|拼写)\s*([a-z]{1,24})$/i.exec(text);
  if(spelled)return {text,entry:bslSpell(spelled[1])};
  const exact=lookup.get(normalized);
  if(exact)return {text,entry:exact};
  const practice=sets.get(normalized);
  if(practice)return {text,entry:practice};
  const ids:number[]=[], missing:string[]=[];
  for(let i=0;i<words.length;){
    let hit:Sign|undefined;
    for(let n=Math.min(maxWords,words.length-i);n>0;n--){
      hit=lookup.get(words.slice(i,i+n).join(' '));
      if(hit){ids.push(hit.ids[0]);i+=n;break}
    }
    if(!hit)missing.push(words[i++]);
  }
  // Avoid presenting a positive fragment when the user negated it.
  if(missing.some(w=>/^(?:不|未|没|別|别|无|勿|never|cannot|without|\w+nt)$/.test(w)))return {text,entry:null,missing};
  if(!ids.length)return {text,entry:null,missing};
  const gap=missing.join(' · ');
  return {text,missing,entry:{title:text,ids,cat:bslWord(ids[0]).cat,aliases:[],gap,usage:'Individual dictionary signs for vocabulary practice. A fluent signer may express this differently.'}};
}
export function bslPassage(input:string):Part[]{
  return input.split(/[.!?。！？;；\n]+/u).flatMap(line=>{
    const words=line.match(/\S+/gu)??[];
    if(!words.length)return [];
    if(line.length<=240)return [part(line.trim())];
    // Bound the size of a single queue even with unpunctuated dictation.
    const chunks:string[]=[];
    let chunk='';
    for(const word of words){
      if(chunk.length+word.length>240&&chunk){chunks.push(chunk);chunk=''}
      const pieces=word.match(/.{1,240}/gu)!;
      chunks.push(...pieces.slice(0,-1));
      chunk=(chunk+' '+pieces.at(-1)).trim();
    }
    return [...chunks,chunk].map(part);
  });
}
export function bslKey(e:Entry){
  if(e.spell)return 'bsl-spell:'+e.title;
  return e===bslWord(e.ids[0])?'bsl:'+bslWord(e.ids[0]).slug:'bsl-text:'+e.title;
}
export function bslSaved(value:string){
  if(value.startsWith('bsl-spell:'))return bslSpell(value.slice(10));
  if(value.startsWith('bsl-text:'))return bslPassage(value.slice(9))[0]?.entry;
  if(value.startsWith('bsl:'))return bySlug.get(value.slice(4));
}
export function bslSearch(items:Entry[],cat:number,query:string){
  const q=key(query);
  return items.filter(e=>(cat===-1||cat===e.cat)&&[e.title,e.zh??'',...e.aliases,categories[e.cat]].some(s=>key(s).includes(q)))
    .sort((a,b)=>Number(lookup.get(q)===b)-Number(lookup.get(q)===a));
}
