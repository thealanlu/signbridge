import { catalog, match, normalize, type Entry } from './catalog';

export const limit = 20000;
export type Part = { guidance?:string; text: string; entry: Entry | null; choices?: Entry[]; missing?:string[]; blocked?:boolean };

// Do not pull out a matching clause inside an unsupported sentence. In
// particular a dropped negative or conditional can reverse the meaning.
function clauses(text: string): Part[] {
  const entry = match(text);
  if (entry) return [{ text, entry }];
  const pieces = text.split(/[，、]|,\s*|\s+and\s+/i);
  if (pieces.length > 1 && pieces.length <= 8) {
    const parts = pieces.map(s => ({ text: s.trim(), entry: match(s) }));
    if (parts.every(p => p.entry && (p.entry.ids.length > 1 || [482,425,1198,1325].includes(p.entry.ids[0])))) return parts;
  }
  // Unpunctuated dictation can contain multiple complete phrases. Accept
  // only lossless partitions of known phrases, never a string of single words.
  if (!/[.,!?]/.test(text)) {
    const tokens=text.split(/\s+/);
    if(tokens.length>2 && tokens.length<=1500) {
      const parts:Part[]=[];
      let start=0;
      while(start<tokens.length){
        let end=Math.min(tokens.length,start+12);
        for(;end>start;end--){
          const segment=tokens.slice(start,end).join(' ');
          const part=match(segment);
          if(part && (part.ids.length>1 && !part.spell || [482,425,1198].includes(part.ids[0]))) {
            parts.push({text:segment,entry:part});
            break;
          }
        }
        if(end===start)break;
        start=end;
      }
      if(start===tokens.length && parts.length>1)return parts;
    }
  }
  return [{ text, entry: null }];
}

export function passage(input: string): Part[] {
  const parts: Part[] = [];
  for (const line of input.trim().split(/[\r\n;；]+|(?<=[。！？])\s*/u)) {
    // Split on sentence boundaries even when the next sentence starts
    // lowercase. Keep decimals, common honorifics and initials intact.
    const chunks = line.split(/(?<=[.!?])\s+/);
    let prefix = '';
    for (let i=0;i<chunks.length;i++) {
      const text=(prefix+chunks[i]).trim();
      prefix='';
      if (!text) continue;
      if (i+1<chunks.length && /\b(?:mr|mrs|ms|dr|prof|st|[A-Z]|e\.g|i\.e)\.$/.test(text.replace(/\b(Mr|Mrs|Ms|Dr|Prof|St)\./g,m=>m.toLowerCase()))) {
        prefix=text+' ';
      } else parts.push(...clauses(text));
    }
  }
  return parts;
}

const words = new Map<string, Entry>();
for (const e of catalog) {
  if (e.ids.length===1) for (const term of [e.title,...e.aliases]) {
    const key=normalize(term);
    if (/^[a-z]+$/.test(key)) words.set(key,e);
  }
}
export function vocabulary(text:string) {
  // Keep repetitions and pronouns in the vocabulary playlist. Expand
  // negative contractions so that NOT is never mistaken for a positive.
  const tokens=normalize(text).replace(/\b(?:dont|doesnt|didnt|isnt|arent|wasnt|werent|wont|wouldnt|shouldnt|havent|hasnt|hadnt)\b/g,'not')
    .replace(/\b(?:cant|cannot|couldnt)\b/g,'can not').match(/[\p{L}\p{N}]+/gu) || [];
  return tokens.filter(t=>!['am','is','was','the','of','are','a','an','and','to','at','it','for','from','do','does','did','be','on','in','or','that','this'].includes(t))
    .map(word=>({word,entry:words.get(word)}));
}
