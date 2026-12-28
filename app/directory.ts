import type {Institutional} from './lessons';

export function destination(lang:Institutional, ref:string) {
  if(lang==='dgs' && /^\d+\.html#(?:reading\d+|compounds)$/.test(ref))
    return 'https://www.sign-lang.uni-hamburg.de/korpusdict/bags/bag'+ref;
  if(lang==='ksl' && /^(CTE|SPE)\d+$/.test(ref))
    return 'https://sldict.korean.go.kr/front/sign/signContentsView.do?origin_no='+ref.slice(3)+'&top_category='+ref.slice(0,3);
  throw new Error('Unrecognized dictionary reference');
}

const key=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/ß/g,'ss')
  .replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue')
  .replace(/([가-힣])\s+(?=[가-힣])/gu,'$1').replace(/\s+/g,' ').trim().replace(/[.!?。！？]+$/u,'').trim();
export function prepare(rows:string[][]){
  return rows.map(([label,ref])=>{
    const text=key(label);
    const terms=text.split(/[,，]/).map(term=>term.replace(/\s*[[(].*?[\])]/g,'').trim()).filter(Boolean);
    return {label,ref,text,terms};
  });
}
export type Index=ReturnType<typeof prepare>;

export function lookup(rows:Index,query:string){
  const q=key(query);
  if(!q)return query.trim()?[]:rows;
  const exact:Index=[],prefix:Index=[],other:Index=[];
  for(const row of rows){
    if(row.text===q||row.terms.includes(q))exact.push(row);
    else if(row.text.startsWith(q)||row.terms.some(t=>t.startsWith(q)))prefix.push(row);
    else if(row.text.includes(q))other.push(row);
  }
  return exact.concat(prefix,other);
}

// Suggest exact dictionary terms separately, without implying sentence equivalence.
export function vocabulary(rows:Index,query:string){
  const words=new Set(query.match(/[\p{L}\p{M}]+/gu)?.map(key));
  if(words.size<2)return [];
  const matches=new Set<string>();
  for(const row of rows){
    for(const term of row.terms)if(words.has(term))matches.add(term);
  }
  return [...new Set(query.match(/[\p{L}\p{M}]+/gu))].filter(word=>matches.has(key(word)));
}
