import { useState } from 'react';

export function Generation({text,generate}:{text:string;generate:(text:string)=>Promise<string>}) {
  const [busy,wait]=useState(false),[video,setVideo]=useState(''),[error,fail]=useState(false);
  if(!text.trim()||text.length>500)return null;
  async function run(){
    wait(true);fail(false);
    try {
      const url=new URL(await generate(text));
      if(url.protocol!=='https:')throw Error();
      setVideo(url.href);
    } catch {fail(true)} finally {wait(false)}
  }
  return <section className="wordStudy">
    <h3>AI-generated ASL · Unreviewed</h3>
    {video ? <video className="remoteClip" aria-label="Unreviewed AI-generated ASL" playsInline muted controls src={video} onError={()=>{fail(true);setVideo('')}}/> :
      <><p>This sends the selected sentence to Signapse through our server. It can make mistakes. Omit personal details and use a qualified interpreter for important decisions.</p>
      <button className="outline" disabled={busy} onClick={run}>{busy?'Generating…':'Send sentence and generate ASL'}</button></>}
    {error&&<p role="alert">Video unavailable. Try again later or use the dictionary.</p>}
  </section>
}
