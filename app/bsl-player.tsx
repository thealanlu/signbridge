import {useEffect,useRef,useState} from 'react';
import {ExternalLink, FlipHorizontal2, RotateCcw} from 'lucide-react';
import {bslUrl,bslWord} from './bsl';
import {bslBase,numberSources,lessonFor} from './bsl-resources';
import type {Entry} from './catalog';

function Recording({id,variant,blind,active,auto,mirror,onEnd,onSpell}:{
  id:number;variant:number;onSpell?:()=>void;blind:boolean;active:boolean;auto:boolean;mirror:boolean;onEnd:()=>void;
}){
  const frame=useRef<HTMLIFrameElement>(null);
  const played=useRef(false);
  const [height,setHeight]=useState(320);
  const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
  const [retry,setRetry]=useState(0);
  const [waiting,setWaiting]=useState(false);
  const sign=bslWord(id);
  const params=new URLSearchParams({ref:sign.refs[variant],word:sign.slug});
  if(blind)params.set('quiz','1');
  const base=bslBase();
  useEffect(()=>{
    function receive(event:MessageEvent){
      if(!frame.current || event.source!==frame.current.contentWindow || event.data?.channel!=='signbridge-bsl')return;
      const {type,value}=event.data;
      if(type==='ready'||type==='error')setState(type);
      if(type==='widget'){setState('ready');setWaiting(true)}
      if(type==='ready')setWaiting(false);
      if(type==='waiting')setWaiting(true);
      if(['playing','paused','ended','blocked'].includes(type))setWaiting(false);
      if(type==='resize'&&Number.isFinite(value)&&value>80)setHeight(Math.min(1400,value+2));
      if(type==='ended'&&active)onEnd();
    }
    window.addEventListener('message',receive);
    return ()=>window.removeEventListener('message',receive);
  },[active,onEnd]);
  useEffect(()=>{
    const el=frame.current;
    if(!el)return;
    function syncWidth(){
      if(el?.clientWidth)el.contentWindow?.postMessage({width:el.clientWidth},'*');
    }
    const resize=new ResizeObserver(syncWidth);
    resize.observe(el);
    el.addEventListener('load',syncWidth);
    return ()=>{resize.disconnect();el.removeEventListener('load',syncWidth)};
  },[retry]);
  useEffect(()=>{
    if(state!=='loading'&&!waiting)return;
    const timer=window.setTimeout(()=>setState('error'),18000);
    return ()=>clearTimeout(timer);
  },[state,waiting]);
  useEffect(()=>{
    if(!active||state!=='ready')return;
    const win=frame.current?.contentWindow;
    win?.postMessage(mirror?'mirror':'normal','*');
    if(auto&&!played.current)win?.postMessage('play','*');
    played.current=true;
  },[state,active,auto,mirror]);
  return <div style={active?{position:'relative'}:{position:'absolute',visibility:'hidden',inset:'0 0 auto',pointerEvents:'none'}} aria-hidden={!active}>
    {state==='loading'&&<div role="status" className="bslLoading">Loading BSL recording…</div>}
    {waiting&&state==='ready'&&<small role="status">Buffering via SignBSL…</small>}
    {state==='error'?<div className="bslLoading" role="alert">This SignBSL video could not load. Check your connection or try another recording.
      <button className="link" onClick={()=>{played.current=false;setWaiting(false);setRetry(n=>n+1);setState('loading')}}>Try again</button>
      {onSpell&&<button className="link" onClick={onSpell}>Fingerspell “{sign.title}” instead</button>}</div>:
    <iframe key={retry} ref={frame} title={blind?'BSL practice video':'BSL recording · '+sign.title}
      src={base+'/bsl-player.html#'+params} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      allow="autoplay; fullscreen" referrerPolicy="origin"
      style={{width:'100%',border:0,height,...(state!=='ready'?{position:'absolute',visibility:'hidden',top:0} as const:{})}}/>}
  </div>;
}

function NumberVideo({slug,auto,active,mirror,blind,onEnd}:{
  slug:string;auto:boolean;active:boolean;mirror:boolean;blind:boolean;onEnd:()=>void
}){
  const video=useRef<HTMLVideoElement>(null);
  const [error,setError]=useState(false);
  useEffect(()=>{
    if(active&&auto)video.current?.play().catch(()=>{});
  },[active,auto]);
  const licence=slug==='six'?'by-sa':'by';
  return <div hidden={!active} className="bslNumber">
    {error?<p role="alert">This browser could not play the WebM recording. Choose another recording below.</p>:
    <video muted playsInline controls ref={video} preload="auto" style={{transform:mirror?'scaleX(-1)':undefined}}
      aria-label={blind?'Number in BSL':'BSL number '+slug} src={bslBase()+'/bsl/'+slug+'.webm'}
      onError={()=>setError(true)} onEnded={onEnd}/>}
    <small>© Nathanael Farley (Nasfarley88) · <a target="_blank" rel="noreferrer" href={numberSources[slug]}>Wikimedia Commons</a> · <a href={'https://creativecommons.org/licenses/'+licence+'/4.0/'}>CC {licence.toUpperCase()} 4.0</a></small>
  </div>;
}

export function BslPlayer({entry,blind=false,auto=false,onComplete,onSpell}:{
  entry:Entry;blind?:boolean;auto?:boolean;onComplete?:()=>void;onSpell?:()=>void
}){
  const [index,setIndex]=useState(0);
  const [variant,setVariant]=useState(0);
  const [mirror,setMirror]=useState(false);
  const [play,setPlay]=useState(auto);
  const [round,setRound]=useState(0);
  const {ids}=entry;
  const word=bslWord(ids[index]);
  const localNumber=!!numberSources[word.slug];
  const lesson=lessonFor(word.slug,!!entry.spell);
  const [diagram,setDiagram]=useState(!!entry.spell);
  const [running,setRunning]=useState(false);
  const [loop,setLoop]=useState(false);
  useEffect(()=>{
    if(!running||!diagram)return;
    const tick=window.setTimeout(()=>{
      if(index+1<ids.length)setIndex(i=>i+1);
      else if(loop)setIndex(0);
      else setRunning(false);
    },1400);
    return ()=>clearTimeout(tick);
  },[running,diagram,index,loop,ids.length]);
  function jump(i:number){
    if(i===index)setRound(r=>r+1);
    setIndex(i);setVariant(0);setPlay(true);
  }
  const multiple=ids.length>1;
  const chips=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=chips.current, button=el?.querySelector<HTMLElement>('[aria-current=true]');
    if(el&&button)el.scrollTop=button.offsetTop-(el.clientHeight-button.offsetHeight)/2;
  },[index]);
  return <section className="bslPlayer" aria-label="British Sign Language video">
    {!blind&&<div className="cslLabel"><strong>{word.title} <span lang="zh">{word.zh}</span></strong>
      <small>{entry.spell?'BSL fingerspelling':multiple||entry.gap?'Vocabulary practice':'BSL dictionary'}</small></div>}
    {multiple&&<div className="chips bslSteps" ref={chips}>
      {ids.map((id,i)=><button key={i} aria-current={i===index} onClick={()=>jump(i)}>{bslWord(id).title}</button>)}
    </div>}
    {entry.spell&&<div className="tabs">
      <button aria-pressed={diagram} onClick={()=>setDiagram(true)}>Handshapes</button>
      <button aria-pressed={!diagram} onClick={()=>{setDiagram(false);setRunning(false)}}>Videos</button>
    </div>}
    {diagram?<div className="bslDiagram">
      <img src={bslBase()+'/bsl/'+word.title+'.png'} width={250} height={167} alt={'British manual alphabet, letter '+word.title} style={{transform:mirror?'scaleX(-1)':undefined}}/>
      <small><a href={'https://commons.wikimedia.org/wiki/File:BSL_letter_'+word.title+'.svg'} target="_blank" rel="noreferrer">Coloringbuddymike · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></small>
    </div>:ids.slice(index,index+2).map((id,j)=>{
      // Keep the next widget mounted so advancing does not recreate it.
      const sign=bslWord(id);
      const source=j?0:variant;
      const props={active:!j,auto:play,blind,mirror,onEnd:()=>index+1<ids.length?jump(index+1):onComplete?.()};
      const rowKey=[round,index+j,id,source,blind].join('-');
      if(numberSources[sign.slug]&&!source)return <NumberVideo key={rowKey} {...props} slug={sign.slug}/>;
      return <Recording key={rowKey} {...props} onSpell={onSpell} id={id} variant={source-Number(!!numberSources[sign.slug])}/>;
    })}
    <div className="bslActions">
      {multiple&&diagram&&<>
        <button className="link" onClick={()=>{if(index===ids.length-1)setIndex(0);setRunning(!running)}}>{running?'Pause':'Play letters'}</button>
        <button className="icon" aria-label="Loop letters" title="Loop letters" aria-pressed={loop} onClick={()=>setLoop(!loop)}><RotateCcw size={17}/></button>
      </>}
      {multiple&&!diagram&&<button className="link" onClick={()=>jump(0)}><RotateCcw size={16}/>Replay all</button>}
      {!diagram&&(localNumber||word.refs.length>1)&&<select aria-label="BSL recording" value={variant} onChange={e=>{setVariant(Number(e.target.value));setPlay(true)}}>
        {localNumber&&<option value={0}>Wikimedia Commons</option>}
        {word.refs.map((ref,i)=><option key={ref} value={i+Number(localNumber)}>{localNumber?'SignBSL ':''}Recording {i+1} of {word.refs.length}</option>)}
      </select>}
      <button className="icon" aria-label="Mirror video" title="Mirror video" aria-pressed={mirror} onClick={()=>setMirror(!mirror)}><FlipHorizontal2 size={18}/></button>
      {!blind&&<a href={bslUrl(ids[index])} target="_blank" rel="noreferrer">SignBSL <ExternalLink size={13}/></a>}
    </div>
    {!blind&&lesson&&<a className="bslLesson" target="_blank" rel="noreferrer" href={'https://youtu.be/'+lesson[1]}>BID Services lesson · {lesson[0]} <ExternalLink size={14}/></a>}
    {multiple&&!entry.spell&&<small>Separate recordings for practice. This sequence hasn’t been reviewed as a BSL sentence.</small>}
  </section>;
}
