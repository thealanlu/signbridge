import {localSigns,type LocalTarget} from './localSigns';
import { useState, useEffect, useRef } from 'react';
import { catalog, letters, spell, Entry, gloss, tips } from './catalog';
import { Player } from './player';
import { Camera, ChevronRight } from 'lucide-react';
import { cslVocabulary,cslBase } from './csl';
import {bslVocabulary,bslLetters,bslSpell} from './bsl';
import {BslPlayer} from './bsl-player';
const aslVocabulary = catalog.filter(e => e.ids.length === 1);
function CameraPractice() {
  const [live, setLive] = useState(false),
    [msg, setMsg] = useState(''),
    ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!live) return;
    let disposed = false,
      stream: MediaStream | undefined,
      timer: number;
    async function start() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user'
          },
          audio: false
        });
        if (disposed) {
          s.getTracks().forEach(t => t.stop());
          return;
        }
        stream = s;
        ref.current!.srcObject = s;
        const c = document.createElement('canvas');
        c.width = 32;
        c.height = 24;
        const ctx = c.getContext('2d')!;
        timer = window.setInterval(() => {
          if (!ref.current?.videoWidth) return;
          ctx.drawImage(ref.current, 0, 0, 32, 24);
          const pixels = ctx.getImageData(0, 0, 32, 24).data;
          let total = 0;
          for (let i = 0; i < pixels.length; i += 4) total += pixels[i + 1];
          setMsg(total / 768 < 55 ? 'Try adding more light.' : total / 768 > 220 ? 'Try reducing glare.' : 'Lighting looks usable. Keep your hands and face in view.');
        }, 1200);
      } catch {
        if (!disposed) {
          setLive(false);
          setMsg('Camera unavailable. Check permissions and use a secure browser connection.');
        }
      }
    }
    start();
    return () => {
      disposed = true;
      clearInterval(timer);
      stream?.getTracks().forEach(t => t.stop());
    };
  }, [live]);
  return <div><button className="outline" onClick={() => {
      setMsg('');
      setLive(!live);
    }}><Camera size={18} />{live ? 'Stop camera' : 'Practice with camera'}</button>
 {live && <video className="camera" ref={ref} autoPlay muted playsInline />}
 <p>{msg}</p><small>Mirrored preview with local lighting feedback only. No recording or sign grading.</small></div>;
}
export function Learn({
  csl=false,bsl=false,local, reviewed,
  mark,
  open
}: {
  csl?:boolean;bsl?:boolean;local?:LocalTarget; reviewed: number[];
  mark: (n: number) => void;
  open: (e: Entry) => void;
}) {
  const makeSpell=bsl?bslSpell:spell;
  const alphabet=bsl?bslLetters.map(s=>s.title):letters.map(gloss);
  const vocab=local?localSigns[local].vocabulary:bsl?bslVocabulary:csl?cslVocabulary:aslVocabulary;
  const progress=reviewed.filter(n=>bsl||csl||local?vocab.some(e=>e.ids[0]===n):n<cslBase).length;
  const [mode, setMode] = useState(csl||local?1:0),
    [word, setWord] = useState(''),
    [seq, setSeq] = useState(makeSpell('A')!),
    [index, setIndex] = useState(0),
    [reveal, setReveal] = useState(false),
    [guess, setGuess] = useState(''),
    [score, setScore] = useState([0, 0]),
    [offset, setOffset] = useState(0);
  const date = new Date(),
    day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const e = mode === 0 ? seq : vocab[(mode === 1 ? day : mode === 3 ? index * 17 + offset : index) % vocab.length];
  const choices = [e];
  const start=vocab.indexOf(e);
  // A variant can share a label with the answer. Never show a duplicate choice.
  for(let n=0;choices.length<4 && n<vocab.length;n++){
    const option=vocab[(start+7+n*12+Math.floor(n/3))%vocab.length];
    if(!choices.some(item=>item.title===option.title || ((bsl||csl||local) && item.zh===option.zh)))choices.push(option);
  }
  choices.sort((a,b)=>a.title.localeCompare(b.title));
  const blind = (mode === 2 || mode === 3) && !reveal;
  function reset() {
    setReveal(false);
    setGuess('');
  }
  return <section><h1>Learn {local?(local==='auslan'?'Auslan':local.toUpperCase()):bsl?'BSL':csl?'CSL':'ASL'}</h1>
 <div className="tabs">{['Alphabet & fingerspelling', 'Daily challenge', 'Flashcards', 'Recognition quiz', 'Practice'].map((m, i) => (local&&['hksl','jsl','ksl','dgs'].includes(local)&&i===3)||(csl||local) && i===0 ? null : <button key={m} aria-pressed={mode === i} onClick={() => {
        setMode(i);
        setIndex(0);
        setOffset(Math.floor(Math.random() * vocab.length));
        reset();
        setScore([0, 0]);
      }}>{m}</button>)}</div>
 <div className="split practice">
 <div className="pad">
 {mode === 0 ? <><h2>Fingerspell a name or word</h2>
 <form onSubmit={ev => {
            ev.preventDefault();
            let x = makeSpell(word.trim());
            if (x) setSeq(x);
          }} className="row"><input className="field" placeholder="Enter 1–24 letters" aria-label="Letters to spell" pattern="[a-zA-Z]{1,24}" required maxLength={24} value={word} onChange={ev => setWord(ev.target.value)} /><button className="primary">Spell</button></form>
 <div className="alphabet">{alphabet.map(n => <button key={n} aria-pressed={seq.title === n} onClick={() => {
              setSeq(makeSpell(n)!);
              setWord('');
            }}>{n}</button>)}</div></> : <>
 <h2>{mode === 3 ? 'Which sign is this?' : mode === 2 && blind ? 'Can you recall this sign?' : e.title}</h2>
 {mode === 1 && <p>Watch today’s sign slowly. Try it three times, then repeat it from memory.</p>}
 {mode === 3 && <><p>Score {score[0]} / {score[1]}</p><div className="answers">{choices.map(c => <button key={c.title} disabled={reveal} aria-pressed={guess === c.title} onClick={() => {
                setGuess(c.title);
                setReveal(true);
                const right = c === e;
                setScore([score[0] + Number(right), score[1] + 1]);
                if (right) mark(e.ids[0]);
              }}>{c.title}</button>)}</div>{reveal && <b role="status">{guess === e.title ? 'Correct!' : 'The answer is ' + e.title}</b>}</>}
 {mode === 2 && blind && <button className="primary" onClick={() => setReveal(true)}>Reveal answer</button>}
 {!blind && <>{!bsl&&!csl&&!local&&<p>{tips[e.ids[0]]}</p>}<button className="link" onClick={() => open(e)}>Open in translator <ChevronRight size={16} /></button></>}
 {mode === 4 && <CameraPractice />}
 <div className="row wrap">{mode !== 3 && !blind && <button className="outline" onClick={() => mark(e.ids[0])}>{reviewed.includes(e.ids[0]) ? 'Practiced ✓' : 'Mark as practiced'}</button>}
 {mode !== 1 && (mode === 4 || reveal) && <button className="primary" onClick={() => {
              setIndex(index + 1);
              reset();
            }}>Next sign <ChevronRight size={18} /></button>}</div></>}
 </div><div className="pad">{bsl?<BslPlayer key={[mode,index,e.title].join('-')} entry={e} blind={blind}/>:<Player key={mode + '-' + index + '-' + e.title} entry={e} blind={blind} compact={mode !== 0} />}</div></div>
 <div className="progress"><h3>Practice progress</h3><p>{progress} of {vocab.length} vocabulary signs practiced</p><progress max={vocab.length} value={progress} /></div>
 </section>;
}
