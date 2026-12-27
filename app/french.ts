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
