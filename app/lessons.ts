import data from './institutions.json';
import {nativeLabel} from './native';
export const east=['hksl','jsl','ksl','dgs'] as const;
export type East=typeof east[number];
export function isEast(code:string):code is East{return east.some(x=>x===code)}
type Lesson={id:number;lang:East;en:string;zh:string;fr:string;aliases:string[];cat:number;video:string;credit:string;source:string;guide:boolean;native:string};
export const lessons=new Map<number,Lesson>();
const tokyo='https://www.sportspromotion.metro.tokyo.lg.jp/kokusai/deaflympics2025/tokyoforward2025-legacy/contents';
const hamburg='https://www.sign-lang.uni-hamburg.de/korpusdict/';
const institute='https://sldict.korean.go.kr';
const alternate:Record<string,string[]>={
 'Hello':['Hi','Hey','G’day','Salut','您好'],'Thank you':['Thanks','Thank you very much','Merci beaucoup','谢谢你','多謝'],
 'Goodbye':['Bye','See you','再見'],'Sorry':['I am sorry','Pardon','Désolée'],'School':['学校','學校']
};
const groups=[
 ['Hello','Goodbye','Thank you','Good morning','Good night','Sorry','Name','Congratulations'],
 ['Friend','Family','Mother','Father','Love'],['Coffee','Tea','Water','Food','Bread','Milk','Apple','Rice','Restaurant'],
 ['Car','Train','Airport','Germany','China','Hong Kong','Japan','America','Korea'],[],['Student','School','Book','Sign language'],
 ['Hospital','Doctor','Are you okay?'],['Help'],['Happy','Sad','Lonely'],[],['Today','Tomorrow','Yesterday']
];
export const platforms={
 hksl:['CUHK HKSL Browser','https://cslds.org/hkslbrowser/tc/database/'],
 jsl:['New Signs','https://www.newsigns.jp/search.php'],
 ksl:['Korean Sign Language Dictionary','https://sldict.korean.go.kr/'],
 dgs:['DW-DGS','https://www.sign-lang.uni-hamburg.de/korpusdict/overview/index-de.html']
} as const;
for(const [id,lang,en,zh,fr,ref,file] of data as [number,East,string,string,string,string,string][]){
 const guide=ref==='guide';
 const native=nativeLabel(en,({hksl:'yue',jsl:'ja',ksl:'ko',dgs:'de'} as const)[lang])!;
 const credit={hksl:'CUHK · Hong Kong Sign Language Browser',jsl:guide?'Tokyo Metropolitan Government · Tokyo Forward':'Sign Language Research Institute · New Signs',ksl:'National Institute of Korean Language · KSL Dictionary',dgs:'Universität Hamburg · DW-DGS'}[lang];
 const source={
  hksl:'https://cslds.org/hkslbrowser/tc/gloss/'+ref,
  jsl:guide?tokyo+'#:~:text='+encodeURIComponent(native):'https://www.newsigns.jp/disp3.php?fn='+ref,
  ksl:institute+'/front/sign/signContentsView.do?origin_no='+ref+'&top_category=CTE',
  dgs:hamburg+'bags/bag'+ref.replace('#','.html#')
 }[lang];
 const video=!file?'':lang==='ksl'?institute+file:hamburg+'clips/'+file+'_1.mp4';
 const topic=groups.findIndex(group=>group.includes(en));
 lessons.set(id,{id,lang,en,zh,fr,cat:topic<0?11:topic,credit,source,video,guide,native,aliases:[fr,native,...(alternate[en]??[])]});
}
export function lessonRows(lang:East){return [...lessons.values()].filter(l=>l.lang===lang)}
