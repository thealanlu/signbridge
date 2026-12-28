import {stream} from './streams';
import {localMedia} from './localSigns';
import { cslMedia,cslSource } from './csl';
import { bufferWindow, makeTrack, type OnlineClip } from './sequence';
import { useLayoutEffect, useMemo, useEffect, useRef, useState } from 'react';
import { Playback, usePlayback, type PlaybackPreferences } from './playback';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { Entry, media, gloss, tips, alternatives } from './catalog';
declare global {
  interface Window {
    sbMedia?: (name: string) => string;
    sbAvatar?: {
      ids: number[];
      mount: (el: HTMLElement, id: number, video: HTMLVideoElement) => () => void;
    };
  }
}
const src = (file: string) => typeof window !== 'undefined' && window.sbMedia ? window.sbMedia(file) : (process.env.NEXT_PUBLIC_MEDIA_ROOT || (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/clips') + '/' + file;
function fileUrl(id:number,online?:Record<number,OnlineClip>){
  const csl=cslMedia(id), local=localMedia(id);
  if(csl||local)return (typeof window!=='undefined' && window.sbMedia?'https://thealanlu.github.io/signbridge':process.env.NEXT_PUBLIC_BASE_PATH||'')+(local?'/'+local.file:'/csl/'+csl!.file);
  return media[id]?src(media[id].file):stream(id)?.url??online![id].url;
}
export function Player(props:Parameters<typeof VideoPlayer>[0]){
  const l=lessons.get(props.entry.ids[0]);
  if(!l)return <VideoPlayer {...props}/>;
  if(props.blind)return <p>Recall the sign, then reveal the dictionary entry.</p>;
  return <DictionaryPlayer {...props} item={l}/>;
}
import {lessons,type Lesson} from './lessons';

function DictionaryPlayer({item,prefetch,auto,onComplete,revision}:Parameters<typeof VideoPlayer>[0]&{item:Lesson}){
  const current=useRef<HTMLVideoElement>(null);
  const [failed,setFailed]=useState(false);
  const next=prefetch?lessons.get(prefetch):undefined;
  const saving=typeof navigator!=='undefined'&&(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
  const clips=[item];
  if(!saving&&next?.video&&next.video!==item.video&&next.lang===item.lang)clips.push(next);
  useLayoutEffect(()=>{
    setFailed(false);
    const video=current.current;
    if(!video)return;
    if(video.currentTime)video.currentTime=0;
    if(auto)void video.play().catch(()=>{});
    return ()=>video.pause();
  },[item.id,revision]);
  return <section className="signLesson">
    {clips.map((l,i)=>l.video?<video key={l.video} ref={i===0?current:undefined}
      muted playsInline controls={i===0} preload={saving?'metadata':'auto'} hidden={i!==0}
      aria-label={l.lang.toUpperCase()+' · '+l.en} aria-hidden={i!==0}
      style={{width:'100%',maxHeight:420,borderRadius:14,background:'#101a2a',display:i?'none':'block'}}
      src={l.video} onEnded={i?undefined:onComplete} onError={i?undefined:()=>setFailed(true)}/>:null)}
    <h3>{item.en} · {item.native}</h3>
    <p>{item.credit}</p>
    {(!item.video||failed)&&<p role="status">Watch this sign on the dictionary page.</p>}
    <a className={item.video&&!failed?'link':'primary'} target="_blank" rel="noreferrer" href={item.source}>
     Open dictionary entry <ExternalLink size={16}/></a>
    {item.lang==='ksl'&&<p><a href="https://sldict.korean.go.kr/front/main/copyRightPolicy.do" target="_blank" rel="noreferrer">Recording usage terms</a></p>}
  </section>
}
function VideoPlayer({
  entry,
  blind = false,
  compact = false,
  auto = false, onComplete, preferences, online, prefetch, singleVideo
}: {
  entry: Entry;
  blind?: boolean;
  compact?: boolean;
  auto?: boolean;
  online?: Record<number,OnlineClip>;
  prefetch?: number;
  revision?: number;
  onComplete?: () => void;
  preferences?: PlaybackPreferences;
  singleVideo?: boolean;
}) {
  const vid = useRef<HTMLVideoElement | null>(null),
    avatar = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0),
    [time, setTime] = useState(0),
    [playing, setPlaying] = useState(false),
    [error, setError] = useState(''),
    [alt, setAlt] = useState(false),
    [model, setModel] = useState(false),
    [started, setStarted] = useState(false);
  const settings=usePlayback(preferences);
  const {speed,loop,mirror}=settings;
  const [visible,setVisible]=useState(0), [waiting,setWaiting]=useState(false);
  const [durations,setDurations]=useState<Record<number,number>>({});
  const ids=entry.ids.map(i=>alt && alternatives[i] || i), id=ids[at];
  const {items,total,complete}=useMemo(()=>makeTrack(entry.ids.map(i=>alt && alternatives[i] || i),online,durations,!model),[entry.ids,alt,online,durations,model]);
  const clip=items[at], csl=!!cslMedia(id), local=localMedia(id);
  const remote=stream(id);
  const source=remote?remote.source:local?local.source:csl?cslSource:'https://aslsignbank.com/dictionary/gloss/'+id+'.html';
  const pending=useRef({t:0,play:auto}), serial=useRef(0);
  const active=useRef(at);
  const videos=useRef(new Map<number,HTMLVideoElement>());

  const pos=complete ? clip.offset+time : at+(clip.seconds?time/clip.seconds:0);
  const maximum=complete ? total : items.length;
  function ready(i:number,v:HTMLVideoElement){
    if(active.current!==i || videos.current.get(i)!==v || v.readyState<2 || v.seeking)return;
    setVisible(i); setWaiting(false);
  }
  function seek(t:number,play:boolean) {
    const v=vid.current;
    if(!v)return;
    const key=++serial.current;
    setError('');
    pending.current={t,play};
    if(v.error){setWaiting(false);setPlaying(false);setError('Recording unavailable.');return}
    if(!v.readyState){setWaiting(true);setPlaying(play);return}
    v.playbackRate=speed;
    if(Math.abs(v.currentTime-(clip.start+t))>.004)v.currentTime=clip.start+t;
    setTime(t);
    ready(at,v);
    if(play){
      setStarted(true);
      setPlaying(true);
      v.play().catch(e=>{
        if(key===serial.current && e.name!=='AbortError'){
          setPlaying(false);setWaiting(false);pending.current.play=false;
          setError('Playback paused. Press play to continue.');
        }
      });
    }else{v.pause();setPlaying(false)}
  }
  function select(i:number,t=0,play=false) {
    setStarted(true);
    setError('');
    pending.current={t,play};
    if(i===at){seek(t,play);return}
    serial.current++;
    active.current=i;
    vid.current?.pause();
    setWaiting((videos.current.get(i)?.readyState??0)<2);
    setPlaying(play);
    setTime(t);
    setAt(i);
  }
  function jump(t:number,play=false){
    const i=complete ? (t>=total?items.length-1:items.findIndex(c=>t<c.offset+c.seconds)) : Math.min(Math.floor(t),items.length-1);
    const c=items[Math.max(0,i)];
    const relative=complete?t-c.offset:(t-i)*c.seconds;
    select(Math.max(0,i),Math.min(relative,c.last),play);
  }
  function step(dir:number){
    const delta=clip.fps ? 1/clip.fps : .1;
    const current=(vid.current?.currentTime??clip.start)-clip.start;
    const next=(Math.floor(current/delta+.001)+dir)*delta;
    if(next<0 && at>0)select(at-1,items[at-1].last);
    else if(next>clip.last+.001 && at+1<items.length)select(at+1);
    else select(at,Math.max(0,Math.min(clip.last,next)));
  }
  function toggle(){
    const v=vid.current!;
    if(v.error){setError('');pending.current={t:0,play:true};setWaiting(true);v.load();return}
    if(playing || !v.paused){
      serial.current++;v.pause();pending.current.play=false;setPlaying(false);
    }else if(v.ended || (clip.seconds>0 && time>=clip.seconds-.01))select(0,0,true);
    else select(at,Math.max(0,v.currentTime-clip.start),true);
  }
  function advance(){
    if(active.current!==at || !pending.current.play)return;
    if(at+1<items.length)select(at+1,0,true);
    else if(loop)select(0,0,true);
    else{
      pending.current.play=false;
      setPlaying(false);setTime(clip.seconds);onComplete?.();
    }
  }
  // Reuse already decoded videos. A slow connection holds the outgoing
  // frame until the incoming one can be drawn, without blending handshapes.
  useLayoutEffect(()=>{
    const v=videos.current.get(at)!;
    vid.current=v;
    active.current=at;
    if(v.readyState || v.error)seek(pending.current.t,pending.current.play);
    else if(pending.current.play)setWaiting(true);
    return ()=>{serial.current++;v.pause()};
  },[at,id]);
  useEffect(()=>{
    const v=vid.current;
    if(!playing||!v)return;
    let frame=0, last=0;
    function tick(stamp:number){
      if(!v || at!==active.current)return;
      if(!v.paused && !v.seeking){
        const t=Math.max(0,v.currentTime-clip.start);
        if(clip.seconds && at+1<items.length && t>=clip.seconds){advance();return}
        if(stamp-last>55){setTime(t);last=stamp}
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[at,id,playing,loop,clip.seconds,clip.start,items.length,onComplete]);
  useEffect(() => {
    if (model && avatar.current && vid.current) return window.sbAvatar?.mount(avatar.current, id, vid.current);
  }, [model, id, at]);
  const [, refresh] = useState(0);
  useEffect(() => {
    const ready = () => refresh(n => n + 1);
    window.addEventListener('sb-ready', ready);
    return () => window.removeEventListener('sb-ready', ready);
  }, []);
  const available = typeof window !== 'undefined' && ids.every(x => window.sbAvatar?.ids.includes(x));
  const ended=started&&time>=clip.seconds-.01;
  return <>
 <Playback language={remote?remote.language:local?local.language:csl?'CSL':'ASL'} labels={items.map(item=>item.label)} at={at} title={entry.title}
   settings={settings} playing={playing} progress={pos} maximum={maximum} timed={complete} blind={blind}
   stepUnit={clip.fps?'frame':'time'} toggle={toggle} replay={()=>select(0,0,true)} step={step}
   seek={value=>jump(value,playing)} select={i=>select(i,0,true)} onSpeed={v=>{if(vid.current)vid.current.playbackRate=v}}
   model={model} loading={waiting} cue={!started||ended} ended={ended} singleVideo={singleVideo}
   error={error&&<>{error} <button onClick={toggle}>Retry</button>{at+1<ids.length&&<> · <button onClick={()=>select(at+1,0,true)}>Skip sign</button></>}{!singleVideo&&<> · <a href={source} target="_blank" rel="noreferrer">Open source</a></>}</>}>
 {bufferWindow(at,visible,items.length,loop).map(i=>{
    const track=items[i], current=i===at;
    return <video muted playsInline preload="auto" key={i+'-'+track.id}
      ref={v=>{if(v)videos.current.set(i,v);else videos.current.delete(i)}}
      src={fileUrl(track.id,online)}
      aria-hidden={!current} aria-label={blind?'Identify this sign':track.label+(remote?' in '+remote.language:local?' in '+local.language:csl?' in Chinese Sign Language':' in ASL')}
      style={{transform:mirror?'scaleX(-1)':undefined,opacity:visible===i&&!model?1:0}}
      onLoadedMetadata={e=>{
        const v=e.currentTarget;
        if((stream(track.id)||online&&!media[track.id]) && Number.isFinite(v.duration))setDurations(prev=>({...prev,[track.id]:v.duration}));
        if(current && active.current===i){vid.current=v;seek(pending.current.t,pending.current.play)}
        else if(track.start)v.currentTime=track.start;
      }}
      onLoadedData={e=>ready(i,e.currentTarget)} onSeeked={e=>ready(i,e.currentTarget)}
      onCanPlay={e=>ready(i,e.currentTarget)}
      onPlaying={e=>{if(i!==active.current||!pending.current.play){e.currentTarget.pause();return}ready(i,e.currentTarget);setPlaying(true)}}
      onWaiting={()=>{if(i===active.current)setWaiting(true)}}
      onPause={e=>{if(i===active.current && !e.currentTarget.ended && e.currentTarget.paused)setPlaying(false)}}
      onEnded={()=>{if(i===active.current)advance()}}
      onError={()=>{if(i===active.current){setError('Recording unavailable.');setWaiting(false);setPlaying(false)}}}/>;
 })}
 {prefetch && at===ids.length-1 && !loop && <video muted playsInline aria-hidden="true" preload="auto" style={{opacity:0}} src={fileUrl(prefetch)}/>}
 {!model && !started && id === 482 && <img className="poster" alt="" src={(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/hello.jpg'} style={{
          transform: mirror ? 'scaleX(-1)' : undefined
        }} />}
 {model && <div ref={avatar} className="avatar" style={{
          transform: mirror ? 'scaleX(-1)' : undefined
        }} />}
 </Playback>
 {!blind&&!singleVideo&&<>
 <div className="sourceRow">
 {available && <button className="link" onClick={() => setModel(!model)}>{model ? 'Show video' : 'Rotate 3D signer'}</button>}
 <a className="clipSource" target="_blank" rel="noreferrer" href={source}>{remote?remote.credit:local?local.credit:csl?'NationalCSL-DP':'ASL Signbank'} <ExternalLink size={13}/></a>
 {!online && entry.ids.length === 1 && alternatives[entry.ids[0]] !== undefined && <button className="link" onClick={() => {
        select(0, 0, true);
        setAlt(!alt);
      }}>{alt ? 'Original' : 'Alternative'} form <ArrowRight size={15} /></button>}
 </div>
 {alt && <p>{tips[id]} <a href={'https://aslsignbank.com/dictionary/gloss/' + id + '.html'} target='_blank' rel='noreferrer'>Source</a></p>}
 {!compact && !csl && !local && !entry.ids.some(stream) && <details className="breakdown"><summary>Sign breakdown &amp; sources</summary>
 <p>{entry.usage}</p>
 {ids.map((n, i) => <div className="instruction" key={i}><button onClick={() => select(i, 0, true)} aria-current={i === at}>{i + 1}. {gloss(n)}</button> <p>{tips[n]}</p><a href={'https://aslsignbank.com/dictionary/gloss/' + n + '.html'} target="_blank" rel="noreferrer">ASL Signbank, 2026 <ExternalLink size={13} /></a></div>)}
 </details>}</>}
 </>;
}

// Reviewed phrases and optional generated translations have no word-level cues.
export function PhraseVideo({url,title,onComplete}:{url:string;title:string;onComplete?:()=>void}){
  return <Player key={url} compact singleVideo entry={{ids:[-1],title,cat:11,usage:'',aliases:[]}}
    online={{[-1]:{label:title,url}}} onComplete={onComplete}/>;
}
