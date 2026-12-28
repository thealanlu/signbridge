import {translatePassage,pending} from '../app/translator';
const prompts=['Hello','Thank you','What is your name?','I am learning sign language','Can you repeat that?','Can we have food together?', "What's on your mind today?",'Where is the nearest bus stop?', 'Can you help me find my keys?', 'My phone battery is almost dead.', 'I forgot my homework at home.', 'Could you please speak more slowly?', 'Can we meet at the library after school?', 'I need to change my appointment.', 'The train was delayed because of the rain.', 'Do you have any vegetarian options?', 'My sister is visiting next weekend.', 'I will call you when I get home.', 'I do not want coffee today.', 'How much does this cost?'];

for(const target of ['asl','csl','bsl','lsf','auslan'] as const){
  const misses=prompts.filter(text=>{
    const parts=translatePassage(text,'en',target);
    return !parts.length||!parts.every(({entry,missing})=>entry&&!entry.gap&&!pending(entry)&&
      !missing?.length&&!entry.spell&&!entry.plan?.spans.some(span=>span.spelled));
  });
  console.log(target,prompts.length-misses.length,'of',prompts.length, 'unresolved',misses);
}
