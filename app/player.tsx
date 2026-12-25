import { cslMedia,cslSource,cslWord } from './csl';
import { bufferWindow, makeTrack, type OnlineClip } from './sequence';
import { useLayoutEffect, useMemo, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, StepBack, StepForward, Repeat, FlipHorizontal2, Maximize, Minimize, ChevronDown, ExternalLink, ArrowRight } from 'lucide-react';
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
  const csl=cslMedia(id);
  if(csl)return (typeof window!=='undefined' && window.sbMedia?'https://thealanlu.github.io/signbridge':process.env.NEXT_PUBLIC_BASE_PATH||'')+'/csl/'+csl.file;
  return media[id]?src(media[id].file):online![id].url;
}
const clock = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export function Player({
  entry,
  blind = false,
  compact = false,
  auto = false, onComplete, preferences, online, prefetch
}: {
  entry: Entry;
  blind?: boolean;
  compact?: boolean;
  auto?: boolean;
  online?: Record<number,OnlineClip>;
  prefetch?: number;
  onComplete?: () => void;
  preferences?: {speed: number; mirror: boolean; gloss:boolean};
}) {
  const vid = useRef<HTMLVideoElement | null>(null),
    strip = useRef<HTMLDivElement>(null),
    box = useRef<HTMLDivElement>(null),
    avatar = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0),
    [time, setTime] = useState(0),
    [playing, setPlaying] = useState(false),
    [loop, setLoop] = useState(false),
    [mirror, setMirror] = useState(preferences?.mirror ?? false),
    [speed, setSpeed] = useState(preferences?.speed ?? 1),
    [full, setFull] = useState(false),
    [show, setShow] = useState(preferences?.gloss ?? true),
    [error, setError] = useState(''),
    [alt, setAlt] = useState(false),
    [model, setModel] = useState(false),
    [started, setStarted] = useState(false);
  useEffect(()=>{if(preferences) Object.assign(preferences,{speed,mirror,gloss:show})},[speed,mirror,show,preferences]);
  const [visible,setVisible]=useState(0), [waiting,setWaiting]=useState(false);
  const [durations,setDurations]=useState<Record<number,number>>({});
  const ids=entry.ids.map(i=>alt && alternatives[i] || i), id=ids[at];
  const {items,total,complete}=useMemo(()=>makeTrack(entry.ids.map(i=>alt && alternatives[i] || i),online,durations,!model),[entry.ids,alt,online,durations,model]);
  const clip=items[at], csl=!!cslMedia(id);
  const pending=useRef({t:0,play:auto}), serial=useRef(0);
  const active=useRef(at);
  const videos=useRef(new Map<number,HTMLVideoElement>());

  const pos=complete ? clip.offset+time : at+(clip.seconds?time/clip.seconds:0);
  const maximum=complete ? total : items.length;
  const positionText=complete?clock(pos)+' / '+clock(total):'Sign '+(at+1)+' / '+items.length;
  const label=(i:number)=>items[i].label;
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
  useEffect(()=>{
    if(!show)return;
    const el=strip.current?.querySelector<HTMLElement>('[aria-current=true]');
    if(el && strip.current)strip.current.scrollLeft=el.offsetLeft-(strip.current.clientWidth-el.clientWidth)/2;
  },[at,show]);
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement===box.current);
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false);
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('keydown', esc);
    };
  }, []);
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
  const icon = (name: string, action: () => void, child: React.ReactNode, on?: boolean, cls = '') => <button className={'icon ' + cls} aria-label={name} title={name} aria-pressed={on} onClick={action}>{child}</button>;
  return <>
 <div ref={box} className={'player ' + (full ? 'expanded' : '')} role="group" aria-label="Video playback" onKeyDown={e => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
 <div className={csl?'film cslFilm':'film'}>
 {bufferWindow(at,visible,items.length,loop).map(i=>{
    const track=items[i], current=i===at;
    return <video muted playsInline preload="auto" key={i+'-'+track.id}
      ref={v=>{if(v)videos.current.set(i,v);else videos.current.delete(i)}}
      src={fileUrl(track.id,online)}
      aria-hidden={!current} aria-label={blind?'Identify this sign':track.label+(csl?' in Chinese Sign Language':' in ASL')}
      style={{transform:mirror?'scaleX(-1)':undefined,opacity:visible===i&&!model?1:0}}
      onLoadedMetadata={e=>{
        const v=e.currentTarget;
        if(online && !media[track.id] && Number.isFinite(v.duration))setDurations(prev=>({...prev,[track.id]:v.duration}));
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
 {!model && <button aria-label={playing ? 'Pause demonstration' : 'Play demonstration'} className="hit" onClick={toggle}>{!playing && !waiting && !error && ids.length>1 && !blind && (!started || time>=clip.seconds-.01) && <span className="playCue"><Play fill="currentColor" size={17}/>{started?'Replay':'Play all '+ids.length+' signs'}</span>}</button>}
 <span className="badge"><i />{model ? '3D' : ids.length > 1 ? 'Sign ' + (at + 1) + ' of ' + ids.length : 'Video'}</span>
 {waiting && !error && <span className="loadHint" role="status">Loading {blind?'video':clip.label}…</span>}
 {error && <p className="error" role="alert">{error} <button onClick={toggle}>Retry</button> · <a href={csl?cslSource:'https://aslsignbank.com/dictionary/gloss/'+id+'.html'} target="_blank" rel="noreferrer">Open source</a></p>}
 </div>
 <div className="timeline" aria-live="off"><input type="range" aria-label="Playback position" aria-valuetext={positionText} min={0} max={maximum} value={Math.min(maximum, pos)} step=".001" style={{
          background: 'linear-gradient(to right,var(--blue) ' + pos / maximum * 100 + '%,var(--line) 0)'
        }} onChange={e => jump(+e.target.value, playing)} /><span>{positionText}</span></div>
 <div className="controls">
 {icon(playing ? 'Pause' : 'Play', toggle, playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />, undefined, 'play')}
 {icon('Replay', () => select(0, 0, true), <RotateCcw />)}
 {icon(clip.fps?'Previous frame':'Back 0.1 seconds', () => step(-1), <StepBack fill="currentColor" />)}
 {icon(clip.fps?'Next frame':'Forward 0.1 seconds', () => step(1), <StepForward fill="currentColor" />)}
 <span className="bar" />
 <label className="speed">{speed}× <ChevronDown size={14} /><select aria-label="Playback speed" value={speed} onChange={e => {
            setSpeed(+e.target.value);
            vid.current!.playbackRate = +e.target.value;
          }}>{[.25, .5, .75, 1].map(n => <option value={n} key={n}>{n}×</option>)}</select></label>
 {icon('Loop', () => setLoop(!loop), <Repeat />, loop)}
 {icon('Mirror', () => setMirror(!mirror), <FlipHorizontal2 />, mirror)}
 {icon(full ? 'Exit full screen' : 'Full screen', async () => {
          if (document.fullscreenElement) await document.exitFullscreen();else if (full) setFull(false);else try {
            await box.current!.requestFullscreen();
          } catch {
            setFull(true);
          }
        }, full ? <Minimize /> : <Maximize />)}
 </div>
 </div>
 {!blind && <>
 <div className="gloss"><button className="switch" role="switch" aria-checked={show} onClick={() => setShow(!show)}>{csl?'CSL signs':online?'Signs':'ASL gloss'} <span /></button>
 {show && <div className="chips signStrip" ref={strip}>{ids.map((n, i) => <button key={i} aria-current={i === at} onClick={() => select(i, 0, true)}>{label(i)}{csl && <span className="cslMeaning">{cslWord(n).title}</span>}</button>)}</div>}
 {!show && <span className="muted">{entry.title}</span>}</div>
 {available && <button className="link" onClick={() => setModel(!model)}>{model ? 'Show video' : 'Rotate 3D signer'}</button>}
 {online && <a className="clipSource" target="_blank" rel="noreferrer" href={csl?cslSource:'https://aslsignbank.com/dictionary/gloss/'+id+'.html'}>ASL Signbank · {label(at)} <ExternalLink size={13}/></a>}
 {!online && entry.ids.length === 1 && alternatives[entry.ids[0]] !== undefined && <button className="link" onClick={() => {
        select(0, 0, true);
        setAlt(!alt);
      }}>{alt ? 'Original' : 'Alternative'} form <ArrowRight size={15} /></button>}
 {alt && <p>{tips[id]} <a href={'https://aslsignbank.com/dictionary/gloss/' + id + '.html'} target='_blank' rel='noreferrer'>Source</a></p>}
 {!compact && !csl && <details className="breakdown"><summary>Sign breakdown &amp; sources</summary>
 <p>{entry.usage}</p>
 {ids.map((n, i) => <div className="instruction" key={i}><button onClick={() => select(i, 0, true)} aria-current={i === at}>{i + 1}. {gloss(n)}</button> <p>{tips[n]}</p><a href={'https://aslsignbank.com/dictionary/gloss/' + n + '.html'} target="_blank" rel="noreferrer">ASL Signbank, 2026 <ExternalLink size={13} /></a></div>)}
 </details>}</>}
 </>;
}
