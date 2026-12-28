import {phraseKey} from './localSigns';
import {zhKey} from './bilingual';

// Match complete utterances. A partial hit inside a refusal, condition or
// longer request must never trigger a positive practice sequence.
const english=new Map<string,string>();
const mandarin=new Map<string,string>();
function register(meaning:string,en:string[],zh:string[]){
  for(const form of en)english.set(phraseKey(form),meaning);
  for(const form of zh)mandarin.set(zhKey(form),meaning);
}
export function expression(text:string,chinese:boolean){
  return chinese?mandarin.get(zhKey(text)):english.get(phraseKey(text));
}

register('Hello',['Hi there','Hey there','Hello there','Heya','Hiya','Howdy'],['嗨','哈喽','嘿','您好呀']);
register('How are you?',['How’s it going','How are things','How have you been','How are you doing','How r u','How are ya','How’ve you been'],['近来如何','最近还好吗','过得怎么样','你过得好吗','最近过得怎么样','你最近过得怎么样']);
register('Hello, how are you?',['Hey how’s it going','Hi how are you doing','Hello how have you been','Hey how are you'],['嗨你好吗','你好最近还好吗']);
register('Thank you',['Thx','Thanks so much','Thanks a bunch','Many thanks','Thank you so much','Thanks a ton','Tysm'],['太感谢了','太谢谢你了','非常感谢你','谢谢啦','谢谢您','多谢了']);
register('Goodbye',['Bye for now','Bye bye','See ya','Catch you later'],['拜拜','再见啦','回见']);
register('Nice to meet you!',['So nice to meet you','Great to meet you','It’s nice to meet you','It is nice to meet you','Pleasure to meet you'],['很高兴见到你','幸会','认识你真高兴']);
register('What is your name?',['May I ask your name','What’s your name','Could you tell me your name','Can I ask your name'],['请问您叫什么名字','你叫什么名','可以告诉我你的名字吗']);
register('Sorry',['I apologize','I apologise','I’m so sorry','I am so sorry','My bad'],['不好意思','抱歉','很抱歉','真对不起']);
register('I need help',['I need some help','I need a hand','I could use some help','I need assistance'],['我需要帮忙','我需要一些帮助']);
register('Can you help me?',['Could you give me a hand','Can you give me a hand','Could you help me out','Can you help me out','Can you lend me a hand','Could you please help me','Can you help me please'],['能帮我一下吗','能搭把手吗','你能帮我一下吗','可以帮帮我吗']);
register('Can you repeat that?',['Could you say that again','Can you say that again','Could you repeat that please','Can you repeat that please','Can you please repeat that','Would you mind repeating that'],['能再说一遍吗','可以再说一次吗','能再重复一下吗','可以重复一遍吗']);
register('I don’t understand',['I don’t get it','I do not get it','I’m not following','I don’t follow'],['我听不懂','没听明白','我没听懂']);
register('I am tired',['I’m worn out','I am worn out','I’m exhausted','I’m so tired','I feel tired'],['我好累','我很累','累死我了','我累了']);
register('I am happy',['I’m feeling happy','I feel happy','I’m so happy'],['我很开心','我好开心','我很高兴']);
register('I am sad',['I’m feeling sad','I feel sad','I’m feeling down'],['我很伤心','我很难过']);
register('I am hungry',['I’m feeling hungry','I’m starving','I am starving'],['我好饿','我很饿','我肚子饿了']);
register('I am not hungry',['I’m not hungry','I am not hungry','I’m not feeling hungry'],['我一点也不饿','我不饿']);
register('I am not thirsty',['I’m not thirsty','I am not thirsty'],['我一点也不渴','我不渴']);
register('What’s on your mind today?',['What’s in your mind today','What are you thinking about today','What’s on your mind today'],['今天你在想什么','你今天在想什么呢']);
register('Can we eat together?',['Can we have food together','Could we eat together','Can we grab a bite together','Can we have a meal together','Can we grab a bite to eat together'],['我们能一起吃饭吗','咱们可以一起吃饭吗','我们可以一起吃个饭吗']);
for(const [meal,zh,alt] of [['breakfast','早饭','早餐'],['lunch','午饭','午餐'],['dinner','晚饭','晚餐']]){
  register('Can we have '+meal+' together?',
    ['Can we grab '+meal+' together','Can we get '+meal+' together','Could we have '+meal+' together','Can we grab '+meal,'Could we grab '+meal+' together'],
    [zh,alt].flatMap(food=>['我们能一起吃'+food+'吗','我们可以一起吃'+food+'吗','咱们一起吃'+food+'吗']));
}

for(const [drink,serving,zh] of [['water','a glass of water','水'],['coffee','a cup of coffee','咖啡'],['tea','a cup of tea','茶'],['milk','a glass of milk','牛奶']]){
  const orders=[drink,serving,'some '+drink];
  if(drink==='coffee'||drink==='tea')orders.push('a '+drink);
  register(drink+', please',orders.flatMap(item=>
    ['Can I get ','May I have ','Can I have ','Could I have ','Could I get ','Could you bring me ']
      .flatMap(start=>[start+item,start+item+' please'])
      .concat([item+' please','I’d like '+item+' please','I would like '+item+' please','I’ll have '+item+' please'])),
    ['请给我一杯','麻烦给我一杯','来杯','给我来杯','来一杯','可以给我一杯','能给我一杯'].map(s=>s+zh+(s.startsWith('可以')||s.startsWith('能')?'吗':'')));
  register('I want '+drink,orders.flatMap(item=>['I’d like ','I would like ','I want ','I’ll have '].map(start=>start+item)),
    ['我想来杯'+zh,'我想喝一杯'+zh,'我要一杯'+zh,'我想要'+zh,'我想喝'+zh]);
  register('Do you want '+drink+'?',orders.flatMap(item=>['Would you like ','Do you want ','Want '].map(start=>start+item)),
    ['想喝'+zh+'吗','要不要喝'+zh,'要不要来杯'+zh,'你要喝'+zh+'吗','你想喝杯'+zh+'吗']);
  register('I do not want '+drink,['I don’t want any '+drink,'I do not want any '+drink,'I don’t want '+serving],['我不想要'+zh,'我不想喝'+zh,'我不要'+zh]);
  register('I do not like '+drink,['I don’t like '+drink,'I do not like '+drink],['我不喜欢喝'+zh,'我不喜欢'+zh]);
}
for(const [place,zh] of [['school','学校'],['train station','火车站'],['restaurant','餐厅'],['toilet','厕所'],['hospital','医院'],['airport','机场'],['hotel','酒店'],['bank','银行'],['church','教堂']]){
  const names=place==='toilet'?['toilet','bathroom','restroom','washroom']:place==='train station'?['train station','railway station']:[place];
  register('Where is the '+place+'?',names.flatMap(n=>['Where’s the '+n,'Where is the '+n+' please','Can you tell me where the '+n+' is','Excuse me where is the '+n]),
    (place==='toilet'?['洗手间','卫生间','厕所']:[zh]).flatMap(n=>['请问'+n+'在哪里',n+'在哪儿',n+'在哪','请问'+n+'在哪']));
}

// Seed the local intent model with the same paraphrases used by exact lookup.
export function trainingExamples(){
  return [...english,...mandarin] as [string,string][];
}
