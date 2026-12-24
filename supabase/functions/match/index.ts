// Deploy only where Supabase's built-in inference runtime is enabled.
import titles from './titles.json' with {type:'json'}
const model=new Supabase.ai.Session('gte-small')
const cache=new Map<string,number[]>()
const embed=(s:string)=>model.run(s,{mean_pool:true,normalize:true}) as Promise<number[]>
Deno.serve(async req=>{
 const origin=Deno.env.get('SIGNBRIDGE_ORIGIN')
 if(!origin||req.headers.get('origin')!==origin)return new Response(null,{status:403})
 const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'}
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return new Response(null,{status:405,headers})
 const {query}=await req.json().catch(()=>({}))
 if(typeof query!=='string'||!query.trim()||query.length>500)return new Response(null,{status:400,headers})
 // Limit inference to five catalog candidates. Only user-confirmed titles enter playback.
 const words=(s:string)=>new Set(s.toLowerCase().match(/[a-z0-9]+/g))
 const input=words(query)
 const candidates=titles.map(title=>({title,score:[...words(title)].filter(w=>input.has(w)&&w.length>2).length})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,5)
 const results:{title:string,score:number}[]=[]
 if(candidates.length){
  const vector=await embed(query)
  for(const {title} of candidates){
   if(!cache.has(title))cache.set(title,await embed(title))
   const score=cache.get(title)!.reduce((s,n,i)=>s+n*vector[i],0)
   if(score>.8)results.push({title,score})
  }
 }
 return Response.json({titles:results.sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.title)},{headers})
})
