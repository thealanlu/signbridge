import { useEffect, useRef, useState } from 'react';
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
const clock = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export function Player({
  entry,
  blind = false,
  compact = false,
  auto = false, onComplete, preferences
}: {
  entry: Entry;
  blind?: boolean;
  compact?: boolean;
  auto?: boolean;
  onComplete?: () => void;
  preferences?: {speed: number; mirror: boolean; gloss:boolean};
}) {
  const vid = useRef<HTMLVideoElement>(null),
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
  const ids = entry.ids.map(i => alt && alternatives[i] || i),
    id = ids[at],
    clip = media[id];
  const ends = ids.reduce<number[]>((a, n) => [...a, a[a.length - 1] + media[n].seconds], [0]);
  const total = ends[ids.length],
    pos = ends[at] + time;
  const pending = useRef({
      t: 0,
      play: auto
    }),
    serial = useRef(0);
  function seek(t: number, play: boolean) {
    const v = vid.current!;
    const key = ++serial.current;
    setError('');
    v.playbackRate = speed;
    v.currentTime = t;
    setTime(t);
    if (play) {
      setStarted(true);
      v.play().catch(e => {
        if (key === serial.current && e.name !== 'AbortError') setError('Playback paused. Press play to continue.');
      });
    } else v.pause();
  }
  function select(i: number, t = 0, play = false) {
    setStarted(true);
    pending.current = {
      t,
      play
    };
    if (i === at && vid.current?.readyState) seek(t, play);else {
      setTime(t);
      setAt(i);
    }
  }
  function jump(t: number, play = false) {
    const i = t >= total ? ids.length - 1 : Math.max(0, ends.findIndex(v => v > t) - 1);
    select(i, Math.min(t - ends[i], (media[ids[i]].count - 1) / media[ids[i]].fps), play);
  }
  function step(dir: number) {
    let f = Math.floor((vid.current?.currentTime || 0) * clip.fps + 0.001) + dir;
    if (f < 0 && at > 0) {
      const prev = media[ids[at - 1]];
      select(at - 1, (prev.count - 1) / prev.fps);
    } else if (f >= clip.count && at + 1 < ids.length) select(at + 1);else select(at, Math.max(0, Math.min(clip.count - 1, f)) / clip.fps);
  }
  function toggle() {
    const v = vid.current!;
    if (v.error) {
      pending.current = {
        t: 0,
        play: true
      };
      v.load();
      return;
    }
    if (!v.paused) {
      v.pause();
      pending.current.play = false;
    } else if (v.ended || pos >= total - .01) select(0, 0, true);else select(at, v.currentTime, true);
  }
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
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
  useEffect(() => {
    const v = vid.current!;
    if (v.readyState >= 1 && v.paused && pending.current.play) seek(pending.current.t, true);
  }, [at, id]);
  const icon = (name: string, action: () => void, child: React.ReactNode, on?: boolean, cls = '') => <button className={'icon ' + cls} aria-label={name} title={name} aria-pressed={on} onClick={action}>{child}</button>;
  return <>
 <div ref={box} className={'player ' + (full ? 'expanded' : '')} role="group" aria-label="Video playback" onKeyDown={e => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
 <div className="film">
 <video muted playsInline preload="auto" key={at + '-' + id} src={src(clip.file)} aria-label={blind ? 'Identify this sign' : gloss(id) + ' in ASL'} style={{
          transform: mirror ? 'scaleX(-1)' : undefined,
          visibility: model ? 'hidden' : 'visible'
        }} ref={vid} onLoadedMetadata={() => seek(pending.current.t, pending.current.play)} onPlay={() => {
          setStarted(true);
          setPlaying(true);
        }} onPause={() => setPlaying(false)} onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onError={() => {
          setError('Recording unavailable. Try the source link below.');
          setPlaying(false);
        }} onEnded={() => {
          if (at + 1 < ids.length) select(at + 1, 0, true);else if (loop) select(0, 0, true);else {
            setPlaying(false);
            setTime(clip.seconds);
            onComplete?.();
          }
        }} />
 {!model && !started && id === 482 && <img className="poster" alt="" src={(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/hello.jpg'} style={{
          transform: mirror ? 'scaleX(-1)' : undefined
        }} />}
 {model && <div ref={avatar} className="avatar" style={{
          transform: mirror ? 'scaleX(-1)' : undefined
        }} />}
 {!model && <button aria-label={playing ? 'Pause demonstration' : 'Play demonstration'} className="hit" onClick={toggle} />}
 <span className="badge"><i />{model ? '3D' : ids.length > 1 ? 'Sign ' + (at + 1) + ' of ' + ids.length : 'Video'}</span>
 {error && <p className="error" role="alert">{error}</p>}
 </div>
 <div className="timeline" aria-live="off"><input type="range" aria-label="Playback position" aria-valuetext={clock(pos) + " of " + clock(total)} min={0} max={total} value={Math.min(total, pos)} step=".001" style={{
          background: 'linear-gradient(to right,var(--blue) ' + pos / total * 100 + '%,var(--line) 0)'
        }} onChange={e => jump(+e.target.value, playing)} /><span>{clock(pos)} / {clock(total)}</span></div>
 <div className="controls">
 {icon(playing ? 'Pause' : 'Play', toggle, playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />, undefined, 'play')}
 {icon('Replay', () => select(0, 0, true), <RotateCcw />)}
 {icon('Previous frame', () => step(-1), <StepBack fill="currentColor" />)}
 {icon('Next frame', () => step(1), <StepForward fill="currentColor" />)}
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
 <div className="gloss"><button className="switch" role="switch" aria-checked={show} onClick={() => setShow(!show)}>ASL gloss <span /></button>
 {show && <div className="chips">{ids.map((n, i) => <button key={i} aria-current={i === at} onClick={() => select(i, 0, true)}>{gloss(n)}</button>)}</div>}
 {!show && <span className="muted">{entry.title}</span>}</div>
 {available && <button className="link" onClick={() => setModel(!model)}>{model ? 'Show video' : 'Rotate 3D signer'}</button>}
 {entry.ids.length === 1 && alternatives[entry.ids[0]] !== undefined && <button className="link" onClick={() => {
        select(0, 0, true);
        setAlt(!alt);
      }}>{alt ? 'Original' : 'Alternative'} form <ArrowRight size={15} /></button>}
 {alt && <p>{tips[id]} <a href={'https://aslsignbank.com/dictionary/gloss/' + id + '.html'} target='_blank' rel='noreferrer'>Source</a></p>}
 {!compact && <details className="breakdown"><summary>Sign breakdown &amp; sources</summary>
 <p>{entry.usage}</p>
 {ids.map((n, i) => <div className="instruction" key={i}><button onClick={() => select(i, 0, true)} aria-current={i === at}>{i + 1}. {gloss(n)}</button> <p>{tips[n]}</p><a href={'https://aslsignbank.com/dictionary/gloss/' + n + '.html'} target="_blank" rel="noreferrer">ASL Signbank, 2026 <ExternalLink size={13} /></a></div>)}
 </details>}</>}
 </>;
}
