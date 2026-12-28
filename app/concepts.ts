import {englishLabel} from './french';
import {localSigns} from './localSigns';
import {streams,wordKey} from './streams';
import {lookupChinese} from './zh-vocabulary';
import {zhKey} from './bilingual';
import type {Source} from './inputLanguages';

// Text aliases share a meaning only. Every video is resolved independently
// inside the selected sign language.
const fr=new Map<string,string>(),zh=new Map<string,string>(),en=new Map<string,string>();
for(const s of streams.lsf){
  fr.set(wordKey(s.fr!),s.terms[0]);
  zh.set(zhKey(s.zh!),s.terms[0]);
}
for(const lang of [localSigns.lsf,localSigns.auslan]){
  for(const e of lang.vocabulary){
    zh.set(zhKey(e.zh),e.title);
    fr.set(wordKey(e.fr),e.title);
  }
}
for(const line of `
I|je,j’,moi|我
you|tu,vous,toi|你,您|u
we|nous,on|我们,咱们
they|ils,elles|他们,她们
he|il|他
she|elle|她
my|mon,ma,mes|我的
your|ton,ta,tes,votre,vos|你的,您的
our|notre,nos|我们的
with|avec|和,跟
forget|oublier,oublié,oublie,oublies|忘记,忘,忘了|forgot,forgotten,forgetting
find|trouver,trouvé,trouve|找到,找到了|found,finding
homework|devoirs,mes devoirs|作业,功课|schoolwork
key|clé,clés,clef,clefs|钥匙|keys
battery|batterie,pile|电池|batteries
appointment|rendez-vous,rendez vous|预约,约会|appointments
meeting|réunion,réunions|会议,开会|meetings
delay|retard,retardé,retardée|延误,推迟|delayed,delays
because|parce que,car|因为|because of
slowly|lentement,doucement|慢慢地,缓慢地
ticket|billet,billets|车票,票|tickets
train station|gare,gare ferroviaire|火车站|railway station,railroad station
bus stop|arrêt de bus,arrêt d’autobus|公交车站,公交站
airport|aéroport|机场|airports
phone|téléphone,téléphone portable|电话,手机|telephone,cellphone,cell phone,mobile phone,smartphone
suitcase|valise,valises|行李箱|suitcases
laptop|ordinateur portable|笔记本电脑|laptops
vegetables|légumes|蔬菜|veggies
vegetarian dish|plat végétarien,plats végétariens|素菜|vegetarian dishes
birthday|anniversaire|生日|birthdays
tomorrow|demain|明天|tmrw
yesterday|hier|昨天
please repeat|répétez s’il vous plaît|请重复
friend|ami,amie,amis,amies,copain,copine|朋友,朋友们|friends,buddy,buddies
mother|mère,maman|妈妈,母亲|mom,mum,mummy,mommy
father|père,papa|爸爸,父亲|dad,daddy
brother|frère,frères|哥哥,弟弟,兄弟|brothers
sister|sœur,soeur,sœurs,soeurs|姐姐,妹妹,姐妹|sisters
grandmother|grand-mère,mamie|奶奶,外婆,祖母|grandma,granny
grandfather|grand-père,papi|爷爷,外公,祖父|grandpa,granddad
home|chez moi,à la maison|家
children|enfants|孩子们|kids
child|enfant|孩子|kid
deaf|sourd,sourde,sourds,sourdes|聋人
sign language|langue des signes,langage des signes|手语
learn|apprends,apprend,apprenons,apprendre,étudie,étudier|学,学习|learning,learns,learned,learnt,studying
understand|comprends,comprend,comprendre,comprenez|懂,理解,明白,听懂
speak|parle,parler,parles,parlez|说话,说|speaking,spoke
write|écris,écrit,écrire|写,写字|writing,wrote
read|lis,lit,lire|读书,阅读,读|reading
work|travail,travaille,travailler,travailles|工作|working,worked
go|vais,vas,va,allons,allez,aller,vont|去,走|going,goes,went
come|viens,vient,venir,venez|来|coming,came
want|veux,veut,voudrais,voulez,voulons,voudrait|想要,要,想|would like,would love,wants,wanna
need|besoin de,besoin d’,besoin|需要|needs,needed
help|aide,aider,aidez,m’aider|帮助,帮忙,帮|helping,helped
can|peux,peut,pouvons,pouvez,pourriez|可以,能,会|could
have|ai,as,avons,avez,avoir|有|has,had
together|ensemble|一起,一块儿
see|voir,vois,voit,regarde,regarder|看见,看到|saw,seeing
meet|rencontre,rencontrer|见面,遇见|met,meeting
play|jouer,joue,jouons|玩|playing,played
sleep|dors,dormir,dort|睡觉,睡|sleeping,slept
buy|achète,acheter,achetons|买,购买|buying,bought
pay|paie,payer|付款,付钱|paying,paid
eat|mange,manges,manger,mangeons,mangé|吃,吃饭|eating,ate,eats,eaten
drink|bois,boire,boit|喝|drinking,drank
food|nourriture,repas|食物,饭|meal
like|aime bien,aimes bien|喜欢|likes,liked
love|aime,aimer,adore|爱,热爱|loves,loved
think|pense,penses,penser|思考,认为|thinking,thought
know|sais,savoir,sait|知道
walk|marcher,marche|走路,步行|walking,walked
run|courir,cours|跑,跑步|running,ran
travel|voyage,voyager|旅行,旅游|travelling,traveling
look for|cherche,chercher|寻找,找|looking for
telephone|téléphone|电话|phone
train station|gare|火车站|railway station
toilet|toilettes|卫生间,洗手间,厕所|restroom,bathroom,loo,washroom
airplane|avion|飞机|plane,aeroplane
bus|autobus,bus|公交车,公共汽车,巴士
movie|film,films|电影|movies,film,films
music|musique|音乐
library|bibliothèque|图书馆
school|école|学校
book|livre,livres|书,书本|books
doctor|médecin,docteur|医生|physician
coffee|café|咖啡
tea|thé|茶
water|eau|水
ice cream|glace,crème glacée|冰淇淋,冰激凌
breakfast|petit déjeuner|早饭,早餐|brekkie
lunch|déjeuner|午饭,午餐
dinner|dîner|晚饭,晚餐|supper
hungry|faim|饿,饥饿
thirsty|soif|口渴,渴
happy|heureux,heureuse,content,contente|开心,快乐,高兴
sad|triste|伤心,难过
tired|fatigué,fatiguée|疲倦,累
tomorrow|demain|明天
today|aujourd’hui|今天
now|maintenant|现在|right now
later|plus tard|稍后
morning|matin|早上,上午
night|nuit|夜晚
where|où|哪里,在哪,在哪里
what|quoi,quel,quelle,quels,quelles|什么
who|qui|谁
when|quand|什么时候
how much|combien|多少钱,多少
why|pourquoi|为什么
please|s’il vous plaît,s’il te plaît,svp|请,麻烦
not|pas,jamais,non plus|不,没,没有,别,不要
thank you|merci|谢谢,谢谢你|thanks,thx
hello|bonjour,coucou,salut|你好,您好,嗨|hi,hey
goodbye|au revoir|再见|bye
`.trim().split('\n')){
  const [term,french,chinese,english]=line.split('|');
  for(const a of french.split(','))fr.set(wordKey(a),term);
  for(const a of chinese.split(','))zh.set(zhKey(a),term);
  for(const a of english?.split(',')??[])en.set(wordKey(a),term);
}
export function concept(text:string,source:Source){
  if(source==='fr')return fr.get(wordKey(text))??englishLabel(text);
  if(source==='zh'&&/\p{Script=Han}/u.test(text)){
    const key=zhKey(text);
    return zh.get(key)??lookupChinese(key)?.word;
  }
  return en.get(wordKey(text));
}
