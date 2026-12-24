'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, BookOpen, GraduationCap, Bookmark, Settings, Accessibility, X, ArrowRight, Share2, Mic, Lightbulb, Hand, Flag, Search, BookMarked, ExternalLink, UserRound, Square, Check, Info, Shuffle } from 'lucide-react';
import { catalog, categories, Entry, normalize, match, spell, tips, gloss } from './catalog';
import { Player } from './player';
import { Generation } from './generation';
import { Approved, approved } from './approved';
import { Dictionary } from './dictionary';
import { Queue } from './queue';
import { passage, limit, type Part } from './passage';
import { Learn } from './learn';
type Profile = {
  saved: string[];
  reviewed: number[];
};
type Cloud = {
  watch: (callback: (email: string, p: Profile) => void) => () => void;
  save: (p: Profile) => Promise<void>;
  auth: (provider: string, email: string) => Promise<void>;
  report: (phrase: string, note: string) => Promise<void>;
  generate?: (text:string)=>Promise<string>;
  suggest?: (q: string) => Promise<number[]>;
};
declare global {
  interface Window {
    sbCloud?: Cloud;
  }
}
const navigation = ['Translate', 'Phrase library', 'Learn', 'Saved'],
  icons = [MessageCircle, BookOpen, GraduationCap, Bookmark];
const first = catalog[0],
  defaults = {
    theme: 'Automatic',
    size: 'Default',
    contrast: false,
    motion: false
  };
const empty: Profile = {
  saved: [],
  reviewed: []
};
const suggestions = ['Can we have food together?', 'What is your name?', 'Nice to meet you!', 'Thank you!', 'I am learning ASL.', 'Can you repeat that?'];
const credit = 'https://aslsignbank.com/about/conditions/';
function remember(name: string, value: unknown) {
  try {
    localStorage.setItem('sb-' + name, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function read<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('sb-' + name) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function FlagUS() {
  return <svg width="29" height="20" aria-hidden="true" viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff" />{[0, 1, 2, 3, 4, 5, 6].map(n => <rect key={n} width="30" y={n * 3.07} height="1.54" fill="#df3149" />)}<path fill="#204497" d="M0 0h13v10.8H0z" />{Array.from({
      length: 20
    }, (_, i) => <circle key={i} cx={1.4 + i % 5 * 2.5} cy={1.4 + Math.floor(i / 5) * 2.6} r=".56" fill="white" />)}</svg>;
}
function Top({
  tab,
  navigate,
  dialog,
  cloud
}: {
  tab: number;
  navigate: (n: number) => void;
  dialog: (s: string) => void;
  cloud: boolean;
}) {
  return <header><div className="mast"><button className="brand" onClick={() => navigate(0)}><svg viewBox="0 0 64 32" width="52" aria-hidden="true" fill="none" stroke="var(--blue)" strokeWidth="6.5"><path d="M4 28C10 6 34 3 44 28M21 28C30 4 54 5 60 28" /></svg>SignBridge</button>
 <nav>{navigation.map((m, i) => {
          const Icon = icons[i];
          return <button key={m} onClick={() => navigate(i)} aria-current={i === tab ? 'page' : undefined}><Icon />{m}</button>;
        })}</nav>
 <div className="tools"><button className="icon" title="Accessibility" aria-label="Accessibility" onClick={() => dialog('Accessibility')}><Accessibility /></button><button className="icon" aria-label="Settings" title="Settings" onClick={() => dialog('Settings')}><Settings /></button>{cloud && <button className="icon" aria-label="Account" onClick={() => dialog('Account')}><UserRound /></button>}</div>
 </div></header>;
}
function MyDialog({
  title,
  close,
  children
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog aria-label={title} ref={ref} onCancel={close} onClick={e => {
    if (e.target === ref.current) close();
  }}><div className="modal"><div className="spread"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X /></button></div>{children}</div></dialog>;
}
export default function Home() {
  const [parts,setParts]=useState<Part[]>([]), [position,setPosition]=useState(0);
  const playback=useRef({speed:1,mirror:false,gloss:true});
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState(0),
    [input, setInput] = useState(first.title),
    [entry, setEntry] = useState<Entry | null>(first),
    [revision, setRevision] = useState(0),
    [dialog, setDialog] = useState(''),
    [prefs, setPrefs] = useState(defaults),
    [profile, setProfile] = useState(empty),
    [message, setMessage] = useState(''),
    [cat, setCat] = useState(-1),
    [query, setQuery] = useState(''),
    [listening, listen] = useState(false),
    [mic, setMic] = useState(false),
    [note, setNote] = useState(''),
    [cloud, setCloud] = useState<Cloud>(),
    [user, setUser] = useState(''),
    [email, setEmail] = useState(''),
    [ai, setAi] = useState<number[]>([]),
    [busy, setBusy] = useState(false),
    [link, setLink] = useState(''),
    [portable, setPortable] = useState(false);
  const selection=parts[position]?.text ?? input;
  const review = !dirty && entry && approved(selection);
  const timer = useRef<number>(0),
    audio = useRef<{
      abort: () => void; stop: () => void;
    } | null>(null),
    field = useRef<HTMLTextAreaElement>(null),
    request = useRef(0);
  function toast(m: string) {
    setMessage(m);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 3600);
  }
  function cancelVoice(){
    const recorder=audio.current;
    audio.current=null;
    recorder?.abort();
    listen(false);
  }
  function navigate(i: number, c = -1) {
    cancelVoice();
    setQuery('');
    setCat(c);
    setTab(i);
    window.scrollTo(0, 0);
  }
  function load(e: Entry, text = e.title) {
    setDirty(false);
    request.current++;
    setAi([]);
    setParts([]);
    setPosition(0);
    setInput(text);
    setEntry(e);
    setRevision(r => r + 1);
    navigate(0);
  }
  function showPart(i:number, list=parts){
    if (!list[i]) return;
    request.current++;
    setAi([]);
    setPosition(i);
    setEntry(list[i].entry);
    setRevision(r=>r+1);
  }
  function translate(text=input){
    if(audio.current){audio.current.stop();return}
    if (!text.trim())return;
    const list=passage(text);
    setDirty(false);
    setInput(text);
    setParts(list);
    if (list.length) showPart(0,list);
    else {setPosition(0);setEntry(null)}
  }
  function persist(p: Profile) {
    setProfile(p);
    if (user && cloud) cloud.save(p).then(() => toast('Saved to your account')).catch(() => toast('Cloud save failed. Please try again.'));else if (!remember('local', p)) toast('Storage is unavailable. Changes will last until you close this page.');
  }
  function change(p: Partial<typeof prefs>) {
    const next = {
      ...prefs,
      ...p
    };
    setPrefs(next);
    remember('prefs', next);
  }
  function save(e: Entry) {
    const exists = profile.saved.includes(savedKey(e));
    toast(exists ? 'Removed from saved' : user ? 'Saving to your account…' : 'Saved on this device');
    persist({
      ...profile,
      saved: exists ? profile.saved.filter(t => t !== savedKey(e)) : [savedKey(e), ...profile.saved]
    });
  }
  useEffect(() => {
    setPrefs(read('prefs', defaults));
    setProfile(read('local', empty));
    setPortable(location.protocol === 'file:');
    setMic('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
    function route() {
      const q = new URLSearchParams(location.hash.slice(1)).get('phrase');
      if (q && q.length<=limit) {navigate(0); translate(q)}
    }
    route();
    window.addEventListener('hashchange', route);
    let stop: (() => void) | undefined;
    function connect() {
      if (window.sbCloud) {
        stop?.();
        setCloud(window.sbCloud);
        stop = window.sbCloud.watch((name, p) => {
          setUser(name);
          setProfile(name ? p : read('local', empty));
        });
      }
    }
    connect();
    window.addEventListener('sb-ready', connect);
    if (process.env.NEXT_PUBLIC_INTEGRATIONS === 'enabled' && !window.sbCloud && !window.sbAvatar) {
      const script = document.createElement('script');
      script.src = (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/integrations.js';
      script.async = true;
      document.head.append(script);
    }
    return () => {
      window.removeEventListener('hashchange', route);
      window.removeEventListener('sb-ready', connect);
      stop?.();
      cancelVoice();
    };
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.theme = prefs.theme;
    html.dataset.contrast = String(prefs.contrast);
    html.dataset.reduce = String(prefs.motion);
    html.style.fontSize = ({
      Default: 100,
      Large: 115,
      Larger: 130
    }[prefs.size] || 100) + '%';
  }, [prefs]);
  function dictate() {
    if (listening) { audio.current?.stop(); return }
    type Speech={
      lang:string; continuous:boolean; interimResults:boolean;
      start:()=>void; stop:()=>void; abort:()=>void;
      onresult:(e:{results:ArrayLike<ArrayLike<{transcript:string}> & {isFinal:boolean}>})=>void;
      onend:()=>void; onerror:(e:{error:string})=>void;
    };
    const w=window as unknown as Record<string,new()=>Speech>;
    const SpeechInput=w.SpeechRecognition || w.webkitSpeechRecognition;
    if(!SpeechInput){setDialog('Voice input');return}
    try{
      const s=audio.current=new SpeechInput();
      s.lang='en-US';
      s.continuous=true;
      s.interimResults=true;
      let finalText='', preview='', capped=false;
      s.onresult=e=>{
        if(audio.current!==s || capped)return;
        const results=Array.from(e.results);
        const join=(items:typeof results)=>items.map(r=>r[0].transcript.trim()).filter(Boolean).join(' ');
        finalText=join(results.filter(r=>r.isFinal));
        preview=join(results);
        if(!preview)return;
        setInput(preview.slice(0,limit));
        setDirty(true);
        setParts([]);
        setEntry(null);
        if(preview.length>=limit){capped=true;s.stop()}
      };
      s.onerror=e=>{
        if(audio.current!==s)return;
        if(e.error!=='aborted')toast('Dictation stopped. Check your transcript or microphone access.');
      };
      s.onend=()=>{
        if(audio.current!==s)return;
        audio.current=null;
        listen(false);
        if(capped){toast('Character limit reached. Check the last sentence before translating.');return}
        if(finalText && finalText===preview)translate(finalText);
        else if(preview)toast('Review your transcript, then select Translate.');
      };
      s.start();
      listen(true);
    }catch{audio.current=null;listen(false);toast('Dictation unavailable. Try keyboard dictation.')}
  }
  const savedKey = (e: Entry) => e.spell && !e.title.startsWith('My name') ? 'Spell ' + e.title : e.title;
  const active = entry && profile.saved.includes(savedKey(entry));
  const filtered = (tab === 3 ? profile.saved.map(t => match(t) || spell(t)).filter(Boolean) as Entry[] : catalog).filter(e => (cat === -1 || e.cat === cat) && [e.title, ...e.aliases, categories[e.cat]].some(x => normalize(x).includes(normalize(query))));
  const waiting = entry === null;
  const prompt = waiting && !input.trim();
  const relatedMeal=/^(?:are you|will you be|r u) (?:free|available) for (breakfast|lunch|dinner)$/i.exec(normalize(selection))?.[1];
  const report = 'SignBridge correction\nPhrase: ' + (entry?.title || '') + '\nRecordings: ' + entry?.ids.join(', ') + '\n' + note;
  const localSpell = spell(selection.trim());
  const emptyResult = <div className="unavailable lookup"><BookMarked size={39} /><h2>{prompt ? 'Ready to sign' : selection.trim().includes(' ')? 'No full phrase match':'Word lookup'}</h2><p>{prompt ? 'Type an English word or phrase to begin.' : 'This wording is outside the practice library.'}</p>
 {cloud?.generate && !prompt && <Generation key={"ai"+revision} text={selection} generate={cloud.generate}/> }
 {relatedMeal && <div className="wordStudy"><h3>Asking someone to join you?</h3><p>This related phrase is an invitation. It does not ask about availability.</p><button className="outline" onClick={()=>{const q='Would you like to join me for '+relatedMeal+'?';load(match(q)!,q)}}>Would you like to join me for {relatedMeal}?</button></div>}
 {!prompt && <Dictionary key={revision} text={selection}/>}
 {!prompt && localSpell && <button className="outline" onClick={() => load(localSpell, 'Spell ' + localSpell.title)}>Fingerspell “{localSpell.title}”</button>}
 {cloud?.suggest && !prompt && selection.length<=500 && <><button disabled={busy} className="outline" onClick={async () => {
        const key = ++request.current;
        setBusy(true);
        try {
          const result = await cloud.suggest!(selection);
          if (key === request.current) {
            setAi(result);
            if (!result.length) toast('No close matches found.');
          }
        } catch {
          toast('Suggestions unavailable.');
        } finally {
          setBusy(false);
        }
      }}>Find similar phrases with AI</button><small>Sends this text to the matching service. Omit personal details.</small>
 {!!ai.length && <><h3>AI suggestions · choose a meaning</h3>{ai.map(i => catalog[i] && <button className="link" key={i} onClick={() => load(catalog[i])}>{catalog[i].title}</button>)}</>}</>}
 <button className="link" onClick={() => navigate(1)}>Browse phrase library <ArrowRight size={16} /></button></div>;
  return <>
 <Top tab={tab} navigate={navigate} dialog={setDialog} cloud={!!cloud} />
 <main>
 {tab === 0 ? <><h1 className="sr-only">English to American Sign Language</h1>
 <div className="split translate">
 <section className="english">
 <div className="head"><h2><FlagUS />English</h2><button className="icon" aria-label="Clear text" onClick={() => {
                cancelVoice();
                setDirty(false);
                request.current++; setParts([]); setPosition(0); setInput('');
                setEntry(null);
                setAi([]);
                field.current?.focus();
              }}><X /></button><span className="direction"><ArrowRight /></span></div>
 <div className="englishBody">
 <textarea ref={field} aria-label="English text" maxLength={limit} readOnly={listening} className={input.length>90 ? "longInput" : ""} placeholder="Enter a word, sentence or speech" value={input} onChange={e => {
                setParts([]); setPosition(0); setInput(e.target.value);
                setDirty(true);
                setEntry(null);
                setAi([]);
                request.current++;
              }} onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  translate();
                }
              }} />
 <div className="inputActions"><button className="mic icon" aria-label={listening ? 'Stop listening' : 'Voice input'} title={mic ? 'Dictate in English' : 'Voice input options'} aria-pressed={listening} onClick={dictate}>{listening ? <Square fill="currentColor" /> : <Mic />}</button><span>{listening ? 'Listening…' : input.length.toLocaleString('en-US') + ' / 20,000'}</span>
 <button className="primary" disabled={listening || !input.trim()} onClick={() => translate()}>Translate <ArrowRight size={20} /></button></div>
 {parts.length>1 ? <Queue parts={parts} position={position} select={showPart}/> : <div className="suggest"><h3><Lightbulb />Try a phrase</h3><div className="chips">{suggestions.map(t => <button key={t} onClick={() => load(match(t)!, t)}>{t}</button>)}</div></div>}
 </div></section>
 <section className="asl"><div className="head"><h2><span className="hands"><Hand /><Hand /></span>American Sign Language</h2>
 <div className="row"><button className="icon" aria-label={active ? 'Remove from saved' : 'Save phrase'} title={active ? 'Unsave' : 'Save'} disabled={!entry} aria-pressed={!!active} onClick={() => entry && save(entry)}><Bookmark fill={active ? 'currentColor' : 'none'} /></button><button className="icon" aria-label="Share" title="Share" disabled={!entry} onClick={() => {
                  if (entry) {
                    setLink(portable ? entry.title + ' — ' + entry.ids.map(n => 'https://aslsignbank.com/dictionary/gloss/' + n + '.html').join(' ') : location.origin + location.pathname + '#phrase=' + encodeURIComponent(entry.spell && !entry.title.startsWith('My name') ? 'Spell ' + entry.title : entry.title));
                    setDialog('Share');
                  }
                }}><Share2 /></button></div></div>
 <div className="result">
 {parts.length>1 && <div className="nowReading" aria-live="polite"><strong>{position+1} / {parts.length}</strong><span>{selection}</span></div>}
 {entry && !review && (revision>0 || entry.ids.length>1) && <div className="modeLabel">{entry.spell?'Fingerspelling practice':entry.ids.length>1?'Sign-by-sign practice · Unreviewed':'Dictionary recording'}{!entry.spell && normalize(selection)!==normalize(entry.title) && <span> · {entry.title}</span>}</div>}
 <span className="sr-only" role="status">{entry ? 'Showing ' + entry.title : dirty || prompt ? '' : 'No reliable match'}</span>{review ? <Approved key={revision} review={review} onComplete={()=>showPart(position+1)}/> : entry ? <Player key={revision} entry={entry} compact preferences={playback.current} onComplete={()=>{if(position+1<parts.length)showPart(position+1)}} auto={revision > 0 && !prefs.motion && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches} /> : dirty && input.trim() ? <div className="unavailable"><h2>Ready to translate</h2><p>Select Translate or press Enter.</p></div> : emptyResult}</div></section>
 </div>
 {entry && <div className="infoRow"><button className="textbutton" onClick={() => setDialog('Sign breakdown')}><Info size={16} />{entry.ids.length > 1 ? 'Sign-by-sign practice' : 'Dictionary video'} · Sign breakdown</button>
 {entry.lesson && <a target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v=' + entry.lesson + 's'}>Full phrase lesson <ExternalLink size={14} /></a>}
 <button className="textbutton" onClick={() => {
            setNote('');
            setDialog('Report a translation');
          }}><Flag size={15} />Report</button></div>}
 <div className="spread explore"><h2>Explore phrases</h2><button className="link" onClick={() => navigate(1)}>View library <ArrowRight size={18} /></button></div>
 <div className="tiles">{['Greetings|& Introductions', 'Family|& Relationships', 'Food|& Dining', 'Travel|& Transportation'].map((t, i) => <button key={i} className={'tile t' + i} onClick={() => navigate(1, i)}><span>{t.split('|')[0]}<br />{t.split('|')[1]}</span><i aria-hidden="true" style={{backgroundImage:'url('+(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/topics.webp)'}} /></button>)}</div>
 {entry && <section className="notes"><h2>{entry.title}</h2><p>{entry.usage}</p><button className="link" onClick={() => setDialog('Sign breakdown')}>View signing instructions <ArrowRight size={16} /></button>
 <h3>Related phrases</h3><div className="chips">{catalog.filter(x => x.cat === entry.cat && x.title !== entry.title).slice(0, 4).map(x => <button key={x.title} onClick={() => load(x)}>{x.title}</button>)}</div></section>}
 </> : tab === 2 ? <Learn open={load} reviewed={profile.reviewed} mark={n => persist({
        ...profile,
        reviewed: [...new Set([...profile.reviewed, n])]
      })} /> : <section>
 <div className="spread"><h1>{navigation[tab]}</h1>{filtered.length > 0 && <button className="link" onClick={() => load(filtered[Math.floor(Math.random() * filtered.length)])}><Shuffle size={18} />Random phrase</button>}</div>
 {tab === 3 && <p>{user ? 'Synced with your account.' : 'Saved in this browser on this device.'}</p>}
 <div className="search"><Search /><input aria-label="Search phrases" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search words, phrases or topics" /></div>
 {tab===1 && !query.trim() && <p>Search 3,446 ASL Signbank entries by word or explore {catalog.length} local words and phrases.</p>}
 {tab===1 && cat===-1 && query.trim() && <Dictionary key={query} text={query} library/>}
 <div className="tabs">{['All topics', ...categories].map((c, i) => <button key={i} aria-pressed={cat === i - 1} onClick={() => setCat(i - 1)}>{c}</button>)}</div>
 <p role="status">{filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}</p>
 {!filtered.length ? <div className="unavailable"><Bookmark /><h2>{tab === 3 && !profile.saved.length ? 'Save your first phrase' : 'No local phrase matches'}</h2><button className="link" onClick={() => navigate(1)}>Browse all phrases <ArrowRight size={16} /></button></div> : <div className="library">{filtered.map(e => <div className="entry" key={e.title}><button onClick={() => load(e)}><small>{categories[e.cat]}</small><h3>{e.title}</h3><p>{e.usage}</p></button><button className="icon" aria-label={'Save ' + e.title} aria-pressed={profile.saved.includes(savedKey(e))} onClick={() => save(e)}><Bookmark fill={profile.saved.includes(savedKey(e)) ? 'currentColor' : 'none'} /></button></div>)}</div>}
 </section>}
 <footer><p>For learning only. SignBridge cannot replace a qualified interpreter in medical, legal or emergency settings.</p>
 <p>Individual videos (ASL Signbank, 2026). Sign-by-sign practice uses separate clips. These sequences have not been reviewed by Deaf signers or ASL linguists.</p>
 <p>Hochgesang, J. A., Crasborn, O., &amp; Lillo-Martin, D. (2017–2026). <a href="https://aslsignbank.com">ASL Signbank</a>. <a href="https://doi.org/10.6084/m9.figshare.9741788">DOI</a> · <a href={credit}>Usage terms</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · Full phrase lessons by Learn How to Sign.</p></footer>
 </main>
 {dialog && <MyDialog title={dialog} close={() => setDialog('')}>
 {dialog === 'Sign breakdown' && entry && <><p>Individual dictionary recordings. A fluent signer may connect these signs differently.</p><h3>{entry.title}</h3><p>{entry.usage}</p>{entry.ids.map((n, i) => <div className="instruction" key={i}><b>{i + 1}. {gloss(n)}</b><p>{tips[n]}</p><a href={'https://aslsignbank.com/dictionary/gloss/' + n + '.html'} target="_blank" rel="noreferrer">ASL Signbank, 2026 <ExternalLink size={13} /></a></div>)}</>}
 {dialog === 'Settings' && <><label>Appearance<select className="field" value={prefs.theme} onChange={e => change({
            theme: e.target.value
          })}>{['Automatic', 'Light', 'Dark'].map(t => <option key={t}>{t}</option>)}</select></label><button className="link" onClick={() => setDialog('Accessibility')}>Accessibility <ArrowRight size={16} /></button><p>Text matching runs on this device. Selecting an online dictionary recording contacts ASL Signbank. Voice input may use your browser’s speech service.</p><p>{user ? 'Progress and saved signs sync with your account.' : 'Progress and saved signs stay in this browser.'}</p></>}
 {dialog === 'Accessibility' && <><label>Text size<select className="field" value={prefs.size} onChange={e => change({
            size: e.target.value
          })}>{['Default', 'Large', 'Larger'].map(t => <option key={t}>{t}</option>)}</select></label>
 <label><input type="checkbox" checked={prefs.contrast} onChange={e => change({
            contrast: e.target.checked
          })} /> High contrast</label>
 <label><input type="checkbox" checked={prefs.motion} onChange={e => change({
            motion: e.target.checked
          })} /> Reduce motion</label><p>Press Enter to translate or Shift+Enter for a new line. With a playback button focused, use the left and right arrow keys to step through frames.</p></>}
 {dialog === 'Voice input' && <p>Speech recognition is unavailable in this browser. Use the dictation key on your keyboard in the English text box.</p>}
 {dialog === 'Share' && <><p>{portable ? 'Share the original sign recordings in sequence.' : 'Anyone with site access can open this phrase.'}</p><textarea readOnly className="field" value={link} onFocus={e => e.target.select()} aria-label="Share text" /><div className="row"><button className="primary" onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setDialog('');
              toast('Copied');
            } catch {
              document.querySelector<HTMLTextAreaElement>('dialog textarea')?.select();
            }
          }}>Copy</button>
 {typeof navigator !== 'undefined' && !!navigator.share && <button className="outline" onClick={() => navigator.share({
            text: link
          }).catch(() => {})}>Share</button>}</div></>}
 {dialog === 'Report a translation' && <><p>{entry?.title}</p><textarea className="field" placeholder="Describe the issue. Omit personal information." aria-label="Correction" maxLength={1500} value={note} onChange={e => setNote(e.target.value)} />
 {cloud ? <button disabled={!note.trim() || busy} className="primary" onClick={async () => {
          setBusy(true);
          try {
            await cloud.report(entry!.title, note);
            setDialog('');
            toast('Report submitted');
          } catch {
            setNote(note);
            setMessage('Report failed. Please retry.');
          } finally {
            setBusy(false);
          }
        }}>Submit report</button> : <><p>Download a report to give the site maintainer. Nothing is sent automatically.</p>{note.trim() && <a className="link" download="signbridge-report.txt" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(report)}>Download report</a>}</>}</>}
 {dialog === 'Account' && cloud && <><p>{user || 'Sign in to sync saved phrases and learning progress.'}</p>{!user && <input className="field" type="email" placeholder="Email" aria-label="Email" value={email} onChange={e => setEmail(e.target.value)} />}{(user ? ['Sign out'] : ['Email link', 'Google', 'Apple']).map(provider => <button className="outline" key={provider} disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            await cloud.auth(provider, email);
            setDialog('');
            if (provider === 'Email link') toast('Check your email for the sign-in link.');
          } catch {
            setMessage('Sign-in failed. Check the address and provider settings.');
          } finally {
            setBusy(false);
          }
        }}>{provider}</button>)}</>}
 {message && <p role="status">{message}</p>}
 </MyDialog>}
 {!dialog && message && <div className="toast" role="status"><Check size={18} />{message}</div>}
 </>;
}
