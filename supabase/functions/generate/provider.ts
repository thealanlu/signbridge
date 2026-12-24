// Provider contract: https://docs.signapse.com/signstream/api/generate
// Keep credentials on the server, and never follow a redirect with the bearer token.
export async function generate(text:string, client:string, secret:string, send=fetch) {
  const form=new FormData();
  form.set('client_id',client);
  form.set('client_secret',secret);
  form.set('grant_type','client_credentials');
  const token=await send('https://token.api.production.signapsesolutions.com/token',{
    method:'POST',body:form,redirect:'error',signal:AbortSignal.timeout(10000)
  });
  if(!token.ok)throw Error('Authorization failed');
  const {access_token}=await token.json();
  if(typeof access_token!=='string'||!access_token)throw Error('Authorization failed');
  const video=await send('https://ai.api.production.signapsesolutions.com/v2/generate',{
    method:'POST',redirect:'manual',signal:AbortSignal.timeout(85000),
    headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},
    body:JSON.stringify({
      content:{type:'text',data:text},
      output:{format:'mp4',delivery:{method:'download',config:{language:'ASL',digitalSigner:'JAY',codec:'h264',quality:'HD'}}},
      context:{application:'education'}
    })
  });
  const location=video.headers.get('location');
  if(video.status!==303||!location)throw Error('Missing video');
  const url=new URL(location);
  if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid video URL');
  return url.href;
}
