import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Play,Pause,RotateCcw,StepBack,StepForward,Repeat,FlipHorizontal2,Maximize,Minimize,ChevronDown} from 'lucide-react';

export type PlaybackPreferences={speed:number;mirror:boolean;gloss:boolean};
export function usePlayback(preferences?:PlaybackPreferences){
  const [mirror,setMirror]=useState(preferences?.mirror??false);
  const [speed,setSpeed]=useState(preferences?.speed??1);
  const [show,setShow]=useState(preferences?.gloss??true);
  const [loop,setLoop]=useState(false);
  useEffect(()=>{
    if(preferences)Object.assign(preferences,{speed,mirror,gloss:show});
  },[preferences,speed,mirror,show]);
  return {mirror,setMirror,speed,setSpeed,show,setShow,loop,setLoop};
}
const clock=(t:number)=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
type PlaybackProps={
  children:ReactNode;settings:ReturnType<typeof usePlayback>;language:'ASL'|'BSL'|'CSL'|'LSF'|'Auslan';
  labels:string[];at:number;title:string;blind:boolean;playing:boolean;
  progress:number;maximum:number;timed:boolean;stepUnit:'frame'|'time'|'letter'|'sign';
  toggle:()=>void;replay:()=>void;step:(direction:number)=>void;seek:(t:number)=>void;
  select:(index:number)=>void;onSpeed?:(speed:number)=>void;
  model?:boolean;diagram?:boolean;cue?:boolean;ended?:boolean;loading?:boolean;
  error?:ReactNode;singleVideo?:boolean;
};

export function Playback({children,settings,language,labels,at,title,blind,playing,
  progress,maximum,timed,stepUnit,toggle,replay,step,seek,select,onSpeed,model,diagram,
  cue,ended,loading,error,singleVideo}:PlaybackProps){
  const box=useRef<HTMLDivElement>(null),strip=useRef<HTMLDivElement>(null);
  const [full,setFull]=useState(false);
  const {speed,setSpeed,mirror,setMirror,loop,setLoop,show,setShow}=settings;
  const position=Math.max(0,Math.min(progress,maximum));
  const unit=diagram?'Letter':'Sign';
  const counter=unit+' '+(at+1)+' of '+labels.length;
  const positionText=timed?clock(position)+' / '+clock(maximum):labels.length===1?'–:–– / –:––':counter;
  const pending=!timed&&labels.length===1;
  const previous=stepUnit==='time'?'Back 0.1 seconds':'Previous '+stepUnit;
  const next=stepUnit==='time'?'Forward 0.1 seconds':'Next '+stepUnit;
  useEffect(()=>{
    const el=strip.current?.querySelector<HTMLElement>('[aria-current=true]');
    if(el&&strip.current)strip.current.scrollLeft=el.offsetLeft-(strip.current.clientWidth-el.clientWidth)/2;
  },[at,show]);
  useEffect(()=>{
    const sync=()=>setFull(document.fullscreenElement===box.current);
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setFull(false)};
    document.addEventListener('fullscreenchange',sync);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('fullscreenchange',sync);
      document.removeEventListener('keydown',escape);
    };
  },[]);
  async function expand(){
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(full)setFull(false);
    else try{await box.current!.requestFullscreen()}catch{setFull(true)}
  }
  const icon=(name:string,action:()=>void,child:ReactNode,on?:boolean,cls='',disabled=false)=>
    <button className={'icon '+cls} aria-label={name} title={name} aria-pressed={on} disabled={disabled} onClick={action}>{child}</button>;
  return <>
    <div ref={box} className={'player'+(full?' expanded':'')} role="group" aria-label="Video playback" onKeyDown={e=>{
      if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
    }}>
      <div className={'film'+(diagram?' handshapes':language!=='ASL'?' containFilm':'')}>
        {children}
        {!model&&!error&&<button className="hit" onClick={toggle} aria-label={playing?'Pause demonstration':'Play demonstration'}>
          {!playing&&!loading&&cue&&!blind&&labels.length>1&&<span className="playCue"><Play fill="currentColor" size={17}/>{ended?'Replay':'Play all '+labels.length+' signs'}</span>}
        </button>}
        <span className="badge"><i/>{model?'3D':labels.length>1?counter:diagram?'Handshape':'Video'}</span>
        {loading&&!error&&<span className="loadHint" role="status">Loading {blind||singleVideo?'video':labels[at]}…</span>}
        {error&&<div className="error" role="alert">{error}</div>}
      </div>
      <div className="timeline">
        <input type="range" aria-label="Playback position" aria-valuetext={pending?'Duration unavailable':positionText} disabled={pending} min={0} max={maximum}
          value={position} step=".001" style={{background:'linear-gradient(to right,var(--blue) '+position/maximum*100+'%,var(--line) 0)'}}
          onChange={e=>seek(Number(e.target.value))}/>
        <span>{positionText}</span>
      </div>
      <div className="controls">
        {icon(playing?'Pause':'Play',toggle,playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>,undefined,'play')}
        {icon('Replay',replay,<RotateCcw/>)}
        {icon(previous,()=>step(-1),<StepBack fill="currentColor"/>,undefined,'',pending)}
        {icon(next,()=>step(1),<StepForward fill="currentColor"/>,undefined,'',pending)}
        <span className="bar"/>
        <label className="speed">{speed}× <ChevronDown size={14}/><select aria-label="Playback speed" value={speed} onChange={e=>{
          const value=Number(e.target.value);setSpeed(value);onSpeed?.(value);
        }}>{[.25,.5,.75,1].map(n=><option value={n} key={n}>{n}×</option>)}</select></label>
        {icon('Loop',()=>setLoop(!loop),<Repeat/>,loop)}
        {icon('Mirror',()=>setMirror(!mirror),<FlipHorizontal2/>,mirror)}
        {icon(full?'Exit full screen':'Full screen',expand,full?<Minimize/>:<Maximize/>)}
      </div>
    </div>
    {!blind&&!singleVideo&&<div className="gloss">
      <button className="switch" role="switch" aria-checked={show} onClick={()=>setShow(!show)}>
        {language==='ASL'?'ASL gloss':language+' signs'} <span/>
      </button>
      {show?<div className="chips signStrip" ref={strip}>{labels.map((label,i)=>
        <button key={i} aria-current={i===at} onClick={()=>select(i)}>{label}</button>)}</div>:
        <span className="muted">{title}</span>}
    </div>}
  </>;
}
