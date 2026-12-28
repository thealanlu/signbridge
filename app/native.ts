import type {Source} from './inputLanguages';

export const extraCodes=['yue'] as const;
export type Extra=typeof extraCodes[number];
export function extra(s:Source):s is Extra{return extraCodes.some(c=>c===s)}
const rows=`
Hello|你好,哈囉,你好呀
Thank you|多謝,多謝你,唔該晒,多謝晒,唔該你,唔該
Goodbye|拜拜,再見,再見啦
Sorry|對唔住,唔好意思,對不起
Good morning|早晨
Good night|早唞,晚安
Nice to meet you|好高興識到你,好高興認識你
How are you?|你好嗎,你好嘛,最近點呀,你點呀
Are you okay?|你冇事吖嘛,你冇事嗎
What is your name?|你叫咩名,你叫咩名呀
Happy birthday|生日快樂
I love you|我愛你
I am tired|我好攰,我攰喇
I am hungry|我肚餓,我好肚餓
I am thirsty|我口渴
I need help|我要幫手,我需要幫助
Can you help me?|可唔可以幫我,幫唔幫到我
Can you repeat that?|可唔可以講多次
I don’t understand|我唔明,我聽唔明
I understand|我明白,我明喇
Can we eat together?|我哋可唔可以一齊食飯,不如一齊食飯
Coffee, please|唔該一杯咖啡,畀杯咖啡我唔該,唔該畀杯咖啡我
Water, please|唔該一杯水,唔該畀杯水我
Where is the toilet?|洗手間喺邊,廁所喺邊度
I am going to school tomorrow|我聽日返學,聽日我返學
Yes|係,係呀
No|唔係
Help|幫手,幫助
Sign language|手語
Deaf|聾,聾人
Love|愛
Happy|開心
Sad|傷心
Lonely|寂寞
Congratulations|恭喜
Friend|朋友,老友
Family|屋企人,家庭
Mother|媽媽,媽咪
Father|爸爸,爹哋
Child|小朋友
School|學校
Teacher|老師
Student|學生
Work|工作,返工
Book|書
Coffee|咖啡
Tea|茶
Water|水
Food|食物,嘢食
Rice|飯,白飯
Bread|麵包
Milk|牛奶
Apple|蘋果
Restaurant|餐廳
Hospital|醫院
Doctor|醫生
Home|屋企
Car|汽車,私家車
Bus|巴士
Train|火車
Airport|機場
Today|今日
Tomorrow|聽日
Yesterday|尋日
Name|名,名字
China|中國
Hong Kong|香港
Japan|日本
Korea|韓國
Germany|德國
America|美國
Deaflympics|聽障奧運會
Beach volleyball|沙灘排球
Fair play|公平競賽
Half time|半場休息
Foul|犯規
Match point|決勝分
Deaf sports|聾人運動
Baby|嬰兒
Grandmother|嫲嫲
Grandfather|爺爺
Parents|父母
Daughter|女兒
Son|仔
Man|男人
Woman|女人
Person|人
Pencil|鉛筆
Study|讀書
Exam|考試
University|大學
Company|公司
Money|錢
Bank|銀行
Bag|袋
Clothes|衫
Shoes|鞋
Glasses|眼鏡
Phone|電話
Computer|電腦
Internet|互聯網
Airplane|飛機
Taxi|的士
Subway|地鐵
Travel|旅行
Road|路
Seoul|首爾
United Kingdom|英國
France|法國
Australia|澳洲
Nurse|護士
Medicine|藥
Common cold|感冒
Sick|病咗
Police|警察
Danger|危險
Fruit|生果
Banana|香蕉
Meat|肉
Fish|魚
Breakfast|早餐
Lunch|午餐
Dinner|晚餐
Delicious|好食
Hungry|肚餓
Good|好
Bad|壞
Dislike|唔鍾意
Know|知道
Do not know|唔知
Wait|等
See|睇到
Learn|學
Go|去
Come|嚟
Sleep|瞓覺
Read|閱讀
Write|寫
Eat|食
Drink|飲
Time|時間
Now|而家
Every day|每日
Night|夜晚
Daytime|日頭
Monday|星期一
Tuesday|星期二
Wednesday|星期三
Thursday|星期四
Friday|星期五
Saturday|星期六
Sunday|星期日
Spring|春天
Summer|夏天
Autumn|秋天
Winter|冬天
Rain|雨
Sky|天空
Sea|海
Mountain|山
Flower|花
Tree|樹
Cat|貓
Dog|狗
Puppy|狗仔
Red|紅色
Blue|藍色
Yellow|黃色
Green|綠色
White|白色
Black|黑色
One|一
Two|二
Three|三
Four|四
Five|五
Six|六
Seven|七
Eight|八
Nine|九
Ten|十
London|倫敦
England|英格蘭
Snow|雪
Sun|太陽
Slow|慢
New|新
Incorrect|錯
Village|村莊
City|城市
Kitchen|廚房
Room|房間
Door|門
Table|枱
Window|窗
Bed|床
Mobile phone|手機
Garden|花園
Year|年
Hour|鐘頭
Afternoon|下晝
Chair|櫈
Cheese|芝士
Minute|分鐘
Chocolate|朱古力
Week|星期
Vegetables|蔬菜
Cake|蛋糕
Tomato|番茄
Beer|啤酒
Wine|葡萄酒
Salt|鹽
Sugar|糖
Potato|薯仔
Shirt|恤衫
Jacket|外套
Knife|刀
Head|頭
Eye|眼睛
Tired|攰
Hand|手
Body|身體
Arm|手臂
Hair|頭髮
Mouth|口
Sport|運動
Movie|電影
Music|音樂
Pay|畀錢
Buy|買
Make|整
Give|畀
Search|搵
Stay|留低
Hear|聽到
Speak|講嘢
Must|必須
Want|想要
Who|邊個
Why|點解
Where|邊度
You|你
Your|你嘅
What|乜嘢
I|我
Always|成日
Together|一齊
Also|亦
Never|從不
Finished|完成
Alone|自己一個
Sometimes|有時
Zero|零
Above|上面
Under|下面
Thousand|一千
Birthday|生日
Hundred|一百
Language|語言
Europe|歐洲
Spain|西班牙
Berlin|柏林
Italy|意大利
Forest|森林
Hamburg|漢堡市
River|河流
Elephant|大象
Horse|馬
Monkey|馬騮
Lion|獅子
Animal|動物
Train station|火車站
Hotel|酒店
Wedding|婚禮
Aunt|姨媽
Girl|女仔
`.trim().split('\n').map(row=>row.split('|'));
function key(text:string){return text.normalize('NFKC').toLowerCase().replace(/[’]/g,"'").replace(/[.,?!。、，！？\s]/gu,'')}
const labels=new Map<string,string[]>(),index=new Map<string,string>();
for(const [en,...forms] of rows){
 labels.set(key(en),forms);
 extraCodes.forEach((s,i)=>forms[i].split(',').forEach(label=>index.set(s+key(label),en)));
}
export const nativeMeaning=(text:string,s:Extra)=>index.get(s+key(text));
export const nativeLabel=(en:string,s:Extra)=>labels.get(key(en))?.[extraCodes.indexOf(s)].split(',')[0];
export const terms=rows.map(row=>row[0]);
