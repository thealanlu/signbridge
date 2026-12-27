import lsfRows from './lsf-data.json';
import auslanRows from './auslan-data.json';
import { simplify } from './bilingual';
import { categories, type Entry } from './catalog';
import type { Part } from './passage';

export type LocalTarget='lsf'|'auslan';
type Word=Entry & {fr:string;zh:string};
export const phraseKey=(s:string)=>simplify(s).replace(/[’']/gu,' ').replace(/[.,?!;。！？，、；…-]+/gu,' ').replace(/\s+/gu,' ').trim();
export const sentences=(input:string)=>input.split(/[\r\n;；]+|(?<=[。！？])\s*|(?<=[.!?])\s+/u).map(s=>s.trim()).filter(Boolean);
const files=new Map([...lsfRows,...auslanRows].map(r=>[r.id,r]));
const auslanFiles=new Map(auslanRows.map(r=>[r.id,r]));
export function localMedia(id:number){
  const row=files.get(id);
  if(!row)return;
  const au=auslanFiles.get(id);
  const fps=au?.fps??25;
  return {
    file:(au?'auslan/':'lsf/')+id+'.mp4',fps,count:row.count,seconds:row.count/fps,
    label:au?row.en:row.fr,language:au?'Auslan' as const:'LSF' as const,
    credit:au?'Auslan Signbank':'Laura Jauvert · Wikimedia Commons',
    source:au?.url??'https://commons.wikimedia.org/wiki/Special:Redirect/page/'+id
  };
}

function dictionary(language:LocalTarget) {
  const rows=language==='lsf'?lsfRows:auslanRows;
  const vocabulary:Word[]=rows.map(r=>({
    title:r.en,fr:r.fr,zh:r.zh,cat:r.cat,ids:[r.id],aliases:[r.zh,...r.aliases],
    usage:language==='lsf'?r.fr+' · LSF recording':'Auslan Signbank recording'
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
  }else{
    practice('Hello everyone','Bonjour tout le monde','大家好',['Hello','Everyone']);
    practice('I am sad','Je suis triste','我很难过',['Me','Sad'],"I'm sad");
    practice('I am a student','Je suis élève','我是学生',['Me','Student'],"I'm a student");
    practice('Where is the train station?','Où est la gare ?','火车站在哪里',['Where','Train station']);
    practice('Where is the restaurant?','Où est le restaurant ?','餐厅在哪里',['Where','Restaurant']);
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
    return list.filter(e=>(cat===-1||cat===e.cat)&&[e.title,...e.aliases,saved.get(key(e))!.fr,categories[e.cat]].some(s=>phraseKey(s).includes(term)));
  }
  function passage(input:string):Part[]{
    return sentences(input).flatMap(text=>{
      const entry=byText.get(phraseKey(text));
      if(entry)return [{text,entry}];
      const parts=text.split(/[,，、]/).map(s=>({text:s.trim(),entry:byText.get(phraseKey(s))??null}));
      return parts.length>1 && parts.every(p=>p.entry) ? parts : [{text,entry:null}];
    });
  }
  const examples=['Hello','Thank you','How are you?','Coffee, please','I am happy','Goodbye'].map(s=>byText.get(phraseKey(s))!).filter(Boolean);
  return {catalog,vocabulary,examples,key,saved,search,passage};
}
export const localSigns={lsf:dictionary('lsf'),auslan:dictionary('auslan')};
