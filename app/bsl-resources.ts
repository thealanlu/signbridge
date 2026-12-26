import numberPages from './bsl-numbers.json';

export const numberSources:Record<string,string>=numberPages;
export function bslBase(){
  return typeof window!=='undefined'&&location.protocol==='file:'?'https://thealanlu.github.io/signbridge':process.env.NEXT_PUBLIC_BASE_PATH||'';
}

// Related topic lessons linked by BID Services in its BSL dictionary.
// A lesson is a separate resource, never an exact match for a query.
const lessons=[
  ['Greetings and introductions','b3MbQ2XQHiY','hello how-are-you what-is-your-name nice-to-meet-you good-morning good-evening good-afternoon good-night see-you-later see-you-tomorrow thank-you youre-welcome goodbye welcome please sorry excuse-me my-name-is where-are-you-from name'],
  ['Numbers','PdyzaycPOi4','zero '+Object.keys(numberPages).join(' ')],
  ['Family','JkW-EMhWUt8','family mother mum father dad brother sister son daughter baby child children wife husband grandmother grandfather'],
  ['People','xn8lQolHcnk','friend student teacher nurse doctor interpreter'],
  ['Food','YDtSPlXUVV8','food sandwich chicken rice bread egg cheese cake sugar chocolate meat pizza eat restaurant hungry'],
  ['Fruit','c_tEyUmDfqU','apple banana fruit'],
  ['Drinks','RR8HhYuBGGA','tea coffee water juice milk beer drink thirsty'],
  ['Meals','x6OYg6uCrCo','dinner lunch breakfast'],
  ['Transport','2DQ7K7jCzQs','train-station taxi car bus bicycle train plane airport underground travel station ticket'],
  ['Health','vYzS8ceFNtE','hospital ill pain medicine patient ambulance'],
  ['Question words','Ar-mPVrkKKo','what when where who why which'],
  ['Asking how','rXIngjwJNmo','how how-old-are-you how-many how-much'],
  ['Colours','GxjlaSiJppg','red blue green yellow black white'],
  ['Days of the week','E2JSiy0Zbd8','monday tuesday wednesday thursday friday saturday sunday weekend'],
  ['Time','OSbNd0v0Ewc','today tomorrow yesterday time now night week day month morning afternoon evening year'],
  ['Weather','DE9YuPNboOo','weather rain sun snow hot cold warm'],
  ['Pets','wWL5sdZbRcM','dog cat']
];
export function lessonFor(slug:string,spell:boolean){
  if(spell)return ['Fingerspelling','M6rVogIS69M'];
  return lessons.find(row=>row[2].split(' ').includes(slug));
}
