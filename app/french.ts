import vocabulary from './asl-vocabulary.json';
import type { Part } from './passage';
import {localSigns,phraseKey,sentences} from './localSigns';

// Match the entire French expression before asking each target's own catalog
// for a recording. Keep the original French on screen and in shared links.
const english=new Map<string,string>();
const french=new Map<string,string>();
function add(en:string,...forms:string[]){
  for(const form of forms)english.set(phraseKey(form),en);
  if(!french.has(phraseKey(en)))french.set(phraseKey(en),forms[0]);
}
for(const word of vocabulary)add(word.en,word.fr);
for(const e of [...localSigns.lsf.catalog,...localSigns.auslan.catalog])add(e.title,e.fr);
add('Hello','Bonjour','Salut','Coucou');
add('Goodbye','Au revoir','À plus');
add('Thank you','Merci','Merci beaucoup','Merci bien');
add('Please','S’il vous plaît','S’il te plaît','S il vous plait','S il te plait','SVP');
add('Sorry','Pardon','Désolé','Désolée','Je suis désolé','Je suis désolée','Excusez-moi','Excuse-moi');
add('How are you?','Comment ça va ?','Comment vas-tu ?','Comment allez-vous ?','Ça va ?','Ca va','Comment ca va');
add('Hello, how are you?','Bonjour, comment allez-vous ?','Bonjour, comment vas-tu ?','Salut, ça va ?','Bonjour ça va');
add('Good evening','Bonsoir');
add('Good night','Bonne nuit');
add('See you soon','À bientôt','A bientot');
add("You're welcome",'De rien','Je vous en prie','Je t’en prie');
add('Nice to meet you!','Enchanté','Enchantée','Ravi de vous rencontrer','Ravie de vous rencontrer');
add('What is your name?','Comment vous appelez-vous ?','Comment tu t’appelles ?','Comment t’appelles-tu ?','Quel est ton nom ?');
add('I love you','Je t’aime','Je vous aime');
add('I miss you','Tu me manques');
add('I am hungry','J’ai faim');
add('I am thirsty','J’ai soif');
add('I am tired','Je suis fatigué','Je suis fatiguée');
add('I am happy','Je suis content','Je suis contente','Je suis heureux','Je suis heureuse');
add('I am a student','Je suis étudiant','Je suis étudiante','Je suis élève');
add('I am deaf','Je suis sourd','Je suis sourde');
add('I need water','J’ai besoin d’eau');
add('I need a doctor','J’ai besoin d’un médecin');
add('Can you help me?','Pouvez-vous m’aider ?','Peux-tu m’aider ?');
add('Can you repeat that?','Pouvez-vous répéter ?','Peux-tu répéter ?');
add('I do not understand','Je ne comprends pas');
add('I understand','Je comprends');
add('I agree','Je suis d’accord');
add('Where is the toilet?','Où sont les toilettes ?');
add('What time is it?','Quelle heure est-il ?');
add('Can we eat together?','Peut-on manger ensemble ?','On peut manger ensemble ?');
add('Water','De l’eau','L’eau');
add('Water, please','De l’eau s’il vous plaît','De l’eau s’il te plaît','De l’eau svp');
add('Coffee, please','Un café s’il vous plaît','Un café s’il te plaît','Un café svp');
add('Tea, please','Un thé s’il vous plaît','Un thé s’il te plaît','Un thé svp');
add('Sister','Sœur','Soeur');
add('Friend','Ami','Amie');
add('Father','Père','Papa');
add('Mother','Mère','Maman');
add('Happy birthday','Joyeux anniversaire','Bon anniversaire');
add('Help','Aide','Au secours');
add('I need help','J’ai besoin d’aide');
add('Please help me','Aidez-moi s’il vous plaît','Aide-moi s’il te plaît');
add('Do you need help?','Avez-vous besoin d’aide ?','As-tu besoin d’aide ?');
add('Do you understand?','Comprenez-vous ?','Tu comprends ?','Vous comprenez ?');
add('Please wait','Attendez s’il vous plaît','Attends s’il te plaît');
add('See you tomorrow','À demain','A demain');
add('I am a teacher','Je suis professeur','Je suis enseignant','Je suis enseignante');
add('I am not hungry','Je n’ai pas faim');
add('I am not thirsty','Je n’ai pas soif');
add('Sign language','Langue des signes','La langue des signes');
add('American Sign Language','Langue des signes américaine','ASL');
add('Chinese Sign Language','Langue des signes chinoise','CSL');
add('British Sign Language','Langue des signes britannique','BSL');
add('I am learning ASL','J’apprends la langue des signes américaine','J’apprends l’ASL');
add('I am learning BSL','J’apprends la langue des signes britannique','J’apprends la BSL');
add('I am learning Chinese Sign Language','J’apprends la langue des signes chinoise','J’apprends la CSL');
add('I am learning Auslan','J’apprends l’Auslan');
for(const [drink,article,negative,definite] of [
  ['water','de l’eau','d’eau','l’eau'],
  ['tea','du thé','de thé','le thé'],
  ['coffee','du café','de café','le café']
]){
  const serving=drink==='water'?'un verre d’eau':drink==='tea'?'un thé':'un café';
  add('I want '+drink,'Je veux '+article,'Je voudrais '+article,'Je voudrais '+serving,'Je veux '+serving,'J’aimerais '+serving);
  add('Do you want '+drink+'?','Veux-tu '+article,'Voulez-vous '+article,'Voulez-vous '+serving,'Tu veux '+serving);
  add('I need '+drink,'J’ai besoin '+negative);
  add('Do you need '+drink+'?','Avez-vous besoin '+negative,'As-tu besoin '+negative);
  add('I do not want '+drink,'Je ne veux pas '+negative);
  add('I do not need '+drink,'Je n’ai pas besoin '+negative);
  add('I like '+drink,'J’aime '+definite);
  add('Do you like '+drink+'?','Aimes-tu '+definite,'Aimez-vous '+definite);
  add('I do not like '+drink,'Je n’aime pas '+definite);
}
add('Hello','Allô','Allo','Bien le bonjour');
add('How are you?','Ça roule ?','Comment ça se passe ?','Comment tu vas ?','Tu vas bien ?','Vous allez bien ?');
add('Thank you','Merci infiniment','Merci mille fois','Mille mercis','Un grand merci','Merci à toi','Merci à vous');
add('Goodbye','À la prochaine');
add('Can you repeat that?','Tu peux répéter ?','Vous pouvez répéter ?','Pourriez-vous répéter ?','Pouvez-vous répéter s’il vous plaît ?');
add('I don’t understand','Je ne comprends pas','Je comprends pas','Je ne saisis pas','Je n’ai pas compris');
add('Can you help me?','Tu peux m’aider ?','Vous pouvez m’aider ?','Pourriez-vous m’aider ?','Peux-tu me donner un coup de main ?');
add('I need help','J’ai besoin d’un coup de main');
add('I am tired','Je suis épuisé','Je suis épuisée','Je suis crevé','Je suis crevée');
add('I am sad','Je me sens triste');
add('I am happy','Je suis ravi','Je suis ravie');
add('I am ready','Je suis prêt','Je suis prête');
add('I am not ready','Je ne suis pas prêt','Je ne suis pas prête');
add('Are you ready?','Tu es prêt ?','Tu es prête ?','Êtes-vous prêt ?','Êtes-vous prête ?');
add('I am a doctor','Je suis médecin');
add('I am a nurse','Je suis infirmier','Je suis infirmière');
add('I like reading','J’aime lire','J’aime la lecture');
add('I know','Je sais');
add('I don’t know','Je ne sais pas','Je sais pas');
add('Do you know?','Tu sais ?','Vous savez ?');
add('My parents','Mes parents');
add('My homework','Mes devoirs');
add('My computer','Mon ordinateur');
add('My grandmother','Ma grand-mère');
add('My grandfather','Mon grand-père');
add('My friend','Mon ami','Mon amie');
add('I need a book','J’ai besoin d’un livre');
add('I need a taxi','J’ai besoin d’un taxi');
add('I need a ticket','J’ai besoin d’un billet');
add('I need an interpreter','J’ai besoin d’un interprète');
add('I need medicine','J’ai besoin de médicaments');
add('Can we eat together?','On peut manger ensemble ?','Est-ce qu’on peut manger ensemble ?','Est-ce qu’on peut prendre un repas ensemble ?');
add('Can we have lunch together?','On peut déjeuner ensemble ?','Peut-on déjeuner ensemble ?');
add('Can we have dinner together?','On peut dîner ensemble ?','Peut-on dîner ensemble ?');
add('What’s on your mind today?','À quoi tu penses aujourd’hui ?','À quoi pensez-vous aujourd’hui ?');
add('Where is the toilet?','Où se trouvent les toilettes ?','Les toilettes sont où ?');
add('Where is the train station?','Où se trouve la gare ?','La gare est où ?');
add('Grandmother','Mamie','Grand-maman');
add('Grandfather','Papi','Papy','Grand-papa');
add('Baby','Nourrisson');
add('Nurse','Infirmière');
add('Student','Étudiant','Étudiante');
add('Teacher','Enseignant','Enseignante');
add('Scared','Effrayée');
add('Happy','Heureux','Heureuse','Contente');
for(const [drink,serving] of [['water','un verre d’eau'],['tea','une tasse de thé'],['coffee','une tasse de café'],['milk','un verre de lait']]){
  for(const item of drink==='tea'||drink==='coffee'?[serving,drink==='tea'?'un thé':'un café']:[serving]){
    add(drink+', please',item+' svp',item+' s’il vous plaît',item+' s’il te plaît',
      'Je voudrais '+item+' s’il vous plaît','Je voudrais '+item+' svp','Est-ce que je peux avoir '+item,
      'Puis-je avoir '+item,'Puis-je avoir '+item+' s’il vous plaît','Je peux avoir '+item+' s’il vous plaît');
    add('I want '+drink,'J’aimerais '+item,'Je voudrais '+item);
    add('Do you want '+drink+'?','Tu veux '+item,'Vous voulez '+item,'Voudriez-vous '+item);
  }
}
for(const [thing,article] of [['movies','les films'],['music','la musique'],['chocolate','le chocolat'],['cheese','le fromage'],['fish','le poisson'],['milk','le lait']]){
  add('I like '+thing,'J’aime '+article);
  add('I do not like '+thing,'Je n’aime pas '+article);
  add('Do you like '+thing+'?','Tu aimes '+article,'Vous aimez '+article);
}
add('One','Un','Une');
add('Two','Deux');
add('Three','Trois');
add('Yes','Oui');
add('No','Non');
export const frenchLabel=(title:string)=>french.get(phraseKey(title));
export const englishLabel=(text:string)=>english.get(phraseKey(text));
export function frenchPassage(input:string,resolve:(text:string)=>Part[]):Part[]{
  function part(text:string):Part {
    const meaning=englishLabel(text);
    if(!meaning)return {text,entry:null};
    const result=resolve(meaning);
    if(result.length!==1||result[0].missing?.length||result[0].entry?.gap)return {text,entry:null};
    return {...result[0],text};
  }
  return sentences(input).flatMap(text=>{
    if(!englishLabel(text)&&text.includes(',')){
      const pieces=text.split(',').map(s=>part(s.trim()));
      if(pieces.every(p=>p.entry))return pieces;
    }
    return [part(text)];
  });
}
