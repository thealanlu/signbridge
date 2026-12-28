export type IndexLanguage='bsl'|'lsf';
export type LinkRow={label:string;term:string;path:string};
const normalize=(value:string)=>value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/[^\p{L}\d]+/gu,' ').trim();

export function makeIndex(rows:(string|string[])[]){
  return rows.map(row=>{
    const [path,label]=typeof row==='string'?[encodeURIComponent(row),row]:row;
    return {path,label,term:normalize(label)};
  });
}
export function providerUrl(lang:IndexLanguage,path:string){
  return (lang==='lsf'?'https://dico.elix-lsf.fr/dictionnaire/':'https://www.signbsl.com/sign/')+path;
}
export function findLinks(index:LinkRow[],query:string){
  const term=normalize(query);
  if(!term)return query.trim()?[]:index;
  const exact:LinkRow[]=[],prefix:LinkRow[]=[],related:LinkRow[]=[];
  for(const row of index){
    if(row.term===term)exact.push(row);
    else if(row.term.startsWith(term))prefix.push(row);
    else if(term.length>=3&&row.term.includes(term))related.push(row);
  }
  return exact.concat(prefix,related);
}
