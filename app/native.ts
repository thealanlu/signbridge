import type {Source} from './inputLanguages';

export const extraCodes=['yue','ko','de'] as const;
export type Extra=typeof extraCodes[number];
export function extra(s:Source):s is Extra{return extraCodes.some(c=>c===s)}
const rows=`
Hello|你好,哈囉,你好呀|안녕하세요,안녕,안녕하십니까|Hallo,Guten Tag,Hi
Thank you|多謝,多謝你,唔該晒,多謝晒,唔該你,唔該|감사합니다,고맙습니다,고마워,고마워요,감사|Danke,Vielen Dank,Danke schön,Dankeschön
Goodbye|拜拜,再見,再見啦|안녕히 가세요,안녕히 계세요,잘 가|Tschüss,Auf Wiedersehen
Sorry|對唔住,唔好意思,對不起|미안합니다,죄송합니다,미안,미안해요|Entschuldigung,Es tut mir leid
Good morning|早晨|좋은 아침,좋은 아침입니다|Guten Morgen
Good night|早唞,晚安|잘 자요,안녕히 주무세요|Gute Nacht
Nice to meet you|好高興識到你,好高興認識你|만나서 반갑습니다,반가워요|Freut mich dich kennenzulernen
How are you?|你好嗎,你好嘛,最近點呀,你點呀|잘 지내세요,잘 지내|Wie geht es dir,Wie geht's,Wie gehts
Are you okay?|你冇事吖嘛,你冇事嗎|괜찮으세요,괜찮아|Alles okay
What is your name?|你叫咩名,你叫咩名呀|이름이 뭐예요,이름이 뭐야|Wie heißt du,Wie heisst du
Happy birthday|生日快樂|생일 축하해요,생일 축하합니다|Alles Gute zum Geburtstag
I love you|我愛你|사랑해,사랑해요|Ich liebe dich
I am tired|我好攰,我攰喇|피곤해요|Ich bin müde
I am hungry|我肚餓,我好肚餓|배고파요|Ich habe Hunger
I am thirsty|我口渴|목이 말라요|Ich habe Durst
I need help|我要幫手,我需要幫助|도움이 필요해요|Ich brauche Hilfe
Can you help me?|可唔可以幫我,幫唔幫到我|도와주실 수 있나요|Kannst du mir helfen
Can you repeat that?|可唔可以講多次|다시 말해 주세요|Kannst du das wiederholen
I don’t understand|我唔明,我聽唔明|이해가 안 돼요|Ich verstehe nicht
I understand|我明白,我明喇|이해했어요|Ich verstehe
Can we eat together?|我哋可唔可以一齊食飯,不如一齊食飯|같이 먹을까요|Können wir zusammen essen
Coffee, please|唔該一杯咖啡,畀杯咖啡我唔該,唔該畀杯咖啡我|커피 주세요,커피 한 잔 주세요|Einen Kaffee bitte,Kaffee bitte
Water, please|唔該一杯水,唔該畀杯水我|물 주세요|Wasser bitte
Where is the toilet?|洗手間喺邊,廁所喺邊度|화장실이 어디예요|Wo ist die Toilette
I am going to school tomorrow|我聽日返學,聽日我返學|내일 학교에 가요,저는 내일 학교에 갑니다|Ich gehe morgen zur Schule
Yes|係,係呀|네,예|Ja
No|唔係|아니요|Nein
Help|幫手,幫助|도움|Hilfe
Sign language|手語|수어,수화|Gebärdensprache
Deaf|聾,聾人|농인|Gehörlos,Taub
Love|愛|사랑|Liebe
Happy|開心|행복,기뻐요|Glücklich
Sad|傷心|슬픔|Traurig
Lonely|寂寞|외로워요|Einsam
Congratulations|恭喜|축하합니다|Glückwunsch
Friend|朋友,老友|친구|Freund,Freundin
Family|屋企人,家庭|가족|Familie
Mother|媽媽,媽咪|어머니,엄마|Mutter,Mama
Father|爸爸,爹哋|아버지,아빠|Vater,Papa
Child|小朋友|아이|Kind
School|學校|학교|Schule
Teacher|老師|선생님|Lehrer,Lehrerin
Student|學生|학생|Schüler,Student
Work|工作,返工|일|Arbeit
Book|書|책|Buch
Coffee|咖啡|커피|Kaffee
Tea|茶|차|Tee
Water|水|물|Wasser
Food|食物,嘢食|음식|Essen
Rice|飯,白飯|밥|Reis
Bread|麵包|빵|Brot
Milk|牛奶|우유|Milch
Apple|蘋果|사과|Apfel
Restaurant|餐廳|식당|Restaurant
Hospital|醫院|병원|Krankenhaus
Doctor|醫生|의사|Arzt,Ärztin
Home|屋企|집|Zuhause
Car|汽車,私家車|자동차|Auto
Bus|巴士|버스|Bus
Train|火車|기차|Zug
Airport|機場|공항|Flughafen
Today|今日|오늘|Heute
Tomorrow|聽日|내일|Morgen
Yesterday|尋日|어제|Gestern
Name|名,名字|이름|Name
China|中國|중국|China
Hong Kong|香港|홍콩|Hongkong
Japan|日本|일본|Japan
Korea|韓國|한국|Korea
Germany|德國|독일|Deutschland
America|美國|미국|Amerika
Deaflympics|聽障奧運會|데플림픽|Deaflympics
Beach volleyball|沙灘排球|비치발리볼|Beachvolleyball
Fair play|公平競賽|페어플레이|Fairplay
Half time|半場休息|하프타임|Halbzeit
Foul|犯規|파울|Foul
Match point|決勝分|매치 포인트|Matchball
Deaf sports|聾人運動|농인 스포츠|Gehörlosensport
Baby|嬰兒|아기|Baby
Grandmother|嫲嫲|할머니|Großmutter
Grandfather|爺爺|할아버지|Großvater
Parents|父母|부모|Eltern
Daughter|女兒|딸|Tochter
Son|仔|아들|Sohn
Man|男人|남자|Mann
Woman|女人|여자|Frau
Person|人|사람|Mensch
Pencil|鉛筆|연필|Bleistift
Study|讀書|공부|Studium
Exam|考試|시험|Prüfung
University|大學|대학교|Universität
Company|公司|회사|Firma
Money|錢|돈|Geld
Bank|銀行|은행|Bank
Bag|袋|가방|Tasche
Clothes|衫|옷|Kleidung
Shoes|鞋|신발|Schuh
Glasses|眼鏡|안경|Brille
Phone|電話|전화|Telefon
Computer|電腦|컴퓨터|Computer
Internet|互聯網|인터넷|Internet
Airplane|飛機|비행기|Flugzeug
Taxi|的士|택시|Taxi
Subway|地鐵|지하철|U-Bahn
Travel|旅行|여행|Reise
Road|路|길|Straße
Seoul|首爾|서울|Seoul
United Kingdom|英國|영국|Großbritannien
France|法國|프랑스|Frankreich
Australia|澳洲|호주|Australien
Nurse|護士|간호사|Krankenschwester
Medicine|藥|약|Medikament
Common cold|感冒|감기|Erkältung
Sick|病咗|아프다|Krank
Police|警察|경찰|Polizei
Danger|危險|위험|Gefahr
Fruit|生果|과일|Obst
Banana|香蕉|바나나|Banane
Meat|肉|고기|Fleisch
Fish|魚|물고기|Fisch
Breakfast|早餐|아침 식사|Frühstück
Lunch|午餐|점심 식사|Mittagessen
Dinner|晚餐|저녁 식사|Abendessen
Delicious|好食|맛있다|Lecker
Hungry|肚餓|배고프다|Hungrig
Good|好|좋다|Gut
Bad|壞|나쁘다|Schlecht
Dislike|唔鍾意|싫다|Nicht mögen
Know|知道|알다|Wissen
Do not know|唔知|모르다|Nicht wissen
Wait|等|기다리다|Warten
See|睇到|보다|Sehen
Learn|學|배우다|Lernen
Go|去|가다|Gehen
Come|嚟|오다|Kommen
Sleep|瞓覺|자다|Schlafen
Read|閱讀|읽다|Lesen
Write|寫|쓰다|Schreiben
Eat|食|먹다|etwas essen
Drink|飲|마시다|Trinken
Time|時間|시간|Zeit
Now|而家|지금|Jetzt
Every day|每日|매일|Täglich
Night|夜晚|밤|Nacht
Daytime|日頭|낮|Tag
Monday|星期一|월요일|Montag
Tuesday|星期二|화요일|Dienstag
Wednesday|星期三|수요일|Mittwoch
Thursday|星期四|목요일|Donnerstag
Friday|星期五|금요일|Freitag
Saturday|星期六|토요일|Samstag
Sunday|星期日|일요일|Sonntag
Spring|春天|봄|Frühling
Summer|夏天|여름|Sommer
Autumn|秋天|가을|Herbst
Winter|冬天|겨울|Winter
Rain|雨|비|Regen
Sky|天空|하늘|Himmel
Sea|海|바다|Meer
Mountain|山|산|Berg
Flower|花|꽃|Blume
Tree|樹|나무|Baum
Cat|貓|고양이|Katze
Dog|狗|개|Hund
Puppy|狗仔|강아지|Welpe
Red|紅色|빨강|Rot
Blue|藍色|파랑|Blau
Yellow|黃色|노랑|Gelb
Green|綠色|초록|Grün
White|白色|하양|Weiß
Black|黑色|검정|Schwarz
One|一|하나|Eins
Two|二|둘|Zwei
Three|三|셋|Drei
Four|四|넷|Vier
Five|五|다섯|Fünf
Six|六|여섯|Sechs
Seven|七|일곱|Sieben
Eight|八|여덟|Acht
Nine|九|아홉|Neun
Ten|十|열|Zehn
London|倫敦|런던|London
England|英格蘭|잉글랜드|England
Snow|雪|눈|Schnee
Sun|太陽|태양|Sonne
Slow|慢|느리다|Langsam
New|新|새롭다|Neu
Incorrect|錯|틀리다|Falsch
Village|村莊|마을|Dorf
City|城市|도시|Stadt
Kitchen|廚房|부엌|Küche
Room|房間|방|Zimmer
Door|門|문|Tür
Table|枱|탁자|Tisch
Window|窗|창문|Fenster
Bed|床|침대|Bett
Mobile phone|手機|휴대폰|Handy
Garden|花園|정원|Garten
Year|年|년|Jahr
Hour|鐘頭|한 시간|Stunde
Afternoon|下晝|오후|Nachmittag
Chair|櫈|의자|Stuhl
Cheese|芝士|치즈|Käse
Minute|分鐘|분|Minute
Chocolate|朱古力|초콜릿|Schokolade
Week|星期|주|Woche
Vegetables|蔬菜|채소|Gemüse
Cake|蛋糕|케이크|Kuchen
Tomato|番茄|토마토|Tomate
Beer|啤酒|맥주|Bier
Wine|葡萄酒|와인|Wein
Salt|鹽|소금|Salz
Sugar|糖|설탕|Zucker
Potato|薯仔|감자|Kartoffel
Shirt|恤衫|셔츠|Hemd
Jacket|外套|재킷|Jacke
Knife|刀|칼|Messer
Head|頭|머리|Kopf
Eye|眼睛|눈동자|Auge
Tired|攰|피곤하다|Müde
Hand|手|손|Hand
Body|身體|몸|Körper
Arm|手臂|팔|Arm
Hair|頭髮|머리카락|Haar
Mouth|口|입|Mund
Sport|運動|운동|Sport
Movie|電影|영화|Film
Music|音樂|음악|Musik
Pay|畀錢|지불하다|Bezahlen
Buy|買|사다|Kaufen
Make|整|만들다|Machen
Give|畀|주다|Geben
Search|搵|찾다|Suchen
Stay|留低|머무르다|Bleiben
Hear|聽到|듣다|Hören
Speak|講嘢|말하다|Sprechen
Must|必須|해야 한다|Müssen
Want|想要|원하다|Wollen
Who|邊個|누구|Wer
Why|點解|왜|Warum
Where|邊度|어디|Wo
You|你|너|Du
Your|你嘅|너의|Dein
What|乜嘢|무엇|Was
I|我|나|Ich
Always|成日|항상|Immer
Together|一齊|함께|Zusammen
Also|亦|또한|Auch
Never|從不|절대 안|Nie
Finished|完成|끝났다|Fertig
Alone|自己一個|혼자|Allein
Sometimes|有時|가끔|Manchmal
Zero|零|영|Null
Above|上面|위|Oben
Under|下面|아래|Unter
Thousand|一千|천|Tausend
Birthday|生日|생일|Geburtstag
Hundred|一百|백|Hundert
Language|語言|언어|Sprache
Europe|歐洲|유럽|Europa
Spain|西班牙|스페인|Spanien
Berlin|柏林|베를린|Berlin
Italy|意大利|이탈리아|Italien
Forest|森林|숲|Wald
Hamburg|漢堡市|함부르크|Hamburg
River|河流|강|Fluss
Elephant|大象|코끼리|Elefant
Horse|馬|말|Pferd
Monkey|馬騮|원숭이|Affe
Lion|獅子|사자|Löwe
Animal|動物|동물|Tier
Train station|火車站|기차역|Bahnhof
Hotel|酒店|호텔|Hotel
Wedding|婚禮|결혼식|Hochzeit
Aunt|姨媽|이모|Tante
Girl|女仔|소녀|Mädchen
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
