import {lessonRows,isInstitutional,type Institutional} from './lessons';
import lsfRows from './lsf-data.json';
import auslanRows from './auslan-data.json';
import { simplify } from './bilingual';
import { categories, type Entry } from './catalog';
import type { Part } from './passage';

export type LocalTarget=Institutional|'lsf'|'auslan';
type Word=Entry & {fr:string;zh:string};
export const phraseKey=(s:string)=>simplify(s).replace(/[’']/gu,' ').replace(/[.,?!;。！？，、；…-]+/gu,' ').replace(/\s+/gu,' ').trim();
export const sentences=(input:string)=>input.split(/[\r\n;；]+|(?<=[。！？])\s*|(?<=[.!?])\s+/u).map(s=>s.trim()).filter(Boolean);
const files=new Map([...lsfRows,...auslanRows].map(r=>[r.id,r]));
const auslanFiles=new Map(auslanRows.map(r=>[r.id,r]));
export function localMedia(id:number){
  const row=files.get(id);
  if(!row)return;
  const au=auslanFiles.get(id);
  const fps=row.fps;
  return {
    file:(au?'auslan/':'lsf/')+id+'.mp4',fps,count:row.count,seconds:row.count/fps,
    label:au?row.en:row.fr,language:au?'Auslan' as const:'LSF' as const,
    credit:au?'Auslan Signbank':'Laura Jauvert · Wikimedia Commons',
    source:au?.url??'https://commons.wikimedia.org/wiki/Special:Redirect/page/'+id
  };
}

function dictionary(language:LocalTarget) {
  const rows=isInstitutional(language)?lessonRows(language):language==='lsf'?lsfRows:auslanRows;
  const vocabulary:Word[]=rows.map(r=>({
    title:r.en,fr:r.fr,zh:r.zh,cat:r.cat,ids:[r.id],aliases:[r.zh,...r.aliases],
    usage:isInstitutional(language)?language.toUpperCase()+' · Dictionary entry':language==='lsf'?r.fr+' · LSF recording':'Auslan Signbank recording'
  }));
  const catalog=[...vocabulary];
  const byText=new Map<string,Word>();
  function index(e:Word){
    for(const s of [e.title,...e.aliases])byText.set(phraseKey(s),e);
  }
  vocabulary.forEach(index);

  // Each list references separate, unmodified sign movements. Only offer
  // practice when the selected language has every recording in the list.
  function practice(title:string,fr:string,zh:string,labels:string[],...aliases:string[]){
    if(isInstitutional(language))return;
    const signs=labels.map(name=>byText.get(phraseKey(name)));
    if(signs.some(s=>!s))return;
    const ids=signs.flatMap(s=>s!.ids);
    const e={title,fr,zh,ids,cat:signs[0]!.cat,aliases:[zh,...aliases],
      usage:ids.map(id=>localMedia(id)!.label).join(' → ')};
    catalog.push(e);
    index(e);
  }
  if(language==='auslan'){
    practice('How are you?','Comment ça va ?','你好吗',['How','You'],'How are you doing');
    practice('I love you','Je t’aime','我爱你',['Me','Love','You']);
    practice('I am hungry','J’ai faim','我饿了',['Me','Hungry'],"I'm hungry");
    practice('I need water','J’ai besoin d’eau','我需要水',['Me','Need','Water']);
    practice('I need a doctor','J’ai besoin d’un médecin','我需要医生',['Me','Need','Doctor']);
    practice('I am learning Auslan','J’apprends la langue des signes australienne','我在学澳大利亚手语',['Me','Learn','Auslan'],"I'm learning Auslan");
    practice('Where is the toilet?','Où sont les toilettes ?','厕所在哪里',['Where','Toilet'],'Where is the restroom','洗手间在哪里');
    practice('One, two, three','Un, deux, trois','一、二、三',['One','Two','Three'],'1 2 3');
    practice('I need help','J’ai besoin d’aide','我需要帮助',['Me','Need','Help']);
    practice('Please help me','Aidez-moi s’il vous plaît','请帮帮我',['Please','Help','Me'],'Help me please','请帮助我');
    practice('Can you repeat that?','Pouvez-vous répéter ?','你能重复一遍吗',['You','Repeat'],'Could you repeat that','能再说一遍吗');
    practice('Please wait','Attendez s’il vous plaît','请等一下',['Please','Wait']);
    practice('I am thirsty','J’ai soif','我渴了',['Me','Thirsty'],"I'm thirsty");
    practice('I am sick','Je suis malade','我生病了',['Me','Sick'],"I'm sick");
    practice('I am scared','J’ai peur','我害怕',['Me','Scared'],"I'm scared");
    practice('I am excited','Je suis enthousiaste','我很兴奋',['Me','Excited'],"I'm excited");
    practice('I am a teacher','Je suis professeur','我是老师',['Me','Teacher'],"I'm a teacher");
    practice('I need an interpreter','J’ai besoin d’un interprète','我需要翻译员',['Me','Need','Interpreter']);
    practice('See you tomorrow','À demain','明天见',['See','You','Tomorrow']);
    practice('See you later','À plus tard','回头见',['See','You','Later']);
    practice('Can we eat together?','Peut-on manger ensemble ?','我们可以一起吃饭吗',['We','Food','Together'],'Can we have food together','我们能一起吃饭吗');
    practice('What’s on your mind today?','À quoi penses-tu aujourd’hui ?','你今天在想什么',['Today','You','Think','What'],"What's in your mind today",'What are you thinking about today');
    for(const [name,fr,zh] of [['lunch','déjeuner','午饭'],['dinner','dîner','晚饭'],['breakfast','petit-déjeuner','早饭']]){
      practice('Can we have '+name+' together?','Peut-on prendre le '+fr+' ensemble ?','我们可以一起吃'+zh+'吗',['We',name,'Together']);
    }
    for(const [name,fr,zh] of [['water','de l’eau','水'],['coffee','du café','咖啡'],['tea','du thé','茶'],['milk','du lait','牛奶']]){
      practice('I want '+name,'Je veux '+fr,'我想喝'+zh,['Me','Want',name],'I would like '+name,'我要'+zh);
      practice('Do you want '+name+'?','Veux-tu '+fr+' ?','你想喝'+zh+'吗',['You','Want',name],'Would you like '+name,'你要'+zh+'吗');
      practice('More '+name+', please','Encore '+fr+', s’il vous plaît','请再给我一些'+zh,['More',name,'Please']);
      if(name!=='water')practice('I need '+name,'J’ai besoin '+fr.replace(/^du /,'de '),'我需要'+zh,['Me','Need',name]);
    }
    for(const [name,fr,zh] of [['coffee','le café','咖啡'],['tea','le thé','茶'],['milk','le lait','牛奶'],['chocolate','le chocolat','巧克力'],['pizza','la pizza','披萨']]){
      practice('I like '+name,'J’aime '+fr,'我喜欢'+zh,['Me','Like',name]);
      practice('Do you like '+name+'?','Aimes-tu '+fr+' ?','你喜欢'+zh+'吗',['You','Like',name]);
    }
  }
  practice('Hello everyone','Bonjour tout le monde','大家好',['Hello','Everyone']);
  practice('I am sad','Je suis triste','我很难过',['Me','Sad'],"I'm sad");
  practice('I am a student','Je suis élève','我是学生',['Me','Student'],"I'm a student");
  practice('Where is the train station?','Où est la gare ?','火车站在哪里',['Where','Train station']);
  practice('Where is the restaurant?','Où est le restaurant ?','餐厅在哪里',['Where','Restaurant']);
  practice('I understand','Je comprends','我明白了',['Me','Understand'],'我懂了');
  practice('Do you understand?','Comprenez-vous ?','你明白吗',['You','Understand'],'你听懂了吗');
  for(const [name,fr,zh] of [['school','l’école','学校'],['hospital','l’hôpital','医院'],['airport','l’aéroport','机场'],
    ['hotel','l’hôtel','酒店'],['bus','le bus','公交车'],['train','le train','火车'],['book','le livre','书'],
    ['bank','la banque','银行'],['church','l’église','教堂'],['taxi','le taxi','出租车']]){
    practice('Where is the '+name+'?','Où est '+fr+' ?',zh+'在哪里',['Where',name],'Where’s the '+name,zh+'在哪');
  }
  for(const [name,fr,zh] of [['milk','Du lait','牛奶'],['bread','Du pain','面包'],['chocolate','Du chocolat','巧克力'],
    ['rice','Du riz','米饭'],['cheese','Du fromage','奶酪'],['cake','Du gâteau','蛋糕'],['juice','Du jus','果汁'],
    ['pizza','De la pizza','披萨'],['sandwich','Un sandwich','三明治']]){
    practice(name[0].toUpperCase()+name.slice(1)+', please',fr+', s’il vous plaît','请给我'+zh,[name,'Please']);
  }
  practice('Hello, how are you?','Bonjour, comment ça va ?','你好，你好吗',['Hello','How are you'],'Hi how are you');
  practice('Thank you, goodbye!','Merci, au revoir !','谢谢，再见',['Thank you','Goodbye'],'Thanks bye');
  practice('Water, please','De l’eau, s’il vous plaît','请给我水',['Water','Please']);
  practice('Coffee, please','Un café, s’il vous plaît','请给我咖啡',['Coffee','Please']);
  practice('Tea, please','Un thé, s’il vous plaît','请给我茶',['Tea','Please']);
  practice('I am tired','Je suis fatigué','我累了',['Me','Tired'],"I'm tired");
  practice('I am happy','Je suis content','我很高兴',['Me','Happy'],"I'm happy",'我很开心');
  practice('I am deaf','Je suis sourd','我是聋人',['Me','Deaf'],"I'm deaf");

  const key=(e:Entry)=>language+':'+e.ids.join('-');
  const saved=new Map(catalog.map(e=>[key(e),e]));
  function search(list:Entry[],cat:number,q:string){
    const term=phraseKey(q);
    return list.filter(e=>(cat===-1||cat===e.cat)&&[e.title,...e.aliases,saved.get(key(e))?.fr??'',categories[e.cat]].some(s=>phraseKey(s).includes(term)));
  }
  function passage(input:string):Part[]{
    return sentences(input).flatMap(text=>{
      const entry=byText.get(phraseKey(text));
      if(entry)return [{text,entry}];
      const parts=text.split(/[,，、]/).map(s=>({text:s.trim(),entry:byText.get(phraseKey(s))??null}));
      return parts.length>1 && parts.every(p=>p.entry) ? parts : [{text,entry:null}];
    });
  }
  const examples=isInstitutional(language)?vocabulary.slice(0,5):['Hello','Thank you','How are you?','Coffee, please','I am happy','Goodbye'].map(s=>byText.get(phraseKey(s))!).filter(Boolean);
  return {catalog,vocabulary,examples,key,saved,search,passage};
}
export const localSigns={dgs:dictionary('dgs'),ksl:dictionary('ksl'),lsf:dictionary('lsf'),auslan:dictionary('auslan')};
