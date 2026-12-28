import vocabulary from './asl-vocabulary.json';
import {englishFor,hasHan} from './bilingual';
import metadata from './media.json';
export const media: Record<number, {
  file: string;
  seconds: number;
  fps: number;
  count: number;
}> = metadata;
export const categories = ['Greetings & Introductions', 'Family & Relationships', 'Food & Dining', 'Travel & Transportation', 'Shopping', 'School & Education', 'Healthcare & Hospitals', 'Emergencies', 'Feelings & Emotions', 'Church & Faith', 'Numbers, Dates & Time', 'Everyday Conversations'];
export const letters = [493, 1674, 1673, 494, 1672, 1671, 1670, 1669, 495, 1668, 1667, 1666, 1665, 1664, 1663, 1662, 1661, 1660, 1659, 1658, 1657, 1656, 1655, 1654, 1653, 1652];
export const labels: Record<number, string> = {
  1712: 'YOU',
  1751: 'I',
  919: 'YOUR',
  2154: 'MY',
  488: 'HUNGRY',
  1325: "WHAT’S-UP",
  833: 'EXCUSE-ME'
};
export function gloss(id: number) {
  return labels[id] || media[id].file.replace(/-\d+.mp4$/, '').replace('LETTER-', '');
}
export const alternatives: Record<number, number> = {
  1590: 509,
  764: 452,
  344: 573,
  103: 104,
  169: 1688,
  455: 3822,
  482: 425
};
export type Entry = {
  title: string;
  ids: number[];
  cat: number;
  usage: string;
  aliases: string[];
  zh?: string;
  gap?: string;
  plan?: import('./translator').Plan;
  lesson?: string;
  spell?: boolean;
};
export const catalog: Entry[] = [];
export const tips: Record<number, string> = {};
function add(cat: number, titles: string, ids: number[], usage: string, lesson?: number | string) {
  const [title, ...aliases] = titles.split('|');
  catalog.push({
    title,
    aliases,
    cat,
    ids,
    usage,
    lesson: typeof lesson === 'number' ? 'rVS2i71xWfU&t=' + lesson : lesson
  });
}
const greet = 'A casual check-in. Look at the other person and raise your brows slightly. For a serious question about how someone feels, lower your brows.';
add(0, 'Hello, how are you?|hi how are you|hey how are you|hello how are you doing|hi how are you doing|hey how is it going', [482, 487, 1712], greet, 'jmskDeBVpn0&t=577');
add(0, 'How are you?|how are you doing|how is it going|how are things|how r u', [487, 1712], greet, 'nJx-XsxeajQ&t=121');
add(0, 'What is your name?|whats your name|your name', [919, 511, 1425], 'Ask at an introduction. Lower your brows and lean slightly forward for the question.', 29);
add(0, 'Nice to meet you!|pleased to meet you|it is nice to meet you', [198, 1620, 1712], 'Use when introduced. The two upright fingers represent people meeting. Finish by indicating the person you just met.', 41);
add(0, 'Good morning!|morning greeting', [472, 190], 'Greet someone early in the day with a friendly expression.');
add(0, 'See you later!|see you later|catch you later|see ya', [538, 169], 'A casual farewell. Direct the SEE sign toward the person you are addressing.', 327);
add(0, 'Thank you, goodbye!|thanks bye|thank you bye', [1198, 425], 'Use to end a conversation politely.', 'jmskDeBVpn0&t=724');
add(0, 'I am Deaf.|im deaf', [1751, 103], 'A way to introduce yourself as Deaf. Use the identity term the person prefers.');
add(1, 'My family', [2154, 1379], 'Use when introducing your family or pointing to a photo.');
add(1, 'My friend', [2154, 462], 'Use when introducing a friend.');
add(2, 'I need water.|i need some water', [1751, 194, 1414], 'State a need for water. NEED and WANT express different intentions.', 249);
add(2, 'Water, please.|some water please', [1414, 527], 'A brief request when ordering a drink.');
add(2, 'Coffee, please.|a coffee please', [2035, 527], 'Ask for coffee when ordering.');
add(2, 'Tea, please.|a tea please', [1177, 527], 'Ask for tea when ordering.');
add(2, 'I am hungry.|im hungry|i feel hungry', [1751, 488], 'Describe hunger in a food context.');
add(2, 'I am thirsty.|im thirsty|i feel thirsty', [1751, 293], 'Tell someone you would like something to drink.');
add(3, 'Where is the bathroom?|where is the restroom|where is the toilet|wheres the bathroom|where is the washroom|bathroom where', [32, 1427], 'Name the place first. Furrow your brows as you ask WHERE.');
add(3, 'Where is my car?|wheres my car', [2154, 428, 1427], 'Ask about your parked car. Lower your brows on WHERE.');
add(4, 'How much is it?|how much does it cost|how much is this|how much|price|cost', [931], 'Ask about price with a questioning expression. Use this for a cost, not a count of items.');
add(5, 'Where is my book?|wheres my book', [2154, 418, 1427], 'Ask about a missing book. Lower your eyebrows during WHERE.', 'nJx-XsxeajQ&t=452');
add(5, 'I am learning ASL.|im learning asl|i am learning american sign language|i am learning sign language', [1751, 170, 493, 1659, 1666], 'Introduce yourself as a learner. The final three letters spell the abbreviation ASL.');
add(5, 'Do you understand?|you understand', [1712, 311], 'Raise your eyebrows and lean forward slightly to ask a yes or no question.', 128);
add(6, 'I need an interpreter.|i need a sign language interpreter', [1751, 194, 1722], 'Request communication support. Ask for a qualified interpreter for healthcare decisions.');
add(6, 'I need a doctor.', [1751, 194, 344], 'Practice requesting a physician. Seek professional help directly for urgent concerns.');
add(6, 'I am sick.|im sick|i feel sick', [1751, 255], 'Describe feeling unwell in general.');
add(7, 'Please stop.|stop please', [527, 544], 'Make a firm request to stop. Match the urgency with your expression.');
add(7, 'I need help.|i need assistance', [1751, 194, 483], 'State a need for help. The direction of HELP can convey who helps whom.');
add(8, 'I am happy.|im happy|i feel happy', [1751, 476], 'Pair the sign with an expression of happiness.');
add(8, 'I am tired.|im tired|i feel tired', [1751, 297], 'Let your shoulders and expression convey tiredness.');
add(8, 'I am sad.|im sad|i feel sad', [1751, 245], 'Let your face reflect the feeling.');
add(8, 'I am fine.|im fine|i am okay|im ok|im okay|i am good', [1751, 455], 'Reply to a casual check-in.', 'nJx-XsxeajQ&t=130');
add(9, 'Where is the church?|wheres the church', [2296, 1427], 'Ask for directions. Furrow your brows on WHERE.');
add(10, 'What time is it?|what is the time|whats the time', [1233, 1425], 'Ask for the current time, with lowered brows.', 'nJx-XsxeajQ&t=301');
add(11, 'Yes, please.|yeah please', [1472, 527], 'Accept an offer politely.', 287);
add(11, 'No, thank you.|no thanks|nah thanks', [512, 1198], 'Decline an offer politely.', 297);
add(11, 'Can you sign that again?|can you repeat that|please repeat|please sign again|please sign that again|again please', [527, 256, 400], 'Ask the person to repeat what they signed.', 118);
add(11, 'Please wait.|wait please', [527, 1405], 'Ask someone to pause for a moment.');
add(11, 'Do you want water?|would you like water|would you like some water', [1712, 1409, 1414], 'Offer water with raised brows and a slight forward lean.');
add(11, 'I understand.', [1751, 311], 'Acknowledge that you understand, with a nod.');
const groups = [[482, 425, 1198, 1325, 198, 1620, 511, 103, 1773, 487], [156, 1379, 1590, 764, 462], [1414, 2035, 1177, 2906, 969, 399, 488, 293], [32, 60, 401, 428, 368, 1427], [424, 2399, 630], [247, 170, 418, 792, 256, 311, 1722], [344, 1759, 343, 489, 255], [483, 544, 3525, 457, 346], [476, 245, 297, 1344, 15, 455, 1860], [2296, 1871, 2116], [1233, 190, 299, 301, 327, 519, 1336, 1216, 461, 459, 603, 641, 635, 1570, 612], [527, 566, 1472, 512, 833, 400, 1405, 261, 472, 1409, 194, 538, 169, 1450, 1425, 1712, 1751, 2154, 919]];
const data = `482 Hello!|hi|hey|hello there|hey there|hi there;Open with a greeting.;↗ Bring a flat hand near your temple, then move it forward and away in a small salute.
425 Goodbye!|bye|bye bye;A wave can be a greeting or a farewell.;↔ Face your palm outward and move the fingers as in the recording.
1198 Thank you!|thanks|thank you very much|thanks a lot|thanks so much|thank you so much|thx;Express appreciation.;↗ Bring the fingertips of your flat hand to your chin, then extend the hand toward the other person.
1325 What’s up?|sup|whats new|wassup;An informal check-in with someone you know.;↑ Bring both bent middle fingers up from your chest with a questioning face.
198 Nice;Describe something pleasant.;→ Slide one flat hand across the other palm.
1620 Meet;Show two people coming together.;→ Bring both raised index fingers toward each other.
511 Name;Use to identify a person or ask what they are called.;↓ Tap one pair of extended index and middle fingers across the other pair.
103 Deaf;Refer to a Deaf person or identity.;↓ Move an index finger from near the ear toward the mouth.
104 Deaf;Another recorded form.;→ Watch how the signer forms the two letters D and F.
1773 Hearing;Refer to a hearing person.;↻ Circle your index finger in front of your mouth.
487 How;Ask about manner or well-being.;↻ Touch the knuckles of two curved hands and roll them forward, opening the palms upward.
156 I love you!|ily|love you;An affectionate expression.;↑ Raise your thumb, index and little finger, with the middle and ring fingers folded and palm facing out.
1379 Family;Refer to relatives or family.;↻ Start with two F hands together and trace a circle until the little fingers meet.
1590 Mother|mom|mum|mama;Refer to a mother.;→ Touch the thumb of a spread hand to your chin.
509 Mother;Another recorded form.;↔ Watch the fingers move while the thumb is near the chin.
764 Father|dad|daddy|papa;Refer to a father.;→ Touch the thumb of a spread hand to your forehead.
452 Father;Another recorded form.;↔ Notice the finger movement near the forehead.
462 Friend|friends;Describe a friendship.;↕ Hook the two index fingers together, then switch their positions.
1414 Water;Ask for or identify water.;→ Form a W with three fingers and tap the index side near your chin.
2035 Coffee;Order or offer coffee.;↻ Circle one fist above the other like a hand grinder.
1177 Tea;Order or offer tea.;↻ Move a pinched hand inside the other curved hand as if steeping tea.
2906 Milk;Refer to milk.;↕ Squeeze both hands into fists and release.
969 Restaurant;Identify a place to eat.;↔ Touch an R hand near each corner of your mouth.
399 Eat|food;Refer to eating.;→ Gather your fingertips and bring them toward your mouth.
488 Hungry|hunger;Describe the feeling of hunger.;↓ Draw a curved hand down the front of your torso.
293 Thirsty|thirst;Describe thirst.;↓ Trace a short line down your throat with your index finger.
32 Bathroom|restroom|toilet|washroom;Ask about a restroom.;↔ Make a T with the thumb between the first two fingers and shake gently.
60 Bus;Refer to public transit.;→ Watch the fingers change between B, U and S.
401 Airplane|plane|flight;Refer to air travel.;↗ Extend the thumb and last two fingers and move forward like a plane.
428 Car|drive;Refer to a car or driving.;↻ Turn two fists as if holding a steering wheel.
368 Train;Refer to rail transportation.;↔ Slide two extended fingers across the other pair like tracks.
1427 Where;Ask about location.;↔ Hold your index finger upright and move it side to side with brows lowered.
424 Buy|purchase|shopping;Talk about buying an item.;→ Move gathered fingers off the opposite upturned palm and forward.
2399 Expensive|pricey;Describe a high price.;↓ Touch gathered fingertips to the other palm and open the hand as it moves away.
630 Cheap|inexpensive;Describe a low price.;↓ Brush a bent hand down the edge of the other upright hand.
931 Price;Ask about cost.;↑ Watch the change in finger position and the questioning face.
247 School|campus;Talk about school.;↓ Clap your flat dominant hand onto the other upturned palm.
170 Learn;Refer to gaining knowledge.;↑ Gather your fingertips from the other palm and bring them to your forehead.
418 Book|textbook;Refer to a book.;↔ Start with palms together and open them like a book with the little fingers touching.
792 Teacher|educator;Identify an educator.;→ Move both hands forward from near your forehead, then lower parallel open hands.
256 Sign|sign language|signing;Refer to signed communication.;↻ Circle both extended index fingers around one another.
311 Understand;Indicate comprehension.;↑ Flick your index finger up from a closed hand near your temple.
1722 Interpreter;Identify someone interpreting between languages.;↻ Watch the hands rotate, then move straight down in parallel.
344 Doctor|physician;Identify a physician.;↓ Tap bent fingertips at your other wrist as if checking a pulse.
573 Doctor;An initialized form.;↓ Tap a D hand against your other wrist.
1759 Hospital|clinic;Refer to a healthcare facility.;↓ Trace a cross on the upper arm using two extended fingers.
343 Nurse;Identify a nurse.;↓ Place two extended fingers on the opposite wrist.
489 Pain|hurt|ache;Describe pain. Location can convey where it hurts.;→ Bring two extended index fingers toward each other.
255 Sick|ill|unwell;Describe illness.;→ Bring bent middle fingers toward the forehead and stomach.
483 Help!|help|assistance;Request or discuss help. Direction depends on the people involved.;↑ Set a fist with thumb up on an open palm and lift both hands.
544 Stop!;Ask someone to halt.;↓ Bring the little-finger edge of one flat hand down onto the other open palm.
3525 Emergency;Identify an urgent situation.;↔ Watch both E hands shake at shoulder height.
457 Fire!|fire;Identify flames.;↑ Alternate the hands upward while wiggling the fingers.
346 Police|police officer;Identify a police officer.;→ Place a C hand near the opposite upper chest like a badge.
476 Happy|glad;Express happiness.;↑ Brush the upper chest upward with relaxed open hands.
245 Sad|unhappy;Express sadness.;↓ Lower open hands in front of your face with a sad expression.
297 Tired|exhausted;Express fatigue.;↓ Let bent hands drop near your chest as your shoulders sink.
1344 Excited|thrilled;Express enthusiasm.;↑ Alternate the middle fingers brushing up the chest.
15 Angry|mad;Express anger.;↑ Lift curved hands outward with a tense expression.
455 Fine|okay|ok|no problem;Respond that things are all right.;→ Tap the thumb of a spread hand against your chest.
3822 Fine;A different recorded form for all right.;→ Watch the spread hand move forward from the chest.
1860 Great!|awesome|amazing|wonderful;Show enthusiasm.;→ Move two open hands forward with a positive expression.
2296 Church;Identify a church or place of worship.;↓ Tap a C hand on the back of the other fist.
1871 God;Refer to God in a religious context.;↓ Bring a flat hand down in front of your face from above.
2116 Bless you!|bless|blessing;Express a blessing.;↘ Watch both hands open and move forward.
1233 Time|clock;Refer to time.;↓ Tap your wrist where a watch would sit.
190 Morning;Refer to the early part of the day.;↑ Lift a palm-up forearm like the rising sun with the opposite hand near the elbow.
299 Today;Refer to the current day.;↓ Lower both Y hands together.
301 Tomorrow;Refer to the next day.;↗ Bring the thumb forward in a short arc from near your cheek.
327 Yesterday;Refer to the previous day.;↖ Move the thumb back along the cheek.
527 Please;Make a polite request.;↻ Rub a flat hand in a circle on your upper chest.
566 Sorry|i am sorry|im sorry|my bad;Apologize.;↻ Circle a closed fist on your chest.
1472 Yes!|yeah|yep|sure;Respond affirmatively.;↕ Nod a closed fist up and down at the wrist.
512 No|nope|nah;Decline or negate.;↓ Close the index and middle fingers against the thumb.
833 Excuse me|pardon me;Politely get attention.;→ Brush the fingers of one hand across the other palm.
400 Again|repeat;Ask for repetition.;↓ Bring curved fingers down into the other palm.
1405 Wait|hold on;Ask someone to pause.;↔ Wiggle the fingers of two open hands facing up.
261 Slow|slowly;Refer to a slower pace.;↓ Draw one hand slowly along the back of the opposite hand.
472 Good|well;Express approval.;↘ Move a flat hand from your chin outward and down.
1409 Want;Express desire.;← Draw both palms toward you while curving the fingers.
194 Need;State necessity.;↓ Bend the index finger and lower the hand at the wrist.
538 See;Refer to vision.;→ Move a V hand forward from near your eye.
169 Later;Refer to a future time.;↻ Watch the L hand turn forward.
1688 Later;Another recorded form.;→ Follow the change in handshape and direction in the clip.
1450 Work|job;Talk about employment or work.;↓ Tap one fist on the back of the opposite wrist.
1425 What;Ask an open question.;↔ Move open palms slightly side to side with lowered brows.
1712 You;Indicate the person being addressed.;→ Point your index finger toward the person you mean.
1751 I|me;Refer to yourself.;← Point to your chest with your index finger.
2154 My|mine;Express possession.;← Place your flat palm against your chest.
919 Your|yours;Indicate possession by the person addressed.;→ Direct an open palm toward the person you mean.`;
const info: Record<number, string[]> = {};
for (const line of data.split('\n')) {
  const [id, ...rest] = line.split(' ');
  info[+id] = rest.join(' ').split(';');
  tips[+id] = info[+id][2];
}
const digits = [519, 1336, 1216, 461, 459, 603, 641, 635, 1570, 612];
digits.forEach((id, i) => {
  tips[id] = ['Raise the index finger.', 'Raise the index and middle fingers.', 'Extend the thumb, index and middle fingers.', 'Extend all fingers except the thumb.', 'Spread all five digits.', 'Touch the thumb and little finger.', 'Touch the thumb and ring finger.', 'Touch the thumb and middle finger.', 'Touch the thumb and index finger.', 'Shake a fist with the thumb raised.'][i];
  info[id] = [gloss(id)[0] + gloss(id).slice(1).toLowerCase() + '|' + (i + 1), 'Count ' + (i + 1) + '. Palm orientation varies by use.'];
});
groups.forEach((group, cat) => group.forEach(id => {
  const [title, usage] = info[id];
  add(cat, title, [id], usage, id === 1325 ? 51 : undefined);
}));
add(2, 'Together', [300], 'Doing something jointly.');
tips[300] = '↻ Keep both fists together and move them in a small circle.';
add(2, 'With', [323], 'Indicate company or accompaniment.');
tips[323] = '→ Bring your two fists together in front of you.';
add(1, 'Two of us|the two of us|both of us', [1341], 'Refer to yourself and one other person.');
tips[1341] = '↔ Rock the K hand between yourself and the other person.';
add(11, 'We|us', [1416], 'Include yourself in a group.');
tips[1416] = '↔ Point at one side of your chest and sweep across to the other.';
add(11, 'Can|able to', [426], 'Express ability or possibility.');
tips[426] = '↓ Lower both closed fists together.';
add(2, 'Breakfast', [50], 'The morning meal.');
tips[50] = '→ Bring a B hand to the mouth as shown.';
add(2, 'Lunch', [181], 'The midday meal.');
tips[181] = '→ Bring an L hand to the mouth as shown.';
add(2, 'Dinner|supper', [108], 'The evening meal.');
tips[108] = '→ Bring a D hand to the mouth as shown.';
add(2, 'Pizza', [904], 'One regional form for pizza.');
tips[904] = '→ Watch the bent fingers and wrist near the mouth.';
add(2, 'More', [508], 'Request an additional amount.');
tips[508] = '↔ Touch the gathered fingertips of both hands together repeatedly.';
add(11, 'Not', [515], 'Negate a statement.');
tips[515] = '→ Move your thumb outward from under the chin with a head shake.';
add(11, 'Like', [498], 'Express a preference for something.');
tips[498] = '→ Draw your hand away from the chest as the thumb and middle finger meet.';
add(1, 'Home', [152], 'Refer to home.');
tips[152] = '↗ Touch gathered fingertips near the mouth and then farther back on the cheek.';
add(11, 'When', [1426], 'Ask about time.');
tips[1426] = '↻ Circle one index finger around the other and bring the tips together.';
add(11, 'Which|which one', [1428], 'Ask someone to choose between options.');
tips[1428] = '↕ Alternate two thumbs-up hands, palms facing each other.';
add(11, 'Who', [1430], 'Ask about a person.');
tips[1430] = '↕ Hold your thumb near your chin and bend your index finger.';
add(11, 'Why', [1431], 'Ask for a reason.');
tips[1431] = '→ Watch how the hand opens near the forehead and moves out.';
add(3, 'Ticket', [610], 'A ticket for travel or admission.');
tips[610] = '↓ Bend two fingers over the edge of the other hand like a ticket punch.';
add(5, 'Write|writing', [1467], 'Refer to writing something down.');
tips[1467] = '→ Move the fingertips across the other palm as if using a pen.';

for (const [noun,id] of [['coffee',2035],['tea',1177],['milk',2906],['pizza',904],['water',1414]] as const) {
  add(2,'I like '+noun+'.',[1751,498,id],'Describe a preference.');
  add(2,'Do you like '+noun+'?',[1712,498,id],'Ask about a preference with raised eyebrows.');
  add(2,'I don’t like '+noun+'.|i do not like '+noun,[1751,515,498,id],'Negative statement. Include a head shake during the negation.');
}

// Practice sets group independent recordings by meaning. They are not
// full-sentence recordings and never receive a verified translation label.
const practice = 'Practice the individual signs. A fluent signer connects them with movement and facial grammar.';
const invitation = 'A casual invitation to share a meal. For a yes/no question, raise your eyebrows and lean forward slightly. The clips show separate signs and do not demonstrate the full question.';
function group(cat:number, phrases:string[], ids:number[], usage=practice) {
  add(cat,[...new Set(phrases)].join('|'),ids,usage);
}
group(2,['Can we eat together?', 'can we have food together','can we have some food together','could we eat together','can we have a meal together','can we grab a bite together','could we have food together','can we get food together','can we grab food together','can we eat together please','can we have something to eat together','can we have a bite together','can we grab a bite','can we share a meal','can we grab something to eat','can we get something to eat together'],[1416,426,399,300],invitation);
const offers=['Do you want to','Would you like to','Want to','Wanna','Do you wanna'];
const invite=(actions:string[])=>offers.flatMap(start=>actions.map(action=>start+' '+action+'?'));
group(2,invite(['eat together','eat with me','grab a bite','grab a bite together','grab some food','grab something to eat','get food together','get something to eat with me','share a meal','grab food','grab a bite with me','have food together','join me for a meal','get some food together','get a bite to eat','grab a bite to eat']),[1712,1409,399,323,1751],invitation);
group(2,["Let’s eat together!","lets have food together","lets get something to eat","lets grab a bite","lets go eat","lets grab some food","lets have a meal together","lets get food","lets grab a bite together"],[1341,399,300],'A suggestion for you and one other person. TWO-OF-US specifically includes two people. '+practice);
for(const [meal,id] of [['breakfast',50],['lunch',181],['dinner',108]] as const){
  group(2,invite(['have '+meal+' with me','eat '+meal+' with me','join me for '+meal,'grab '+meal,'get '+meal+' together','have '+meal+' together','grab '+meal+' together','eat '+meal+' together']),[1712,1409,id,323,1751],invitation);
  group(2,['Can we have '+meal+' together?','can we grab '+meal,'can we eat '+meal+' together','could we have '+meal+' together','can we get '+meal+' together'],[1416,426,id,300],invitation);
  group(2,['Let’s have '+meal+' together!','lets grab '+meal,'lets eat '+meal+' together','lets get '+meal+' together'],[1341,id,300],'A meal suggestion for two people. '+practice);
}
const yesNo='A yes/no question. Raise your eyebrows and lean forward slightly. '+practice;
for(const [item,id] of [['water',1414],['coffee',2035],['tea',1177],['milk',2906],['pizza',904]] as const) {
  const sizes=['','some ',...(['tea','coffee'].includes(item)?['a ','a cup of ']:['water','milk'].includes(item)?['a glass of ']:[])];
  const variations=(starts:string[])=>starts.flatMap(s=>sizes.map(q=>s+q+item));
  group(2,['I want '+item+'.',...variations(['i want ','i would like ',"i'd like "])],[1751,1409,id],'Express a preference. '+practice);
  if(id!==1414)group(2,['I need '+item+'.',...variations(['i need '])],[1751,194,id]);
  if(id!==1414)group(2,['Do you want '+item+'?',...variations(['do you want ','would you like ','want '])],[1712,1409,id],yesNo);
  group(2,['Do you need '+item+'?',...variations(['do you need ','need '])],[1712,194,id],yesNo);
  group(2,['More '+item+', please.', 'please more '+item,'some more '+item+' please'],[508,id,527]);
  group(2,['I don’t want '+item+'.','i do not want '+item,'i dont want any '+item],[1751,515,1409,id],'Use a head shake with the negation of WANT. '+practice);
  group(2,['I don’t need '+item+'.','i do not need '+item,'i dont need any '+item],[1751,515,194,id],'Use a head shake with the negation of NEED. '+practice);
  const polite=[...variations(['can i have ','can i get ','could i get ','could i have ','may i have ','please can i have ','please may i have '])].flatMap(s=>[s,s+' please']);
  const current=catalog.find(e=>e.ids[0]===id&&e.ids[1]===527);
  if(current)current.aliases.push(...polite);
  else group(2,[item[0].toUpperCase()+item.slice(1)+', please.',...polite],[id,527],'A polite request for '+item+'.');
}
for(const [name,id,cat] of [['restaurant',969,2],['school',247,5],['hospital',1759,6],['bus',60,3],['train',368,3],['car',428,3],['book',418,5]] as const) {
  group(cat,['Where is the '+name+'?', 'wheres the '+name,'where can i find the '+name,'can you tell me where the '+name+' is','do you know where the '+name+' is'],[id,1427],'Ask where to find the '+name+'. Lower your brows for WHERE.');
}
for (const [emotion,id] of [['happy',476],['sad',245],['angry',15],['tired',297],['hungry',488],['thirsty',293],['sick',255]] as const) {
  group([488,293].includes(id)?2:id===255?6:8,['Are you '+emotion+'?', 'are you feeling '+emotion,'do you feel '+emotion, 'you '+emotion+'?'],[1712,id],yesNo);
  group(8,['I feel '+emotion+' today.', 'im '+emotion+' today','today i am '+emotion,'today i feel '+emotion],[299,1751,id],'Start with the time, then describe how you feel.');
}
group(11,['I don’t understand.','i do not understand','i dont get it'],[1751,515,311],'A negative statement. Shake your head while negating UNDERSTAND. The individual clips do not show continuous negation.');
group(11,['Please sign slowly.','please sign slower','can you sign slower','could you sign more slowly','can you sign slowly please','please slow down your signing'],[527,256,261]);
group(11,['Can you write that down?','please write it down','could you write that down for me','please write that down','can you write it down','write it down please'],[527,1467],'A request for written communication.');
group(11,['Do you need help?','do you need assistance','need any help','do you need any help','need help?'],[1712,194,483],yesNo);
group(2,['I want to eat.', 'i wanna eat','id like to eat','i would like to eat'],[1751,1409,399]);
group(2,['Do you want to eat?', 'wanna eat','do you wanna eat','would you like to eat','want to eat'],[1712,1409,399],yesNo);
group(2,['I need to eat.', 'i need food','i need some food'],[1751,194,399]);
group(3,['I need a ticket.'],[1751,194,610]);
group(11,['Which one do you want?','which do you want','which one would you like'],[1712,1409,1428],'Ask someone to choose from a set. Lower your brows on WHICH.');
group(5,['Can you sign?','do you know how to sign'],[1712,426,256],yesNo);
group(0,['See you tomorrow!','see ya tomorrow','ill see you tomorrow'],[538,1712,301],'A farewell when you expect to meet again tomorrow.');
for(const [target,more] of Object.entries({
  'How are you?':['how have you been','how are ya','hows it going','howre you','how you doing','how is everything','how are things going'],
  'Hello, how are you?':['hey how are you doing','hi hows it going','hello hows it going','hey how are you','hi how are ya'],
  'Nice to meet you!':['its nice to meet you','great to meet you','glad to meet you','nice meeting you'],
  'Thank you!':['many thanks','thanks a bunch','thanks so much','thanks a ton','thank u','ty','much appreciated','thanks very much'],
  'Where is the bathroom?':['where can i find the restroom','wheres the restroom','where can i find a bathroom','wheres the toilet','can you tell me where the bathroom is'],
  'I am learning ASL.':['im learning sign language','im learning american sign language','i am studying asl','im studying asl'],
  'Can you sign that again?':['can you please repeat that','could you repeat that','please repeat that','can you say that again in sign language','could you sign that again','can you repeat that please']
}))catalog.find(e=>e.title===target)!.aliases.push(...more);
group(2,["Let’s eat!","lets have something to eat"],[1416,399],'Suggest eating as a group. '+practice);
group(1,['I am home.','im at home','i am at home'],[1751,152],'Say that you are at home.');
group(1,['Are you home?','are you at home'],[1712,152],yesNo);
group(8,['I am angry.','im angry','i feel angry'],[1751,15],'Use a facial expression that matches your feeling.');
group(8,['I am excited.','im excited','i feel excited'],[1751,1344],'Let your expression reflect your excitement.');
group(2,['I am hungry and thirsty.','im hungry and thirsty'],[1751,488,293],'Practice describing both feelings. '+practice);
group(2,['I am not hungry.','im not hungry'],[1751,515,488],'Use a head shake with the negative statement. '+practice);
group(2,['I am not thirsty.','im not thirsty'],[1751,515,293],'Use a head shake with the negative statement. '+practice);
for(const [day,id] of [['today',299],['tomorrow',301]] as const) {
  for (const meal of ['breakfast','lunch','dinner','a meal']) {
    const base=catalog.find(e=>e.title==='Can we '+(meal==='a meal'?'eat':'have '+meal)+' together?')!;
    group(2,['Can we have '+meal+' together '+day+'?', 'can we eat '+meal+' together '+day, ...(meal==='a meal'?['can we have food together '+day,'can we eat together '+day]:[])],[id,...base.ids],invitation);
  }
}
add(11,'Think|thinking|thought', [398], 'Refer to thinking or a thought.');
tips[398]='→ Bring your extended index finger to your forehead as shown.';
const thoughts='Ask what someone is thinking about. Use a questioning expression with brows drawn together. The separate recordings do not show facial grammar across the whole question.';
const thoughtForms=['what is on your mind','what is in your mind','whats on your mind','whats in your mind','what are you thinking about','what are you thinking of','what are you thinking','what is going through your mind'];
group(11,['What’s on your mind today?',...thoughtForms.map(s=>s+' today'),...thoughtForms.map(s=>'today '+s)],[299,1712,398,1425],thoughts);
group(11,['What’s on your mind?',...thoughtForms],[1712,398,1425],thoughts);
const abc = 'Thumb rests beside a closed fist.|Four fingers upright together, thumb folded across the palm.|Curve all fingers and thumb into a C.|Index up, other fingertips gathered at the thumb.|Bend the fingertips toward the folded thumb.|Join index and thumb, three fingers extended.|Extend index and thumb sideways in parallel.|Extend index and middle fingers together sideways.|Extend only the little finger.|Trace a J with the little finger.|Spread index and middle fingers with the thumb between them.|Make a right angle with index and thumb.|Tuck the thumb beneath three fingers.|Tuck the thumb beneath two fingers.|Curve the fingers to touch the thumb.|Turn a K hand downward.|Point the index and thumb downward in parallel.|Cross the middle and index fingers.|Fold the thumb across the front of a fist.|Place the thumb between the index and middle fingers.|Extend index and middle fingers together.|Separate the raised index and middle fingers.|Spread index, middle and ring fingers.|Hook the index finger.|Extend the thumb and little finger.|Trace a Z with the index finger.';
abc.split('|').forEach((tip, i) => tips[letters[i]] = tip);
const senses:Record<number,string>={
  65:'Making a phone call.',
  585:'A category or group.',
  87:'The action of shutting something.',
  432:'A low temperature.',
  485:'A high temperature.',
  520:'The action of opening something.',
  671:'Parking a vehicle.',
  526:'Playing for fun.',
  839:'Practicing a skill or rehearsing.',
  316:'Washing or rinsing something.'
};
for(const word of vocabulary){
  const usage=senses[word.id]??word.en+' · ASL Signbank recording';
  add(word.cat,[word.en,...word.aliases].join('|'),[word.id],usage);
  tips[word.id]=usage+' Replay slowly to check the handshape, palm direction and movement.';
}
add(7,'Can you help me?|Could you help me',[1712, 426, 483, 1751],'Ask someone for help.');
add(7,'Please help me.|Help me please',[527, 483, 1751],'Ask for help politely.');
add(11,'I am ready.',[1751, 33],'Say you are ready.');
add(11,'Are you ready?',[1712, 33],'Ask whether someone is ready.');
add(11,'I am not ready.|I’m not ready',[1751, 515, 33],'Practice saying that you are not ready yet.');
add(5,'I like reading.',[1751, 498, 341],'Talk about reading for pleasure.');
add(5,'My homework',[2154, 2937],'Talk about a school assignment.');
add(5,'My computer',[2154, 823],'Identify your own computer.');
add(5,'Where is my computer?',[2154, 823, 1427],'Ask about the location of your computer.');
add(5,'I need a book.',[1751, 194, 418],'Ask for a book.');
add(1,'My parents',[2154, 696],'Introduce your parents.');
add(1,'My daughter',[2154, 1211],'Introduce your daughter.');
add(1,'My grandmother',[2154, 1862],'Introduce a grandmother.');
add(1,'My grandfather',[2154, 1863],'Introduce a grandfather.');
add(6,'I need medicine.',[1751, 194, 1621],'Practice vocabulary about medicine.');
add(6,'I am a nurse.',[1751, 343],'Introduce yourself as a nurse.');
add(6,'I am a doctor.',[1751, 344],'Introduce yourself as a doctor.');
add(11,'I like music.',[1751, 498, 1584],'Describe a preference.');
add(11,'Do you like music?',[1712, 498, 1584],'Ask about a preference.');
add(11,'I don’t like music.|I do not like music',[1751, 515, 498, 1584],'Express a dislike.');
add(11,'I like movies.',[1751, 498, 590],'Describe a preference.');
add(11,'Do you like movies?',[1712, 498, 590],'Ask about a preference.');
add(11,'I don’t like movies.|I do not like movies',[1751, 515, 498, 590],'Express a dislike.');
add(2,'I like chocolate.',[1751, 498, 77],'Describe a preference.');
add(2,'Do you like chocolate?',[1712, 498, 77],'Ask about a preference.');
add(2,'I don’t like chocolate.|I do not like chocolate',[1751, 515, 498, 77],'Express a dislike.');
add(2,'I like cheese.',[1751, 498, 430],'Describe a preference.');
add(2,'Do you like cheese?',[1712, 498, 430],'Ask about a preference.');
add(2,'I don’t like cheese.|I do not like cheese',[1751, 515, 498, 430],'Express a dislike.');
add(2,'I like fish.',[1751, 498, 387],'Describe a preference.');
add(2,'Do you like fish?',[1712, 498, 387],'Ask about a preference.');
add(2,'I don’t like fish.|I do not like fish',[1751, 515, 498, 387],'Express a dislike.');

export function normalize(value: string) {
  return value.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s!?.,-]/g, x => ' ' + x + ' ').replace(/[!?.,-]/g, ' ').trim().replace(/\s+/g, ' ').replace(/\b(im|i m)\b/g, 'i am').replace(/\bwhats\b/g, 'what is').replace(/\bwheres\b/g, 'where is');
}
const lookup = new Map<string, Entry>();
catalog.forEach(e => [e.title, ...e.aliases].forEach(a => lookup.set(normalize(a), e)));
export function spell(word: string): Entry | null {
  if (!/^[a-z]{1,24}$/i.test(word)) return null;
  return {
    title: word.toUpperCase(),
    cat: 5,
    ids: [...word.toUpperCase()].map(c => letters[c.charCodeAt(0) - 65]),
    usage: 'Letter practice with separate recordings. Fluent fingerspelling uses connected motion and distinct cues for repeated letters.',
    aliases: [],
    spell: true
  };
}
export function match(value: string): Entry | null {
  if(hasHan(value)){
    const title=englishFor(value);
    if(title)return lookup.get(normalize(title))??null;
    const intro=value.trim().match(/^(?:我叫|我的名字是)\s*([a-z]{1,24})[。.!！]?$/i);
    if(intro)return match('My name is '+intro[1]);
    return null;
  }
  const direct = lookup.get(normalize(value));
  if (direct) return direct;
  const name = value.trim().match(/^my name is ([a-z]{1,24})[.!]?$/i);
  if (name) return {
    ...spell(name[1])!,
    title: 'My name is ' + name[1],
    ids: [2154, 511, ...spell(name[1])!.ids],
    usage: 'Introduce yourself with MY NAME and fingerspell your name. These are individual letter examples.'
  };
  const fs = value.trim().match(/^(?:spell|fingerspell) ([a-z]{1,24})[.!]?$/i);
  if (fs) return spell(fs[1]);
  return null;
}
