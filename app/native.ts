import type {Source} from './inputLanguages';

export const extraCodes=['yue','ja','ko','de'] as const;
export type Extra=typeof extraCodes[number];
export function extra(s:Source):s is Extra{return extraCodes.some(c=>c===s)}
const rows=`
Hello|你好,哈囉,你好呀|こんにちは,こんにちわ|안녕하세요,안녕,안녕하십니까|Hallo,Guten Tag,Hi
Thank you|多謝,多謝你,唔該晒,多謝晒,唔該你,唔該|ありがとう,ありがとうございます,どうもありがとう,どうもありがとうございます|감사합니다,고맙습니다,고마워,고마워요,감사|Danke,Vielen Dank,Danke schön,Dankeschön
Goodbye|拜拜,再見,再見啦|さようなら,またね,じゃあね,バイバイ|안녕히 가세요,안녕히 계세요,잘 가|Tschüss,Auf Wiedersehen
Sorry|對唔住,唔好意思,對不起|ごめんなさい,ごめん,すみません|미안합니다,죄송합니다,미안,미안해요|Entschuldigung,Es tut mir leid
Good morning|早晨|おはよう,おはようございます|좋은 아침,좋은 아침입니다|Guten Morgen
Good night|早唞,晚安|おやすみ,おやすみなさい|잘 자요,안녕히 주무세요|Gute Nacht
Nice to meet you|好高興識到你,好高興認識你|はじめまして,初めまして|만나서 반갑습니다,반가워요|Freut mich dich kennenzulernen
How are you?|你好嗎,你好嘛,最近點呀,你點呀|お元気ですか,元気ですか,元気|잘 지내세요,잘 지내|Wie geht es dir,Wie geht's,Wie gehts
Are you okay?|你冇事吖嘛,你冇事嗎|大丈夫,大丈夫ですか|괜찮으세요,괜찮아|Alles okay
What is your name?|你叫咩名,你叫咩名呀|お名前は何ですか,あなたの名前は何ですか|이름이 뭐예요,이름이 뭐야|Wie heißt du,Wie heisst du
Happy birthday|生日快樂|お誕生日おめでとう,誕生日おめでとう|생일 축하해요,생일 축하합니다|Alles Gute zum Geburtstag
I love you|我愛你|愛してる,愛しています|사랑해,사랑해요|Ich liebe dich
I am tired|我好攰,我攰喇|疲れた,疲れました|피곤해요|Ich bin müde
I am hungry|我肚餓,我好肚餓|お腹が空きました,お腹すいた|배고파요|Ich habe Hunger
I am thirsty|我口渴|喉が渇いた|목이 말라요|Ich habe Durst
I need help|我要幫手,我需要幫助|助けが必要です|도움이 필요해요|Ich brauche Hilfe
Can you help me?|可唔可以幫我,幫唔幫到我|手伝ってくれますか|도와주실 수 있나요|Kannst du mir helfen
Can you repeat that?|可唔可以講多次|もう一度言ってください|다시 말해 주세요|Kannst du das wiederholen
I don’t understand|我唔明,我聽唔明|わかりません,分かりません|이해가 안 돼요|Ich verstehe nicht
I understand|我明白,我明喇|わかりました,分かりました|이해했어요|Ich verstehe
Can we eat together?|我哋可唔可以一齊食飯,不如一齊食飯|一緒に食べませんか|같이 먹을까요|Können wir zusammen essen
Coffee, please|唔該一杯咖啡,畀杯咖啡我唔該,唔該畀杯咖啡我|コーヒーをください,コーヒーください,コーヒーをお願いします|커피 주세요,커피 한 잔 주세요|Einen Kaffee bitte,Kaffee bitte
Water, please|唔該一杯水,唔該畀杯水我|水をください,お水ください|물 주세요|Wasser bitte
Where is the toilet?|洗手間喺邊,廁所喺邊度|トイレはどこですか|화장실이 어디예요|Wo ist die Toilette
I am going to school tomorrow|我聽日返學,聽日我返學|明日学校に行きます,明日学校へ行きます,私は明日学校に行きます|내일 학교에 가요,저는 내일 학교에 갑니다|Ich gehe morgen zur Schule
Yes|係,係呀|はい|네,예|Ja
No|唔係|いいえ|아니요|Nein
Help|幫手,幫助|助けて|도움|Hilfe
Sign language|手語|手話|수어,수화|Gebärdensprache
Deaf|聾,聾人|ろう,デフ|농인|Gehörlos,Taub
Love|愛|愛|사랑|Liebe
Happy|開心|うれしい,嬉しい|행복,기뻐요|Glücklich
Sad|傷心|かなしい,悲しい|슬픔|Traurig
Lonely|寂寞|さみしい,寂しい|외로워요|Einsam
Congratulations|恭喜|おめでとう|축하합니다|Glückwunsch
Friend|朋友,老友|友達,ともだち|친구|Freund,Freundin
Family|屋企人,家庭|家族|가족|Familie
Mother|媽媽,媽咪|お母さん,母|어머니,엄마|Mutter,Mama
Father|爸爸,爹哋|お父さん,父|아버지,아빠|Vater,Papa
Child|小朋友|子供,子ども|아이|Kind
School|學校|学校|학교|Schule
Teacher|老師|先生|선생님|Lehrer,Lehrerin
Student|學生|学生|학생|Schüler,Student
Work|工作,返工|仕事|일|Arbeit
Book|書|本|책|Buch
Coffee|咖啡|コーヒー|커피|Kaffee
Tea|茶|お茶|차|Tee
Water|水|水,みず|물|Wasser
Food|食物,嘢食|食べ物|음식|Essen
Rice|飯,白飯|ご飯|밥|Reis
Bread|麵包|パン|빵|Brot
Milk|牛奶|牛乳|우유|Milch
Apple|蘋果|りんご|사과|Apfel
Restaurant|餐廳|レストラン|식당|Restaurant
Hospital|醫院|病院|병원|Krankenhaus
Doctor|醫生|医者|의사|Arzt,Ärztin
Home|屋企|家|집|Zuhause
Car|汽車,私家車|車|자동차|Auto
Bus|巴士|バス|버스|Bus
Train|火車|電車|기차|Zug
Airport|機場|空港|공항|Flughafen
Today|今日|今日,きょう|오늘|Heute
Tomorrow|聽日|明日,あした|내일|Morgen
Yesterday|尋日|昨日,きのう|어제|Gestern
Name|名,名字|名前|이름|Name
China|中國|中国|중국|China
Hong Kong|香港|香港|홍콩|Hongkong
Japan|日本|日本|일본|Japan
Korea|韓國|韓国|한국|Korea
Germany|德國|ドイツ|독일|Deutschland
America|美國|アメリカ|미국|Amerika
Deaflympics|聽障奧運會|デフリンピック|데플림픽|Deaflympics
Beach volleyball|沙灘排球|ビーチバレーボール|비치발리볼|Beachvolleyball
Fair play|公平競賽|フェアプレイ|페어플레이|Fairplay
Half time|半場休息|ハーフタイム|하프타임|Halbzeit
Foul|犯規|ファウル|파울|Foul
Match point|決勝分|マッチポイント|매치 포인트|Matchball
Deaf sports|聾人運動|デフスポーツ|농인 스포츠|Gehörlosensport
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
