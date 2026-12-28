import data from './institutions.json';
import {nativeLabel} from './native';
export const institutional=['ksl','dgs'] as const;
export type Institutional=typeof institutional[number];
export function isInstitutional(code:string):code is Institutional{return institutional.some(x=>x===code)}
export type Lesson={id:number;lang:Institutional;en:string;zh:string;fr:string;aliases:string[];cat:number;video:string;credit:string;source:string;native:string};
export const lessons=new Map<number,Lesson>();
const hamburg='https://www.sign-lang.uni-hamburg.de/korpusdict/';
const institute='https://sldict.korean.go.kr';
const alternate:Record<string,string[]>={
 'Hello':['Hi','Hey','G’day','Salut','您好'],'Thank you':['Thanks','Thank you very much','Merci beaucoup','谢谢你','多謝'],
 'Goodbye':['Bye','See you','再見'],'Sorry':['I am sorry','Pardon','Désolée'],'School':['学校','學校']
};
const groups=[
 ['Hello','Goodbye','Thank you','Good morning','Good night','Sorry','Name','Congratulations'],
 ['Friend','Family','Baby','Sibling','Grandmother','Grandfather','Parents','Daughter','Son','Wedding','Mother','Father','Love'],['Coffee','Tea','Water','Food','Fruit','Banana','Meat','Fish','Breakfast','Lunch','Dinner','Delicious','Hungry','Eat','Drink','Cheese','Chocolate','Vegetables','Cake','Tomato','Beer','Wine','Salt','Sugar','Potato','Bread','Milk','Apple','Rice','Restaurant'],
 ['Car','Train station','Hotel','Bus','Taxi','Subway','Airplane','Travel','Road','City','Village','Berlin','London','Europe','Australia','Spain','France','Italy','Seoul','England','Hamburg','Train','Airport','Germany','China','Hong Kong','Japan','America','Korea'],['Buy','Pay','Money','Bank','Bag','Clothes','Shoes','Shirt','Jacket'],['Student','School','Book','Learn','Study','Pencil','Exam','University','Write','Read','Language','Sign language'],
 ['Hospital','Doctor','Nurse','Medicine','Common cold','Sick','Body','Eye','Head','Hand','Hair','Mouth','Arm','Are you okay?'],['Help', 'Danger', 'Police', 'Fire'],['Happy','Tired','Dislike','Sad','Lonely'],[],['Today','Year','Hour','Minute','Afternoon','Week','Time','Now','Every day','Night','Daytime','Weekend','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Spring','Summer','Autumn','Winter','Birthday','Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Hundred','Thousand','Tomorrow','Yesterday']
];
export const platforms={
 ksl:['Korean Sign Language Dictionary','https://sldict.korean.go.kr/'],
 dgs:['DW-DGS','https://www.sign-lang.uni-hamburg.de/korpusdict/overview/index-de.html']
} as const;
for(const [id,lang,en,zh,fr,ref,file] of data as [number,Institutional,string,string,string,string,string][]){
 const native=nativeLabel(en,({ksl:'ko',dgs:'de'} as const)[lang])!;
 const credit={ksl:'National Institute of Korean Language · KSL Dictionary',dgs:'Universität Hamburg · DW-DGS'}[lang];
 const source={
  ksl:institute+'/front/sign/signContentsView.do?origin_no='+ref+'&top_category=CTE',
  dgs:hamburg+'bags/bag'+ref.replace('#','.html#')
 }[lang];
 const video=!file?'':lang==='ksl'?institute+file:hamburg+'clips/'+file+'_1.mp4';
 const topic=groups.findIndex(group=>group.includes(en));
 lessons.set(id,{id,lang,en,zh,fr,cat:topic<0?11:topic,credit,source,video,native,aliases:[fr,native,...(alternate[en]??[])]});
}
export function lessonRows(lang:Institutional){return [...lessons.values()].filter(l=>l.lang===lang)}
