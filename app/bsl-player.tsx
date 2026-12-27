import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ChevronDown,ExternalLink} from 'lucide-react';
import {bslUrl,bslWord} from './bsl';
import {bslBase,numberSources,lessonFor} from './bsl-resources';
import {Playback,usePlayback,type PlaybackPreferences} from './playback';
import type {Entry} from './catalog';

const letterTime=1.4;
type Status='loading'|'ready'|'error';
type Seek={fraction:number};
type MediaProps={
  id:number; source:number; active:boolean; blind:boolean; playing:boolean; speed:number; seek:Seek;
  update:(seconds:number)=>void; duration:(seconds:number)=>void; report:(status:Status)=>void;
  credit:(value:string)=>void; end:()=>void; blocked:()=>void;
};

// Both local WebM and the sandboxed SignBSL widget report actual media time.
// The next clip can load in advance, but only the active clip drives the UI.
function Recording({id,source,active,blind,playing,speed,seek,update,duration,report,credit,end,blocked}:MediaProps){
  const sign=bslWord(id),local=!!numberSources[sign.slug]&&source===0;
  const video=useRef<HTMLVideoElement>(null),frame=useRef<HTMLIFrameElement>(null);
  const [state,setState]=useState<Status>('loading');
  const [length,setLength]=useState(0);
  const [byline,setByline]=useState('');
  const params=new URLSearchParams({ref:sign.refs[source-Number(!!numberSources[sign.slug])]||'',word:sign.slug});
  if(blind)params.set('quiz','1');
  function metadata(seconds:number){
    if(Number.isFinite(seconds)&&seconds>0){setLength(seconds);duration(seconds)}
  }
  useEffect(()=>{
    if(active){report(state);credit(byline)}
  },[active,state,byline,report,credit]);
  useLayoutEffect(()=>{
    if(local)return;
    function receive(event:MessageEvent){
      if(!frame.current||event.source!==frame.current.contentWindow||event.data?.channel!=='signbridge-bsl')return;
      const {type,value}=event.data;
      if(type==='metadata')metadata(value);
      if(type==='ready'||type==='error')setState(type);
      if(type==='attached'&&active&&playing)frame.current.contentWindow?.postMessage('play','*');
      if(type==='credit'&&typeof value==='string')setByline(value.slice(0,180));
      if(!active)return;
      if(type==='waiting')setState('loading');
      if(type==='time'&&Number.isFinite(value))update(value);
      if(type==='ended')end();
      if(type==='blocked'){setState('ready');blocked()}
    }
    window.addEventListener('message',receive);
    return ()=>window.removeEventListener('message',receive);
  });
  useEffect(()=>{
    if(!active||state!=='loading')return;
    const timer=setTimeout(()=>setState('error'),18000);
    return ()=>clearTimeout(timer);
  },[active,state]);
  useEffect(()=>{
    if(!active||!length)return;
    const time=Math.min(length-.001,seek.fraction*length);
    if(video.current)video.current.currentTime=Math.max(0,time);
    else frame.current?.contentWindow?.postMessage({time},'*');
  },[active,seek,length]);
  useEffect(()=>{
    if(!active||!length)return;
    if(video.current)video.current.playbackRate=speed;
    else frame.current?.contentWindow?.postMessage({speed},'*');
  },[active,speed,length]);
  useEffect(()=>{
    if(!active)return;
    const v=video.current;
    const win=frame.current?.contentWindow;
    let cancelled=false;
    if(v){
      if(playing)v.play().catch(err=>{if(!cancelled&&err.name!=='AbortError')blocked()});
      else v.pause();
    }else win?.postMessage(playing?'play':'pause','*');
    return ()=>{cancelled=true};
  },[active,playing,length,blocked,seek]);
  if(state==='error')return null;
  const style={opacity:active?1:0};
  if(local)return <video ref={video} src={bslBase()+'/bsl/'+sign.slug+'.webm'} muted playsInline preload="auto"
    aria-hidden={!active} aria-label={blind?'Identify this sign':sign.title+' in British Sign Language'} style={style}
    onLoadedMetadata={e=>metadata(e.currentTarget.duration)}
    onLoadedData={()=>setState('ready')} onCanPlay={()=>setState('ready')} onPlaying={()=>setState('ready')}
    onWaiting={()=>setState('loading')} onError={()=>setState('error')}
    onTimeUpdate={e=>{if(active)update(e.currentTarget.currentTime)}} onEnded={()=>{if(active)end()}}/>;
  return <iframe ref={frame} title={blind?'BSL practice video':'BSL recording · '+sign.title}
    src={bslBase()+'/bsl-player.html#'+params} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
    allow="autoplay; fullscreen" referrerPolicy="origin" style={style} aria-hidden={!active} tabIndex={-1}/>;
}

export function BslPlayer({entry,blind=false,auto=false,onComplete,onSpell,preferences}:{
  entry:Entry;blind?:boolean;auto?:boolean;onComplete?:()=>void;onSpell?:()=>void;preferences?:PlaybackPreferences
}){
  const settings=usePlayback(preferences);
  const {speed,mirror,loop}=settings;
  const [at,setAt]=useState(0),[playing,setPlaying]=useState(auto&&!entry.spell);
  const [diagram,setDiagram]=useState(!!entry.spell);
  const [variants,setVariants]=useState<Record<number,number>>({});
  const [durations,setDurations]=useState<Record<string,number>>({});
  const [time,setTime]=useState(0),[seek,setSeek]=useState<Seek>({fraction:0});
  const [status,setStatus]=useState<Status>('loading'),[retry,setRetry]=useState(0);
  const [byline,setByline]=useState('');
  const pause=useCallback(()=>setPlaying(false),[]);
  const [ended,setEnded]=useState(false);
  const {ids}=entry;
  const word=bslWord(ids[at]),source=variants[at]??0;
  const localNumber=!!numberSources[word.slug],local=localNumber&&!source;
  const lesson=lessonFor(word.slug,!!entry.spell);
  const lengths=ids.map((id,i)=>diagram?letterTime:durations[id+'-'+(variants[i]??0)]||0);
  const timed=lengths.every(Boolean);
  const sum=(n:number)=>lengths.slice(0,n).reduce((a,b)=>a+b,0);
  const maximum=timed?sum(ids.length):ids.length;
  const progress=timed?sum(at)+time:at+(lengths[at]?time/lengths[at]:seek.fraction);
  const failed=!diagram&&status==='error';
  function select(i:number,fraction=0,play=true){
    if(failed&&i===at){setRetry(n=>n+1);setStatus('loading')}
    if(i!==at){setStatus('loading');setByline('')}
    setAt(i);setPlaying(play);setEnded(false);setSeek({fraction});setTime(fraction*lengths[i]);
  }
  function advance(){
    if(!playing)return;
    if(at+1<ids.length)select(at+1);
    else if(loop)select(0);
    else{setTime(lengths[at]);setEnded(true);setPlaying(false);onComplete?.()}
  }
  function jump(t:number){
    let i=0;
    while(i<ids.length-1&&t>=(timed?lengths[i]:1)){t-=timed?lengths[i]:1;i++}
    select(i,Math.min(.999,t/(timed?lengths[i]:1)),playing);
  }
  function step(direction:number){
    if(diagram||!lengths[at]){select(Math.min(ids.length-1,Math.max(0,at+direction)),0,false);return}
    const next=time+.1*direction;
    if(next<0&&at>0)select(at-1,.999,false);
    else if(next>=lengths[at]&&at+1<ids.length)select(at+1,0,false);
    else select(at,Math.max(0,Math.min(.999,next/lengths[at])),false);
  }
  function toggle(){
    if(failed)select(at);
    else if(ended)select(0);
    else setPlaying(p=>!p);
  }
  useEffect(()=>{
    if(failed)setPlaying(false);
  },[failed]);
  useEffect(()=>{
    if(!playing||!diagram)return;
    const timer=setInterval(()=>setTime(t=>Math.min(letterTime,t+.05*speed)),50);
    return ()=>clearInterval(timer);
  },[playing,diagram,speed]);
  useEffect(()=>{
    if(playing&&diagram&&time>=letterTime)advance();
  },[time,diagram,playing]);
  const letterUrl='https://commons.wikimedia.org/wiki/File:BSL_letter_'+word.title+'.svg';
  return <>
    <Playback language="BSL" title={entry.title} labels={ids.map(id=>bslWord(id).title)} at={at} settings={settings}
      playing={playing} blind={blind} diagram={diagram} progress={progress} maximum={maximum} timed={timed}
      stepUnit={diagram?'letter':!lengths[at]&&ids.length>1?'sign':'time'} toggle={toggle} step={step} replay={()=>select(0)} seek={jump} select={i=>select(i)}
      loading={!diagram&&status==='loading'} ended={ended} cue={ended||(!diagram&&!time&&!at)}
      error={failed&&<>Recording unavailable. <button onClick={toggle}>Retry</button> · <a href={bslUrl(ids[at])} target="_blank" rel="noreferrer">Open source</a>
        {onSpell&&<> · <button onClick={onSpell}>Fingerspell “{word.title}”</button></>}</>}>
      {diagram?<img src={bslBase()+'/bsl/'+word.title+'.png'} alt={'British manual alphabet, letter '+word.title}
        style={{transform:mirror?'scaleX(-1)':undefined}}/>:
        <div className="bslMedia" style={{transform:mirror?'scaleX(-1)':undefined}}>
          {ids.slice(at,at+2).map((id,j)=>{
            const i=at+j,variant=variants[i]??0,key=id+'-'+variant;
            return <Recording key={[i,key,retry,blind].join(':')} id={id} source={variant} active={!j} blind={blind}
              playing={playing} speed={speed} seek={seek} report={setStatus} credit={setByline}
              duration={seconds=>setDurations(old=>old[key]===seconds?old:{...old,[key]:seconds})}
              update={setTime} end={advance} blocked={pause}/>;
          })}
        </div>}
    </Playback>
    <div className="sourceRow">
      {entry.spell&&<button className="link" onClick={()=>{setDiagram(!diagram);select(at,0,false);setStatus('loading')}}>{diagram?'Show videos':'Show handshapes'}</button>}
      {!diagram&&(localNumber||word.refs.length>1)&&<label className="recordingPicker">
        {local?'Wikimedia Commons':'Recording '+(source+1-Number(localNumber))+' of '+word.refs.length} <ChevronDown size={14}/>
        <select aria-label="BSL recording" value={source} onChange={e=>{
          setVariants({...variants,[at]:Number(e.target.value)});setByline('');setStatus('loading');select(at);
        }}>
          {localNumber&&<option value={0}>Wikimedia Commons</option>}
          {word.refs.map((ref,i)=><option key={ref} value={i+Number(localNumber)}>SignBSL Recording {i+1} of {word.refs.length}</option>)}
        </select>
      </label>}
      {!blind&&<a href={bslUrl(ids[at])} target="_blank" rel="noreferrer">SignBSL <ExternalLink size={13}/></a>}
      {!blind&&lesson&&<a target="_blank" rel="noreferrer" href={'https://youtu.be/'+lesson[1]}>BID Services lesson <ExternalLink size={13}/></a>}
      {diagram?<small><a href={letterUrl} target="_blank" rel="noreferrer">Coloringbuddymike · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></small>:
        local?<small>© Nathanael Farley (Nasfarley88) · <a target="_blank" rel="noreferrer" href={numberSources[word.slug]}>Wikimedia Commons</a> · <a href={'https://creativecommons.org/licenses/'+(word.slug==='six'?'by-sa':'by')+'/4.0/'}>CC {word.slug==='six'?'BY-SA':'BY'} 4.0</a></small>:
        blind?<a href="https://www.signbsl.com/" target="_blank" rel="noreferrer">Video from SignBSL</a>:byline?<small>{byline}</small>:null}
    </div>
  </>;
}
