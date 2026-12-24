import {generate} from './provider.ts';
const env=(key:string)=>Deno.env.get(key);
Deno.serve(async req=>{
  const origin=env('SIGNBRIDGE_ORIGIN');
  if(!origin||req.headers.get('origin')!==origin)return new Response(null,{status:403});
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Vary':'Origin'};
  const fail=(status:number)=>new Response(null,{status,headers});
  if(req.method==='OPTIONS')return fail(204);
  if(req.method!=='POST')return fail(405);
  const client=env('SIGNSTREAM_PUBLISHABLE_KEY'),secret=env('SIGNSTREAM_SECRET_KEY');
  const service=env('SUPABASE_SERVICE_ROLE_KEY'),base=env('SUPABASE_URL');
  if(!client||!secret||!service||!base)return fail(503);
  const size=Number(req.headers.get('content-length'));
  if(!size||size>8192)return fail(413);
  const body=await req.json().catch(()=>null);
  if(body?.consent!==true||typeof body.text!=='string'||!body.text.trim()||body.text.length>500)return fail(400);
  try {
    const quota=await fetch(base+'/rest/v1/rpc/reserve_translation',{
      method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},
      body:'{}',signal:AbortSignal.timeout(5000)
    });
    if(!quota.ok)return fail(503);
    if(await quota.json()!==true)return fail(429);
    const url=await generate(body.text,client,secret);
    return Response.json({url},{headers});
  }catch{return fail(502)}
});
