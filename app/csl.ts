import rows from './csl-data.json';
import {match,type Entry} from './catalog';
import {chineseForms,simplify} from './bilingual';
import type {Part} from './passage';

export const cslSource='https://doi.org/10.6084/m9.figshare.27261843.v3';
export const cslBase=100000;
export const cslCategories=['Greetings & Introductions','Family & Relationships','Food & Dining','Travel & Transportation','Shopping','School & Education','Healthcare & Hospitals','Emergencies','Feelings & Emotions','Church & Faith','Numbers, Dates & Time','Everyday Conversations','More vocabulary'];
const topics=[
  [1325,4046,3903,5311,5816,2092,1925,1928,5584,3303,4561,5599,1224,1406,6056,1902,2009],
  [5008,396,2832,5726,4002,2598,4979,2748,3784,3672,1830,488,6571,2441],
  [2533,5353,1879,5278,3504,3954,3388,514,2908,2985,2196,21,4249,5807,165,557,4314,110,2828,4346],
  [1870,575,4066,5894,5314,4863,2075,1673,3855,6593,4276,832,3703,6149,770],
  [3993,3505,5421,4303,1823,4897,3553,5051,4169],
  [3545,4462,3701,1597,526,1251,3063,2065,5466,1104,919,1400,3001],
  [1284,2102,5166,2229,2386,3153,1404],
  [5094,6658,6354,2310,1188,3188,4407],
  [5716,2455,3329,5468,946,2563,3330,2462],
  [3687,6088,1569,2003,5003,23,266],
  [1770,4542,4466,6618,3429,3349,3441,5687,3645,1603,352],
  [109,5637,3492,4525,1906,6654,927,198,317,2498,4910,2505,3735,5610,1256,5800,2415,4187,2130,2535,4691,369,1745,4489,1863,3709,3690]
];
const order=topics.flat();
const everyday:Record<number,string>={
  1325:'Thank you|Thanks|Thank|Thanks a lot|Thank you very much|谢谢|多谢|謝謝|谢谢你',
  4046:'Goodbye|Bye|See you|Bye bye|Good bye|See you later|再見',
  5311:"Sorry|I’m sorry|I am sorry|对不起|對不起",5816:'Welcome|欢迎|歡迎',
  6056:"It’s okay|It is okay|That’s okay|没事",2009:"It doesn’t matter|没关系",3423:"It doesn’t matter|没关系",
  396:'Father|Dad|Daddy|爸爸',2832:'Mother|Mom|Mommy|Mum|妈妈|媽媽',
  3545:'Sign language|手語',5584:'Name|名字',1879:'Water|水',5278:'Water|水',
  4462:'Study|Learn|Learning|Studying|学|學習',3701:'Study|Learn|Learning|Studying|学|學習',
  1256:'Look for|Searching for|Seek',5651:'School assignment|Homework|Schoolwork|功课',
  5060:'Have a meeting|Hold a meeting',4710:'Vegetarian dish|Vegetarian dishes',
  2039:'At a location|Located at',6513:'Key|Keys',3360:'Railway platform|Train platform',
  514:'Apple|Apples',2908:'Dumpling|Dumplings',2196:'Rice|大米',1404:'Common cold',5314:'Bus|公交',
  6149:'Toilet|Restroom|Bathroom|Washroom|洗手间|卫生间',4276:'China|中国|中國',
  832:'United States|USA|America|The United States',5610:'Need|需要',927:'Not|No',198:'Yes|是',
  5008:'Friend|Friends',5003:'Bible|The Bible',266:'Christmas|Christmas Day',3504:'Drink|Drinking',
  2462:'Like|Likes',3672:'Love|Loves',4489:'Thought|Thoughts',3903:'Please|請',1928:'I|Me',
  5094:'Help|Helping|帮|幫助',1597:'Teacher|老师|老師',2102:'Doctor|Physician',1745:'Think|Believe',
  3954:'Food',65:'Consider|Considering',2455:'Tired',
  1925:'You',488:'We|Us',317:'Want|Wants|Would like|想要',3687:'Church|Church building',2498:'Can',
  1224:'Morning|早上',1603:'Morning|早上',2092:'Good',3441:'Birthday',5687:'Birthday'
};
const clean=(s:string)=>simplify(s).replace(/[’']/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const lookup=new Map<string,Entry[]>();
function index(e:Entry){
  for(const key of new Set([e.title,...e.aliases].map(clean).filter(Boolean))){
    const items=lookup.get(key) || [];
    items.push(e);
    lookup.set(key,items);
  }
  return e;
}
export function cslCode(id:number){return String(id-cslBase).padStart(4,'0')}
export function cslMedia(id:number){
  const row=rows[id-cslBase];
  if(!row)return;
  const count=Number(row[2]);
  return {file:cslCode(id)+'.mp4',fps:5,count,seconds:count/5};
}
const words:Entry[] = rows.map(([chinese,english],i)=>{
  const zh=String(chinese).replace(/[12]-\d+$/,'');
  const en=String(english).replace(/ \(sign \d-\d\)$/i,'').replace(/\s*\([^)]*$/,'').trim();
  // This source row contains only the beginning of the English gloss.
  const [title,...aliases]=(everyday[i]||en||(zh==='决口'?'Breach in a dike':zh)).split('|');
  const cat=topics.findIndex(ids=>ids.includes(i));
  return {ids:[i+cslBase],title,zh,aliases:[zh,...aliases],usage:'CSL dictionary recording',cat:cat<0?12:cat};
});
export const cslWord=(id:number)=>words[id-cslBase];
export const cslGloss=(id:number)=>cslWord(id).zh!;
export const cslVocabulary=order.map(i=>words[i]);
const allWords=[...cslVocabulary,...words.filter(e=>e.cat===12)];
allWords.forEach(index);
const practices:Entry[]=[];
function phrase(cat:number,en:string,chinese:string,...codes:number[]){
  const [title,...aliases]=en.split('|'),[zh,...other]=chinese.split('|');
  const e={title,zh,cat,aliases:[zh,...aliases,...other],ids:codes.map(x=>cslBase+x),usage:codes.length+' signs for practice'};
  practices.push(index(e));
}
phrase(0,'Hello|Hi|Hey','你好|您好',1925,2092);
phrase(0,'Good morning','早上好|早安',1224,2092);
phrase(0,'Good evening','晚上好',1406,2092);
phrase(0,'Hello everyone','大家好',5599,2092);
phrase(0,'Nice to meet you|Glad to meet you','很高兴认识你|认识你很高兴',4561,1925,5716);
phrase(0,'What is your name?|What’s your name?','你叫什么名字|你的名字是什么',1925,5584,109);
phrase(1,'I love you','我爱你|我愛你',1928,3672,1925);
phrase(1,'I miss you','我想念你',1928,3330,1925);
phrase(2,'I like coffee','我喜欢咖啡',1928,2462,5353);
phrase(2,'I want water|I would like water','我要水|我想喝水',1928,317,1879);
phrase(2,'I’m hungry|I am hungry','我饿了|我很饿',1928,4249);
phrase(2,'I am thirsty|I’m thirsty','我渴了',1928,5807);
phrase(3,'Go to Beijing','去北京',3703,6593);
phrase(4,'Buy a gift','买礼物',3993,4169);
phrase(5,'Chinese Sign Language|CSL','中国手语|中國手語',4276,3545);
phrase(5,'I am learning Chinese Sign Language|I’m learning CSL|I am learning CSL','我在学中国手语|我正在学习中国手语',1928,4462,4276,3545);
phrase(5,'I am a student|I’m a student','我是学生',1928,526);
phrase(6,'I need a doctor','我需要医生',1928,5610,2102);
phrase(7,'Please help me|Help me please','请帮助我|请帮帮我',3903,5094,1928);
phrase(8,'I’m happy|I am happy','我很高兴',1928,5716);
phrase(9,'Go to church','去教堂',3703,3687);
phrase(10,'Happy birthday','生日快乐',3441,5716);
phrase(11,'I understand','我明白了|我理解',1928,1906);
phrase(11,"I don't understand|I do not understand",'我不理解|我不明白|我不懂',1928,927,1906);
phrase(0,'How are you?|How are you doing?','你好吗|你怎么样',1925,4525);
phrase(0,'See you tomorrow','明天见',4542,3303);
phrase(11,'What’s on your mind today?|What’s in your mind today?|What is on your mind today?|What is in your mind today?|What are you thinking about today?','今天你在想什么|你今天在想什么|你今天在考虑什么',1770,1925,6589,109);
phrase(11,'What are you thinking about?|What’s on your mind?','你在想什么|你在考虑什么',1925,6589,109);
phrase(2,'I want coffee|I would like coffee|I’d like coffee','我要咖啡|我想喝咖啡',1928,317,5353);
phrase(2,'I like tea','我喜欢茶',1928,2462,2533);
phrase(5,'I am a teacher|I’m a teacher','我是老师',1928,1597);
phrase(2,'Do you like coffee?','你喜欢咖啡吗|你喜歡咖啡嗎',1925,2462,5353);
phrase(2,'Do you like tea?','你喜欢茶吗|你喜歡茶嗎',1925,2462,2533);
phrase(2,'Would you like water?|Do you want water?','你要水吗|你想喝水吗',1925,317,1879);
phrase(2,'Can we have food together?|Can we eat together?|Can we have a meal together?','我们可以一起吃饭吗|我们可以一起用餐吗',488,2498,3388);
practices[practices.length-1].gap='together';
// Whole intents take priority over literal fragments such as 叫 (shout)
 // in a name introduction or 想 (think/want) in a drink request.
phrase(5,'American Sign Language|ASL','美国手语',832,3545);
phrase(5,'I am learning ASL.|I am learning American Sign Language','我在学美国手语',1928,4462,832,3545);
phrase(0,'Hello, how are you?','你好，你好吗？',1925,2092,1925,4525);
phrase(0,'Thank you, goodbye!','谢谢，再见！',1325,4046);
phrase(7,'I need help.','我需要帮助。',1928,5610,5094);
phrase(7,'Do you need help?','你需要帮助吗？',1925,5610,5094);
phrase(11,'Do you understand?','你明白吗？',1925,1906);
phrase(11,'Please wait.','请等一下。',3903,3735);
phrase(2,'I am not hungry.','我不饿。',1928,927,4249);
phrase(2,'I am not thirsty.','我不渴。',1928,927,5807);
phrase(8,'I am tired.','我累了。',1928,2455);
for(const [drink,zh,id] of [['water','水',1879],['tea','茶',2533],['coffee','咖啡',5353]] as const){
  phrase(2,'I need '+drink,'我需要'+zh,1928,5610,id);
  phrase(2,'Do you need '+drink+'?','你需要'+zh+'吗',1925,5610,id);
  phrase(2,'I do not want '+drink+'|I don’t want '+drink,'我不想喝'+zh+'|我不要'+zh,1928,927,317,id);
  phrase(2,'I do not need '+drink+'|I don’t need '+drink,'我不需要'+zh,1928,927,5610,id);
  phrase(2,'I do not like '+drink+'|I don’t like '+drink,'我不喜欢'+zh,1928,1201,id);
  phrase(2,drink+', please','请给我'+zh,3903,id);
}
phrase(2,'I want tea|I would like tea','我想喝茶|我要茶',1928,317,2533);
phrase(2,'Do you want tea?|Would you like tea?','你想喝茶吗',1925,317,2533);
phrase(2,'Do you want coffee?|Would you like coffee?','你想喝咖啡吗',1925,317,5353);
phrase(1,'My family','我的家',1928,5726);
phrase(1,'My friend','我的朋友',1928,5008);
phrase(6,'I am a nurse|I’m a nurse','我是护士',1928,5166);
phrase(6,'I am a doctor|I’m a doctor','我是医生',1928,2102);
phrase(5,'I like reading','我喜欢读书',1928,2462,5142);
phrase(3,'I need a taxi','我需要出租车',1928,5610,1383);
phrase(3,'I need a ticket','我需要票',1928,5610,4959);
phrase(3,'Buy a ticket','买票',3993,4959);
phrase(5,'I need a pen','我需要笔',1928,5610,5373);
phrase(5,'I need a book','我需要书',1928,5610,2065);
phrase(11,'I know','我知道',1928,6654);
phrase(11,'I do not know|I don’t know','我不知道',1928,927,6654);
phrase(11,'Do you know?','你知道吗',1925,6654);
for(const [name,zh,id] of [['milk','牛奶',968],['chocolate','巧克力',6094],['fruit','水果',165]] as const){
  phrase(2,name+', please','请给我'+zh,3903,id);
  phrase(2,'I want '+name+'|I would like '+name,'我要'+zh+'|我想要'+zh,1928,317,id);
  phrase(2,'Do you want '+name+'?|Would you like '+name+'?','你要'+zh+'吗',1925,317,id);
  phrase(2,'I do not want '+name+'|I don’t want '+name,'我不要'+zh,1928,927,317,id);
  phrase(2,'I like '+name,'我喜欢'+zh,1928,2462,id);
  phrase(2,'Do you like '+name+'?','你喜欢'+zh+'吗',1925,2462,id);
  phrase(2,'I do not like '+name+'|I don’t like '+name,'我不喜欢'+zh,1928,1201,id);
}
export const cslCatalog=[...practices,...allWords];
export const cslExamples= [practices[0],words[1325],practices[1],practices[6],practices[15],words[4046]];
// Prefer a curated sense for common words. Otherwise ask the learner to choose.
export function cslChoices(s:string){return lookup.get(clean(s)) || []}
// Resolve equivalent wording against CSL entries only. Never copy sign IDs,
// ordering or alphabet spellings across sign languages.
function contextualChoices(s:string){
  const direct=cslChoices(s);
  if(direct.length)return direct;
  const intent=match(s);
  if(!intent||intent.spell)return [];
  for(const wording of [...chineseForms(intent.title),intent.title]){
    const equivalents=cslChoices(wording).filter(e=>e.cat!==12);
    if(equivalents.length)return equivalents;
  }
  return [];
}
function pick(options:Entry[]){
  if(options.length===1)return options[0];
  return options.find(e=>e.cat<12 && (e.ids.length>1 || everyday[e.ids[0]-cslBase]));
}
export function cslKey(e:Entry){return 'csl:'+e.ids.map(cslCode).join('-')}
const byKey=new Map(cslCatalog.map(e=>[cslKey(e),e]));
export const cslSaved=(key:string)=>byKey.get(key);
export function cslSearch(list:Entry[],cat:number,query:string){
  const q=clean(query);
  const exact=new Set(contextualChoices(query));
  const hits=list.filter(e=>(cat<0||cat===e.cat)&&(!q||exact.has(e)||[e.title,...e.aliases,cslCategories[e.cat]].some(x=>clean(x).includes(q))));
  return q ? hits.sort((a,b)=>Number(exact.has(b))-Number(exact.has(a))) : hits;
}

function segments(s:string):Part[]{
  const text=s.trim();
  if(!text)return [];
  if(/^(?:我叫|我的名字是|my name is\b)/i.test(simplify(text)))return [{text,entry:null}];
  const choices=contextualChoices(text);
  if(choices.length){
    const entry=pick(choices)??null;
    const missing=entry?.gap?[entry.gap]:undefined;
    return [{text,entry,choices,missing}];
  }
  const tokens=clean(text).replace(/\b(?:dont|doesnt|didnt|isnt|arent|wont|wouldnt|shouldnt)\b/g,'not')
    .replace(/\b(?:cant|cannot|couldnt)\b/g,'can not').replace(/\bim\b/g,'i am')
    .match(/[\p{Script=Han}]|(?:(?!\p{Script=Han})[\p{L}\p{N}])+/gu) || [];
  const results:Part[]=[];
  let ids:number[]=[], missing:string[]=[], start=0;
  function flush(stop:number){
    const partText=start===0&&stop===tokens.length?text:tokens.slice(start,stop).join(' ').replace(/(?<=\p{Script=Han}) (?=\p{Script=Han})/gu,'');
    const entry=ids.length?{title:partText,ids,gap:missing.join(' · '),cat:11,aliases:[],zh:ids.map(cslGloss).join(' · '),usage:'Individual vocabulary in input order.'}:null;
    results.push({text:partText,entry,missing});
    ids=[];missing=[];start=stop;
  }
  for(let i=0;i<tokens.length;){
    let end=Math.min(tokens.length,i+7), e:Entry|undefined;
    for(;end>i;end--){
      const slice=tokens.slice(i,end);
      e=pick(cslChoices(slice.join(/\p{Script=Han}/u.test(slice[0])?'':' ')));
      if(e)break;
    }
    if(e){ids.push(...e.ids);if(e.gap)missing.push(e.gap);i=end}
    else {missing.push(tokens[i]);i++}
    if(ids.length>=30||missing.length>=35)flush(i);
  }
  if(start<tokens.length||!results.length)flush(tokens.length);
  return results;
}
export function cslPassage(input:string):Part[]{
  return input.split(/[\r\n;；]+|(?<=[。！？])\s*|(?<=[.!?])\s+/u).flatMap(segments);
}
