'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, ChevronDown, MessageCircle, BookOpen, GraduationCap, Bookmark, Settings, Accessibility, X, ArrowRight, Share2, Mic, Lightbulb, Flag, Search, BookMarked, ExternalLink, UserRound, Square, Check, Info, Shuffle } from 'lucide-react';
import { catalog, categories, Entry, normalize, match, spell, tips, gloss } from './catalog';
import { cslCatalog, cslPassage, cslSearch, cslSaved, cslKey, cslWord, cslCode, cslSource, cslExamples, cslCategories, cslChoices } from './csl';
import {extra,nativeLabel} from './native';
import {DirectoryResults} from './directoryResults';
import {lessons,isInstitutional,platforms} from './lessons';
import {detect} from './context';
import {localMedia,localSigns} from './localSigns';
import {frenchLabel,englishLabel} from './french';
import {inputs,sourceCodes,sourceFor,inputExamples,regionalMeaning,type Source,type Target} from './inputLanguages';
import {chineseForms,hasHan,zhKey} from './bilingual';
import {bslSpell,bslCatalog,bslVocabulary,bslExamples,bslWord,bslUrl,bslSaved,bslSearch,bslKey} from './bsl';
import {BslPlayer} from './bsl-player';
import { Player } from './player';
import { Generation } from './generation';
import { Approved, approved } from './approved';
import { Dictionary } from './dictionary';
import {stream,streams,searchStreams} from './streams';
import {translatePassage,choose,pending,spellMissing,labelOf,planKey,readPlan} from './translator';
import {concept} from './concepts';
import { Queue } from './queue';
import { limit, type Part } from './passage';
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
const defaults = {
    theme: 'Automatic',
    size: 'Default',
    contrast: false,
    motion: false
  };
const empty: Profile = {
  saved: [],
  reviewed: []
};
const flags = {dgs:'🇩🇪',ksl:'🇰🇷', lsf:'🇫🇷', auslan:'🇦🇺', asl:'🇺🇸', bsl:'🇬🇧', csl:'🇨🇳' };
const targets={dgs:'German Sign Language',ksl:'Korean Sign Language',auslan:'Auslan',lsf:'French Sign Language',asl:'American Sign Language',csl:'Chinese Sign Language',bsl:'British Sign Language'};
function targetFor(value:string|null):Target{return value==='dgs'||value==='ksl'||value==='auslan'||value==='lsf'||value==='bsl'||value==='csl'?value:'asl'}
const suggestions = ['What’s on your mind today?', 'Can we have food together?', 'What is your name?', 'Nice to meet you!', 'Thank you!', 'I am learning ASL.', 'Can you repeat that?'];
function displayText(e:Entry,source:Source){
  if(extra(source))return nativeLabel(e.title,source)??e.title;
  const lesson=lessons.get(e.ids[0]);if(lesson)return source==='fr'?lesson.fr:source==='zh'?lesson.zh:lesson.en;
  if(e.plan)return e.title;
  const external=stream(e.ids[0]);
  if(external)return (source==='fr'?external.fr:source==='zh'?external.zh:'')||e.title;
  if(source==='fr')return frenchLabel(e.title)??e.title;
  const zh=source==='zh';
  if(localMedia(e.ids[0]))return zh&&e.zh?e.zh:e.title;
  if(bslWord(e.ids[0]))return e.spell?'Spell '+e.title:zh&&e.zh?e.zh:e.title;
  if(!zh)return e.title;
  if(e.zh)return cslSaved(cslKey(e))===e?e.zh:e.title;
  return chineseForms(e.title)[0]??e.title;
}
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
function LanguageFlag({flag}: {flag:string}) {
  return <span className="languageFlag" aria-hidden="true">{flag}</span>;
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
  const [lang,setLang]=useState<Target>('asl'),csl=lang==='csl',bsl=lang==='bsl',asl=lang==='asl',[sourceCode,setSource]=useState<Source>('en');
  const [automatic,setAutomatic]=useState(true);
  const mandarin=sourceCode==='zh', french=sourceCode==='fr';
  const local=isInstitutional(lang)||lang==='lsf'||lang==='auslan'?localSigns[lang]:null;
  const shortName=lang==='auslan'?'Auslan':lang.toUpperCase();
  const [pageSize,setPageSize]=useState(48);
  const library=local?local.catalog:bsl?bslCatalog:csl?cslCatalog:catalog;
  const topics=csl?cslCategories:categories;
  const [parts,setParts]=useState<Part[]>([]), [position,setPosition]=useState(0);
  const playback=useRef({speed:1,mirror:false,gloss:true});
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState(0),
    [input, setInput] = useState(''),
    [entry, setEntry] = useState<Entry | null>(null),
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
  const review = asl && !dirty && entry && approved(selection);
  const [composing,setComposing]=useState(false);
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
  function clearTranslation() {
    cancelVoice();
    setDirty(false);
    request.current++; setParts([]); setPosition(0); setInput('');if(automatic)setSource('en');
    setEntry(null);
    setAi([]);
  }
  function navigate(i: number, c = -1) {
    cancelVoice();
    setPageSize(48);
    setQuery('');
    setCat(c);
    setTab(i);
    window.scrollTo(0, 0);
  }
  function load(e: Entry, text = displayText(e,sourceCode)) {
    setDirty(false);
    if(e.plan&&e.plan.source!==sourceCode)setSource(e.plan.source);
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
  function translate(text=input,output=lang,source=sourceCode){
    if(audio.current){audio.current.stop();return}
    if (!text.trim())return;
    const list=translatePassage(text,source,output);
    setDirty(false);
    setInput(text);
    setParts(list);
    if (list.length) showPart(0,list);
    else {setPosition(0);setEntry(null)}
  }
  function switchInput(source:Source){
    cancelVoice();
    setSource(source);
    remember('input-language',source);
    if(!dirty && !parts.length && entry && !entry.plan && input===displayText(entry,sourceCode)){
      setInput(displayText(entry,source));
    }else if(input.trim() && !dirty){
      translate(input,lang,source);
    }
  }
  function switchLanguage(output:Target){
    cancelVoice();
    setLang(output);
    remember('target',output);
    setQuery('');setPageSize(48);setCat(-1);
    request.current++;setAi([]);
    if(input.trim()) translate(input,output);
    else {setEntry(null);setParts([]);setPosition(0)}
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
    function route(event?: Event) {
      const params=new URLSearchParams(location.hash.slice(1));
      const q=params.get('phrase');
      if(['hksl','jsl'].includes(params.get('lang')??'')||params.get('from')==='ja'){
        clearTranslation();navigate(0);toast('This language is no longer available. Choose another language.');return;
      }
      const output=targetFor(params.get('lang')??(q?'asl':read<string>('target','asl')));
      const chinese=output==='csl';
      setLang(output);
      setAutomatic(!params.has('from') && read('auto-input','on')==='on');
      const source=sourceFor(params.get('from')??(q?detect(q):read<string>('input-language','en')));
      setSource(source);
      if(q?.trim() && q.length<=limit){
        const study=readPlan(params.get('study')??'',output);
        if(study&&study.title===q){navigate(0);setInput(q);setDirty(false);setParts([{text:q,entry:study}]);showPart(0,[{text:q,entry:study}]);return}
        const selected=chinese && cslSaved(params.get('key')||'');
        if(selected && [selected.title,selected.zh,...selected.aliases,...(source==="fr"?[frenchLabel(selected.title)]:[])].includes(q))load(selected,q);
        else {navigate(0);translate(q,output,source)}
      } else if (event) {
        clearTranslation();
        navigate(0);
      }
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
  useEffect(()=>{
    if(tab!==0||!dirty||composing||listening||!input.trim())return;
    const id=window.setTimeout(()=>translate(input,lang,sourceCode),input.length>500?380:180);
    return ()=>window.clearTimeout(id);
  },[input,sourceCode,lang,tab,composing,listening,dirty]);
  useEffect(()=>{
    if(!isInstitutional(lang)||tab!==0||(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
    const link=document.createElement('link');
    link.rel='preconnect';
    link.href=new URL(platforms[lang][1]).origin;
    document.head.appendChild(link);
    return ()=>link.remove();
  },[lang,tab]);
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
      s.lang=inputs[sourceCode].locale;
      s.continuous=true;
      s.interimResults=true;
      let finalText='', preview='', capped=false;
      s.onresult=e=>{
        if(audio.current!==s || capped)return;
        const results=Array.from(e.results);
        const join=(items:typeof results)=>items.map(r=>r[0].transcript.trim()).filter(Boolean).join(mandarin||sourceCode==='yue'?'':' ');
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
  const savedKey = (e: Entry) => e.plan||stream(e.ids[0])?planKey(e,lang,sourceCode):local?local.key(e):bsl?bslKey(e):e.zh ? (cslSaved(cslKey(e))===e ? cslKey(e) : 'csl-text:'+e.title) : e.spell && !e.title.startsWith('My name') ? 'Spell ' + e.title : e.title;
  const active = entry && profile.saved.includes(savedKey(entry));
  const saved=useMemo(()=>tab===3 ? profile.saved.flatMap(t=>{
    if(t.startsWith('study:')){
      const e=readPlan(t,lang);
      return e?[e]:[];
    }
    const item=local?local.saved.get(t):bsl?bslSaved(t):csl ? (t.startsWith('csl-text:')?cslPassage(t.slice(9))[0]?.entry:cslSaved(t)) : /^(?:csl|bsl|lsf|auslan|jsl|ksl|hksl|dgs)(?:-text|-spell)?:/.test(t)?null:match(t)||spell(t);
    return item?[item]:[];
  }):[],[tab,profile.saved,lang,local,bsl,csl]);
  const items=tab===3?saved:library;
  const searchText=regionalMeaning(query,automatic?detect(query):sourceCode)??(french?englishLabel(query):undefined)??concept(query,sourceCode)??query;
  const examples=useMemo(()=>inputExamples(sourceCode,lang),[sourceCode,lang]);
  const filterKey=hasHan(searchText)?zhKey(searchText):normalize(searchText);
  const filtered=tab!==1&&tab!==3?[]:local?local.search(items,cat,searchText):bsl?bslSearch(items,cat,searchText):csl?cslSearch(items,cat,searchText):items.filter(e =>
    (cat === -1 || e.cat === cat) && (hasHan(searchText)
      ? chineseForms(e.title).some(x=>zhKey(x).includes(filterKey))
      : [e.title,...e.aliases,categories[e.cat]].some(x=>normalize(x).includes(filterKey))));
  const remoteResults=useMemo(()=>tab===1&&cat===-1&&(local||asl)?searchStreams(lang,searchText,pageSize+1):[],[tab,cat,lang,searchText,pageSize,local,asl]);
  const results=remoteResults.length?[...filtered,...remoteResults]:filtered;
  const target=<label className="targetSelect">
    <LanguageFlag flag={flags[lang]}/>
    <span>{targets[lang]}</span><ChevronDown size={17} aria-hidden="true"/>
    <select aria-label="Sign language" value={lang} onChange={ev=>switchLanguage(targetFor(ev.target.value))}>
      {(['asl','auslan','bsl','csl','lsf','ksl','dgs'] as const).map(code => {
        const name=code==='auslan'?'Australian Sign Language (Auslan)':targets[code]+' ('+code.toUpperCase()+')';
        return <option key={code} value={code} aria-label={name}>{flags[code]} {name}</option>;
      })}
    </select>
  </label>;
  function pickSign(index:number,id:number){
    if(!entry)return;
    const selected=id===-1?spellMissing(entry,index):choose(entry,index,id);
    if(parts.length)setParts(parts.map((p,i)=>i===position?{...p,entry:selected,missing:selected.plan?.spans.filter(s=>!s.ids.length).map(s=>s.text)}:p));
    setEntry(selected);
    setRevision(v=>v+1);
  }
  const requiresChoice=!!entry&&pending(entry);
  const partial=parts[position]?.missing?.length?parts[position].missing:entry?.gap?[entry.gap]:undefined;
  const senses=csl&&!entry?.plan?(parts[position]?.choices || (entry?.ids.length===1?cslChoices(entry.title):[])):[];
  const variants=senses.length>1?senses:[];
  const blank = !input.trim();
  const relatedMeal=/^(?:are you|will you be|r u) (?:free|available) for (breakfast|lunch|dinner)$/i.exec(normalize(selection))?.[1];
  const report = (local?shortName+' · ':bsl?'BSL · ':csl?'NationalCSL-DP · ':'ASL · ')+'SignBridge correction\nPhrase: ' + (entry?.title || '') + '\nRecordings: ' + (local?entry?.ids.map(id=>lessons.get(id)?.source??localMedia(id)?.source??stream(id)?.source):bsl?entry?.ids.map(bslUrl):csl?entry?.ids.map(cslCode):entry?.ids)?.join(', ') + '\n' + note;
  const localSpell = !asl?null:spell(selection.trim());
  const autoPlay=!parts[position]?.guidance?.startsWith('AI')&&revision>0&&!requiresChoice&&!partial?.length&&!prefs.motion&&typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const practice=entry&&(entry.ids.length>1||!!partial?.length||!!entry.plan&&entry.plan.spans.length>1);
  const emptyResult = parts[position]?.blocked?<div className="unavailable lookup">
    <BookMarked size={32}/><h2>Negation unavailable</h2>
    <p>Playing the remaining signs could reverse your meaning. Try another wording or select a different sign language.</p>
  </div>:blank ? <p className="resultHint">Your translation will appear here</p> : isInstitutional(lang) ? <DirectoryResults key={lang} lang={lang} compact query={selection}/> : !asl || french || extra(sourceCode) ? <div className="unavailable lookup"><BookMarked size={36}/>
 <h2>{variants.length?'Choose a meaning':'No reliable '+shortName+' match'}</h2>
 <p>{variants.length?'Choose a dictionary entry below to see the recording.':bsl&&!french?'Try a shorter phrase, or type “Spell” followed by a name in Latin letters.':'Try a shorter phrase or search the phrase library.'}</p>
 <button className="link" onClick={()=>navigate(1)}>Browse phrase library <ArrowRight size={16}/></button></div> : <div className="unavailable lookup"><Dictionary key={revision} text={selection}/>
 {cloud?.generate && !hasHan(selection) && <Generation key={"ai"+revision} text={selection} generate={cloud.generate}/> }
 {relatedMeal && <div className="wordStudy"><h3>Asking someone to join you?</h3><p>This related phrase is an invitation. It does not ask about availability.</p><button className="outline" onClick={()=>{const q='Would you like to join me for '+relatedMeal+'?';load(match(q)!,q)}}>Would you like to join me for {relatedMeal}?</button></div>}

 {localSpell && <button className="outline" onClick={() => load(localSpell, 'Spell ' + localSpell.title)}>Fingerspell “{localSpell.title}”</button>}
 {cloud?.suggest && !hasHan(selection) && selection.length<=500 && <><button disabled={busy} className="outline" onClick={async () => {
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
 {tab!==0 && <div className="libraryLanguage">{target}</div>}
 {tab === 0 ? <><h1 className="sr-only">{inputs[sourceCode].name+' to '+(targets[lang])}</h1>
 <div className="split translate">
 <section className="english">
 <div className="head"><h2><label className="targetSelect"><LanguageFlag flag={automatic&&!input?'🌐':inputs[sourceCode].flag}/><span>{automatic?input?'Auto · '+(extra(sourceCode)?inputs[sourceCode].name:mandarin?'Chinese':french?'French':'English'):'Detect language':inputs[sourceCode].name}</span><ChevronDown size={17} aria-hidden="true"/>
 <select aria-label="Input language" value={automatic?'auto':sourceCode} onChange={ev=>{
     const auto=ev.target.value==='auto';setAutomatic(auto);remember('auto-input',auto?'on':'off');
     switchInput(auto?detect(input):sourceFor(ev.target.value));
   }}>
   <option value="auto">Detect language</option>
   {sourceCodes.map(code=><option key={code} value={code} aria-label={inputs[code].name}>{inputs[code].flag} {inputs[code].name}</option>)}
 </select></label></h2><button className="icon" aria-label="Clear text" onClick={() => {
                clearTranslation();
                field.current?.focus();
              }}><X /></button><span className="direction"><ArrowRight /></span></div>
 <div className="englishBody">
 <textarea onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} ref={field} placeholder="Enter a word or sentence…" aria-label={mandarin?'Chinese text':inputs[sourceCode].name+' text'} lang={inputs[sourceCode].locale} maxLength={limit} readOnly={listening} className={input.length>90 ? "longInput" : ""} value={input} onChange={e => {
                setParts([]); setPosition(0); setInput(e.target.value);if(automatic)setSource(detect(e.target.value));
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
 <div className="inputActions"><button className="mic icon" aria-label={listening ? 'Stop listening' : 'Voice input'} title={mic ? 'Dictate in '+inputs[sourceCode].name : 'Voice input options'} aria-pressed={listening} onClick={dictate}>{listening ? <Square fill="currentColor" /> : <Mic />}</button><span>{listening ? 'Listening…' : input.length.toLocaleString('en-US') + ' / 20,000'}</span>
 <button className="primary" disabled={listening || !input.trim()} onClick={() => translate()}>Translate <ArrowRight size={20} /></button></div>
 {parts.length>1 ? <Queue parts={parts} position={position} select={showPart}/> : <div className="suggest"><h3><Lightbulb />Try a phrase</h3><div className="chips" lang={inputs[sourceCode].locale}>{examples?examples.map(t=><button key={t} onClick={()=>translate(t)}>{t}</button>):!asl?(local?local.examples:bsl?bslExamples:cslExamples).map(e=><button key={e.title} onClick={()=>load(e)}>{mandarin?e.zh:e.title}</button>):suggestions.map(t => {
   const e=match(t)!;
   const label=mandarin?displayText(e,'zh'):t;
   return <button key={t} onClick={()=>load(e,label)}>{label}</button>
 })}{bsl&&!french&&<>
   <button onClick={()=>translate(mandarin?'一、二、三':'One, two, three')}>{mandarin?'一、二、三':'One, two, three'}</button>
   <button onClick={()=>translate(mandarin?'拼写 Emma':'Spell Emma')}>{mandarin?'拼写 Emma':'Spell Emma'}</button>
 </>}</div></div>}
 </div></section>
 <section className="asl"><div className="head"><h2>{target}</h2>
 <div className="row"><button className="icon" aria-label={active ? 'Remove from saved' : 'Save phrase'} title={active ? 'Unsave' : 'Save'} disabled={!entry} aria-pressed={!!active} onClick={() => entry && save(entry)}><Bookmark fill={active ? 'currentColor' : 'none'} /></button><button className="icon" aria-label="Share" title="Share" disabled={!entry} onClick={() => {
                  if (entry) {
                    if(extra(sourceCode)&&!entry.plan){
                      setLink((portable?'https://thealanlu.github.io/signbridge/':location.origin+location.pathname)+'#'+new URLSearchParams({lang,from:regionalMeaning(selection,sourceCode)?sourceCode:'en',phrase:selection}));
                    }else if(entry.plan||stream(entry.ids[0])){
                      const params=new URLSearchParams({lang,from:entry.plan?.source??sourceCode,phrase:entry.title,study:savedKey(entry)});
                      setLink((portable?'https://thealanlu.github.io/signbridge/':location.origin+location.pathname)+'#'+params);
                    }else if(local || bsl || french || extra(sourceCode) || sourceCode==='en-GB' || sourceCode==='en-AU' || regionalMeaning(selection,sourceCode)){
                      const params=new URLSearchParams({lang,from:french&&!englishLabel(selection)?'en':sourceCode,phrase:selection});
                      if(csl&&cslSaved(cslKey(entry))===entry)params.set('key',cslKey(entry));
                      setLink((portable?'https://thealanlu.github.io/signbridge/':location.origin+location.pathname)+'#'+params);
                    }else if(csl){
                      const params=new URLSearchParams({lang:'csl',from:sourceCode,phrase:mandarin && entry.zh && cslSaved(cslKey(entry))===entry?entry.zh:entry.title});
                      if(cslSaved(cslKey(entry))===entry)params.set('key',cslKey(entry));
                      setLink((portable?'https://thealanlu.github.io/signbridge/':location.origin+location.pathname)+'#'+params);
                    }else setLink(portable ? entry.title + ' — ' + entry.ids.map(n => 'https://aslsignbank.com/dictionary/gloss/' + n + '.html').join(' ') : location.origin + location.pathname + '#' + new URLSearchParams({lang:'asl',from:sourceCode,phrase:entry.spell && !entry.title.startsWith('My name')?'Spell '+entry.title:hasHan(selection)&&match(selection)?.title===entry.title?selection:displayText(entry,sourceCode)}));
                    setDialog('Share');
                  }
                }}><Share2 /></button></div></div>
 <div className="result" data-blank={blank}>
 {entry&&parts[position]?.guidance&&<p className="practiceNote">{parts[position].guidance}</p>}
 {parts.length>1 && <div className="nowReading" aria-live="polite"><strong>{position+1} / {parts.length}</strong><span>{selection}</span></div>}
 {entry&&!review&&<div className="modeLabel">
   {practice?<Layers size={16}/>:<BookOpen size={16}/>}
   {isInstitutional(lang)?shortName+' · Dictionary entry':entry.spell?'Fingerspelling practice':requiresChoice?'Choose a meaning':partial?.length?'Partial vocabulary practice':entry.plan&&practice?(entry.usage.includes('word order')?'Grammar practice':'Vocabulary in input order'):practice?'Practice sequence · Unreviewed':'Dictionary recording'}
   {!entry.spell&&entry.title!==selection&&(hasHan(selection)||normalize(selection)!==normalize(entry.title))&&<span>{entry.title}</span>}
 </div>}
 {!!partial?.length&&<p className="omitted">Unmatched · {[...new Set(partial)].slice(0,14).join(' · ')}{new Set(partial).size>14?' …':''}{entry?' · Only matched signs will play.':''}</p>}
 {asl&&entry?.plan&&partial?.length?<div className="chips spellGaps">{entry.plan.spans.map((s,i)=>
   !s.ids.length&&/^[a-z]{1,24}$/i.test(s.text)&&s.text.length+entry.ids.length<=64?
   <button key={i} onClick={()=>pickSign(i,-1)}>Fingerspell “{s.text}”</button>:null)}</div>:null}
 {entry?.plan?.spans.some(s=>s.spelled)&&<p className="practiceNote">Fingerspelled · {entry.plan.spans.filter(s=>s.spelled).map(s=>s.text).join(', ')}</p>}
 {entry?.plan&&entry.plan.spans.some(s=>s.choices)&&<details className="choicePanel" key={position+'-'+entry.title} open={requiresChoice||undefined}>
   <summary>{requiresChoice?'Select the intended sign to play':'Alternative signs'}</summary>
   {entry.plan.spans.map((s,i)=>s.choices&&<label key={i}>{s.text}
     <select className="field" value={s.pending?'':s.ids[0]} onChange={ev=>pickSign(i,Number(ev.target.value))}>
       <option disabled value="">Choose a meaning…</option>
       {s.choices.map((id,n)=><option key={id} value={id}>{labelOf(id)}{stream(id)?.terms.slice(1,4).length?' · '+stream(id)!.terms.slice(1,4).join(', '):''} · {n+1}</option>)}
     </select>
   </label>)}
 </details>}
 <span className="sr-only" role="status">{entry?'Showing '+entry.title:dirty||blank?'':'Individual signs available for study when matched'}</span>
 {review ? <Approved key={revision} review={review} onComplete={()=>showPart(position+1)}/> :
  requiresChoice ? null : entry ? bsl ? <BslPlayer key={lang+revision} entry={entry} preferences={playback.current} auto={autoPlay}
    onSpell={entry.zh&&!entry.spell&&bslSpell(entry.title)?()=>load(bslSpell(entry.title)!):undefined}
    onComplete={()=>showPart(position+1)}/> :
    <Player key={isInstitutional(lang)?lang:lang+revision} revision={revision} entry={entry} compact prefetch={parts[position+1]?.entry&&!pending(parts[position+1].entry!)?parts[position+1].entry!.ids[0]:undefined} preferences={playback.current} onComplete={()=>showPart(position+1)} auto={autoPlay}/> :
  dirty&&!blank ? <div className="unavailable"><h2>Looking for signs…</h2><p>Press Enter to translate now.</p></div> : emptyResult}
 {entry&&isInstitutional(lang)&&<details key={lang+selection} className="choicePanel">
   <summary>More dictionary results</summary>
   <DirectoryResults key={lang} lang={lang} compact query={lessons.get(entry.ids[0])?.native||selection}/>
 </details>}
 {!!variants.length && <div className="cslVariants"><small>Dictionary entries</small><div className="chips">{variants.map(v=>
   <button key={cslKey(v)} aria-pressed={entry===v} onClick={()=>{
     if(parts.length){const updated=parts.map((p,i)=>i===position?{...p,entry:v,choices:variants,missing:v.gap?[v.gap]:undefined}:p);setParts(updated);showPart(position,updated)}
     else load(v)
   }}>{v.title} · {v.ids.length>1?'Practice':'#'+cslCode(v.ids[0])}</button>)}</div></div>}
 </div></section>
 </div>
 {entry && <div className="infoRow"><button className="textbutton" onClick={() => setDialog('Sign breakdown')}><Info size={16} />Sign breakdown</button>
 {entry.lesson && <a target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v=' + entry.lesson + 's'}>Full phrase lesson <ExternalLink size={14} /></a>}
 <button className="textbutton" onClick={() => {
            setNote('');
            setDialog('Report a translation');
          }}><Flag size={15} />Report</button></div>}
 <div className="spread explore"><h2>Explore phrases</h2><button className="link" onClick={() => navigate(1)}>View library <ArrowRight size={18} /></button></div>
 {isInstitutional(lang)?<div className="chips">{library.slice(0,10).map(e=><button key={e.title} onClick={()=>load(e)}>{e.title}</button>)}</div>:<div className="tiles">{['Greetings|& Introductions', 'Family|& Relationships', 'Food|& Dining', 'Travel|& Transportation'].map((t, i) => <button key={i} className={'tile t' + i} onClick={() => navigate(1, i)}><span>{t.split('|')[0]}<br />{t.split('|')[1]}</span><i aria-hidden="true" style={{backgroundImage:'url('+(process.env.NEXT_PUBLIC_BASE_PATH || '')+'/topics.webp)'}} /></button>)}</div>}
 {entry && <section className="notes"><h2>{entry.title}</h2><p>{csl&&entry.ids.length>1?entry.ids.map(n=>cslWord(n).title).join(' → '):entry.usage}</p><button className="link" onClick={() => setDialog('Sign breakdown')}>View signs and sources <ArrowRight size={16} /></button>
 <h3>Related phrases</h3><div className="chips">{library.filter(x => x.cat === entry.cat && x.title !== entry.title).slice(0, 4).map(x => <button key={csl?cslKey(x):x.title} onClick={() => load(x)}>{x.title}</button>)}</div></section>}
 </> : tab === 2 ? <Learn key={lang} local={isInstitutional(lang)||lang==='lsf'||lang==='auslan'?lang:undefined} csl={csl} bsl={bsl} open={load} reviewed={profile.reviewed} mark={n => persist({
        ...profile,
        reviewed: [...new Set([...profile.reviewed, n])]
      })} /> : <section>
 <div className="spread"><h1>{navigation[tab]}</h1>{filtered.length > 0 && <button className="link" onClick={() => load(filtered[Math.floor(Math.random() * filtered.length)])}><Shuffle size={18} />Random phrase</button>}</div>
 {tab === 3 && <p>{user ? 'Synced with your account.' : 'Saved in this browser on this device.'}</p>}
 <div className="search"><Search /><input aria-label="Search phrases" value={query} onChange={e => {setQuery(e.target.value);setPageSize(48)}} placeholder="Search phrases"  /></div>
 {tab===1 && local && isInstitutional(lang) && <p>{local.catalog.length} in-app entries. Search All topics in {lang==='dgs'?'German':'Korean'} to include the full dictionary index.</p>}
 {tab===1 && local && !isInstitutional(lang) && <p>Search {local.vocabulary.length} bundled recordings and {streams[lang].length.toLocaleString('en-US')} online {shortName} video links. Online results appear under All topics.</p>}
 {tab===1 && bsl && <p>Explore {bslVocabulary.length} BSL entries and {bslCatalog.length-bslVocabulary.length} practice sequences. Number videos 1–10 play here. Other videos stream from SignBSL.</p>}
 {tab===1 && csl && <p>Explore 6,707 Chinese Sign Language entries and everyday practice sequences.</p>}
 {tab===1 && asl && !query.trim() && <p>Search {catalog.length} ASL entries and {streams.asl.length.toLocaleString('en-US')} additional ASL Signbank recordings.</p>}
 <div className="tabs">{['All topics', ...topics].map((c, i) => <button key={i} aria-pressed={cat === i - 1} onClick={() => {setCat(i - 1);setPageSize(48)}}>{c}</button>)}</div>
 {results.length>0&&<p role="status">{tab===1&&isInstitutional(lang)?'In SignBridge · ':''}{results.length>pageSize?'Showing '+pageSize+' of '+results.length:results.length} {results.length === 1 ? 'entry' : 'entries'}</p>}
 {!results.length ? tab===1&&cat===-1&&isInstitutional(lang)?null:<div className="unavailable"><Bookmark /><h2>{tab === 3 && !saved.length ? 'Save your first phrase' : 'No local phrase matches'}</h2><button className="link" onClick={() => navigate(1)}>Browse all phrases <ArrowRight size={16} /></button></div> : <div className="library">{results.slice(0,pageSize).map(e => <div className="entry" key={savedKey(e)}><button onClick={() => load(e)}><small>{topics[e.cat]}{csl && e.ids.length===1?' · #'+cslCode(e.ids[0]):''}</small><h3>{e.title}</h3><p>{e.gap?'Partial vocabulary practice':e.usage}</p></button><button className="icon" aria-label={'Save ' + e.title} aria-pressed={profile.saved.includes(savedKey(e))} onClick={() => save(e)}><Bookmark fill={profile.saved.includes(savedKey(e)) ? 'currentColor' : 'none'} /></button></div>)}</div>}
 {pageSize<results.length && <button className="outline" onClick={()=>setPageSize(n=>n+48)}>Show more signs</button>}
 {tab===1&&cat===-1&&isInstitutional(lang)&&<DirectoryResults key={lang} lang={lang} query={query}/>}
 </section>}
 <footer><p>For learning only. SignBridge cannot replace a qualified interpreter in medical, legal or emergency settings.</p>
  {isInstitutional(lang)?<p>{shortName} entries link to the original sign platform. Its regional variants and access conditions apply.</p>:local?<>{lang==='lsf'?<p>LSF videos by Laura Jauvert, edited by Edouard-lopez on Wikimedia Commons. Converted to silent MP4 for playback · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>:<p>Australian Sign Language recordings from <a href="https://auslan.org.au/">Auslan Signbank</a> by Trevor Johnston and contributors. Original files · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a>. Signs can vary by region.</p>}
 <p>Practice sequences combine individual recordings. A fluent signer has not reviewed them as complete {shortName} sentences.</p></>:bsl?<><p>British Sign Language videos via <a href="https://www.signbsl.com/about">SignBSL</a>. An internet connection is required. See each player for contributor credits.</p><p>BSL has regional variation. Vocabulary combinations are for practice and haven’t been reviewed as complete sentences.</p></>:csl?<><p>Chinese Sign Language vocabulary from Siyuan Jing’s <a href={cslSource}>NationalCSL-DP</a> (2024). Front-view frames encoded for playback at 5 fps · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p><p>Practice sequences combine separate recordings. A fluent signer has not reviewed them as complete CSL sentences.</p></>:<><p>Individual videos (ASL Signbank, 2026). Sign-by-sign practice uses separate clips. These sequences have not been reviewed by Deaf signers or ASL linguists.</p>
 <p>Hochgesang, J. A., Crasborn, O., &amp; Lillo-Martin, D. (2017–2026). <a href="https://aslsignbank.com">ASL Signbank</a>. <a href="https://doi.org/10.6084/m9.figshare.9741788">DOI</a> · <a href={credit}>Usage terms</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · Full phrase lessons by Learn How to Sign.</p></>}</footer>
 </main>
 {dialog && <MyDialog title={dialog} close={() => setDialog('')}>
 {dialog==='Sign breakdown'&&entry&&<>
    <h3>{entry.title}</h3>
    <p>{local?'Watch the handshape, movement and facial expression in each recording.':asl?entry.usage:csl?'Watch the hands and face together. Use the frame controls to study the sampled positions.':'Watch both hands and facial expressions. Switch recordings where available to compare different signers.'}</p>
    {practice&&!entry.spell&&<p>These are separate recordings. A fluent signer may connect them differently.</p>}
    {entry.ids.map((id,i)=><div className="instruction" key={i}>
      <b>{i+1}. {lessons.get(id)?.en??stream(id)?.label??(local?localMedia(id)?.label:bsl?bslWord(id).title:csl?cslWord(id).title:gloss(id))}</b>
      {asl&&<p>{tips[id]}</p>}
      <a href={lessons.get(id)?.source??stream(id)?.source??(local?localMedia(id)?.source:bsl?bslUrl(id):csl?cslSource:'https://aslsignbank.com/dictionary/gloss/'+id+'.html')} target="_blank" rel="noreferrer">
        {lessons.get(id)?.credit??stream(id)?.credit??(local?localMedia(id)?.credit:bsl?'SignBSL':csl?'NationalCSL-DP · Front view · #'+cslCode(id):'ASL Signbank, 2026')} <ExternalLink size={13}/>
      </a>
    </div>)}
 </>}
 {dialog === 'Settings' && <><label>Appearance<select className="field" value={prefs.theme} onChange={e => change({
            theme: e.target.value
          })}>{['Automatic', 'Light', 'Dark'].map(t => <option key={t}>{t}</option>)}</select></label><button className="link" onClick={() => setDialog('Accessibility')}>Accessibility <ArrowRight size={16} /></button><p>Text matching runs on this device. {local?shortName+' recordings load from GitHub Pages.':bsl?'BSL videos load via SignBSL’s embedded player.':csl?'CSL recordings load from GitHub Pages.':'Selecting an online dictionary recording contacts ASL Signbank.'} Voice input may use your browser’s speech service.</p><p>{user ? 'Progress and saved signs sync with your account.' : 'Progress and saved signs stay in this browser.'}</p></>}
 {dialog === 'Accessibility' && <><label>Text size<select className="field" value={prefs.size} onChange={e => change({
            size: e.target.value
          })}>{['Default', 'Large', 'Larger'].map(t => <option key={t}>{t}</option>)}</select></label>
 <label><input type="checkbox" checked={prefs.contrast} onChange={e => change({
            contrast: e.target.checked
          })} /> High contrast</label>
 <label><input type="checkbox" checked={prefs.motion} onChange={e => change({
            motion: e.target.checked
          })} /> Reduce motion</label><p>Choose US, UK or Australian English, Mandarin or French for typing and dictation. Each input works with any sign language. Press Enter to translate or Shift+Enter for a new line. {bsl?'Use the video controls to slow down or loop a recording.':'With a playback button focused, use the left and right arrow keys to step through frames.'}</p></>}
 {dialog === 'Voice input' && <p>Speech recognition is unavailable in this browser. Use the dictation key on your keyboard in the text box.</p>}
 {dialog === 'Share' && <><p>{portable && asl ? 'Share the original sign recordings in sequence.' : 'Anyone with site access can open this phrase.'}</p><textarea readOnly className="field" value={link} onFocus={e => e.target.select()} aria-label="Share text" /><div className="row"><button className="primary" onClick={async () => {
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
            await cloud.report((local?'['+shortName+'] ':bsl?'[BSL] ':csl?'[CSL] ':'')+entry!.title, note);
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
