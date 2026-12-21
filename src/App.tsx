import React, { useState } from 'react';
import { Copy, Trash2, BookOpen, X, Sun, Moon, Undo2, Redo2, Download } from 'lucide-react';
import { motion, useMotionValue } from 'framer-motion';
import { convertSinglishToUnicode, convertUnicodeToLegacy, restoreLegacyPunctuation, consonants, independentVowels, vowels, convertLegacyToUnicode } from './utils/converter';
import logo from './assets/akshara.logo.png';

/**
 * Parses a legacy string that may contain PUA-marked punctuation (U+E021–U+E07E)
 * into segments: FM-Abhaya-encoded Sinhala vs. original ASCII punctuation.
 */
function renderLegacyText(text: string): React.ReactNode[] {
  const segments: { content: string; system: boolean }[] = [];
  let buf = '';
  let bufSystem = false;
  let started = false;

  for (const char of text) {
    const code = char.codePointAt(0)!;
    const isSystem = code >= 0xE021 && code <= 0xE07E;
    if (!started) { bufSystem = isSystem; started = true; }
    if (isSystem !== bufSystem) {
      segments.push({ content: buf, system: bufSystem });
      buf = '';
      bufSystem = isSystem;
    }
    buf += isSystem ? String.fromCodePoint(code - 0xE000) : char;
  }
  if (buf) segments.push({ content: buf, system: bufSystem });

  return segments.map((seg, i) => (
    <span
      key={i}
      style={seg.system ? { fontFamily: "'Inter', Arial, sans-serif", fontSize: '0.85em'  } : {}}
    >
      {seg.content}
    </span>
  ));
}


/* ─────────────────────────────────────────
   Rich Animated Background
───────────────────────────────────────── */
function AmbientBackground() {
  const orbs = [
    { color: '#7c3aed', size: '72vw', top: '-15%', left: '-12%',  dur: 26, dx: ['0%','12%','0%'], dy: ['0%','18%','0%'] },
    { color: '#2563eb', size: '60vw', top: '55%',  left: '55%',   dur: 32, dx: ['0%','-14%','0%'], dy: ['0%','-12%','0%'] },
    { color: '#db2777', size: '48vw', top: '20%',  left: '30%',   dur: 22, dx: ['0%','8%','0%'],  dy: ['0%','-18%','0%'] },
    { color: '#0891b2', size: '38vw', top: '70%',  left: '5%',    dur: 28, dx: ['0%','10%','0%'], dy: ['0%','-8%','0%'] },
    { color: '#4f46e5', size: '30vw', top: '5%',   left: '60%',   dur: 18, dx: ['0%','-10%','0%'],dy: ['0%','12%','0%'] },
  ];

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, #0f0c29 0%, #060818 60%, #000000 100%)' }}>
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: orb.size,
            height: orb.size,
            top: orb.top,
            left: orb.left,
            borderRadius: '50%',
            background: orb.color,
            filter: 'blur(110px)',
            opacity: 0.18,
          }}
          animate={{ x: orb.dx, y: orb.dy, scale: [1, 1.12, 1] }}
          transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Shimmer grid overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(139,92,246,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(139,92,246,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }} />

      {/* Top shine */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: '80%', height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.4), rgba(99,102,241,0.4), transparent)',
      }} />
    </div>
  );
}

/* ─────────────────────────────────────────
   Floating Orb (mouse-reactive)
───────────────────────────────────────── */
function GlowCursor() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  React.useEffect(() => {
    const move = (e: MouseEvent) => { x.set(e.clientX - 200); y.set(e.clientY - 200); };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [x,y]);

  return (
    <motion.div
      style={{ x, y, position: 'fixed', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 1 }}
    />
  );
}


type Mode = 'Singlish' | 'English' | 'Legacy'
type Draft = { text: string, mode: Mode }
const empty: Draft = { text: '', mode: 'Singlish' }
const storageKey = 'akshara.draft'
function restore(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (typeof saved?.text === 'string' && ['Singlish','English','Legacy'].includes(saved.mode)) return saved
  } catch { return empty }
  return empty
}

const segmenter = new Intl.Segmenter('si')
function stats(value: string) {
  let count = 0
  for (const entry of segmenter.segment(value)) if (entry.segment) count++
  return count + ' chars · ' + (value.match(/\S+/g)?.length ?? 0) + ' words'
}

function Guide({ close }: {close: () => void}) {
  const ref = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onClose={close} aria-label="Character map">
    <div className="bar"><h2>Character map</h2><button aria-label="Close" onClick={close}><X/></button></div>
    <p>Use backticks around English words. Ctrl+Z undoes edits, Ctrl+Y redoes them. Ctrl+Enter copies output.</p>
    {Object.entries({'Vowels':independentVowels,'Modifiers with ක':Object.fromEntries(
      Object.entries(vowels).map(([k,v]) => ['k'+k,'ක'+v])), 'Consonants':consonants,
      'Combinations':{shrii:'ශ්‍රී',kya:'ක්‍ය',pra:'ප්‍ර',sinhala:'සිංහල'}}).map(([title,table]) =>
      <section key={title}><h3>{title}</h3><dl>{Object.entries(table).map(([key,val]) =>
        <div key={key}><dt>{key}</dt><dd>{val}</dd></div>)}</dl></section>)}
  </dialog>
}

function App() {
  const [draft,setDraft] = useState(restore)
  const [history,setHistory] = useState<{past:Draft[],future:Draft[]}>({past:[],future:[]})
  const [guide,setGuide] = useState(false)
  const [light,setLight] = useState(false)
  const [size,setSize] = useState(26)
  const [legacyTab,setLegacyTab] = useState(false)
  const [message,setMessage] = useState('')
  const [saveError,setSaveError] = useState(false)
  const timer = React.useRef(0)
  const {text,mode} = draft
  const legacy = legacyTab && mode !== 'Legacy'
  const unicode = React.useMemo(() => mode === 'Legacy' ? convertLegacyToUnicode(text)
    : mode === 'English' ? text : convertSinglishToUnicode(text), [text,mode])
  const preview = React.useMemo(() => legacy ? convertUnicodeToLegacy(unicode) : '', [legacy,unicode])
  const output = legacy ? restoreLegacyPunctuation(preview) : unicode
  const unknown = React.useMemo(() => mode === 'Singlish' && /[A-Za-z]/.test(
    text.includes('\x60') ? convertSinglishToUnicode(text.split('\x60').filter((_,i)=>!(i%2)).join(' ')) : unicode
  ), [mode,text,unicode])
  const counts = React.useMemo(() => stats(unicode),[unicode])
  function save(draft: Draft) {
    setDraft(draft)
    try {
      if (draft.text) localStorage.setItem(storageKey, JSON.stringify(draft))
      else localStorage.removeItem(storageKey)
      setSaveError(false)
    } catch { setSaveError(true) }
  }

  function edit(next: Draft) {
    setHistory({past:[...history.past.slice(-99),draft],future:[]})
    save(next)
  }
  function travel(back: boolean) {
    const {past,future} = history
    const next = back ? past.at(-1) : future.at(-1)
    if (!next) return
    setHistory(back ? {past:past.slice(0,-1),future:[...future,draft]}
      : {past:[...past,draft],future:future.slice(0,-1)})
    save(next)
  }
  async function copy() {
    if (!output) return
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(output)
      setMessage('Copied to clipboard')
    } catch { setMessage('Copy failed. Use Download TXT instead.') }
    timer.current = window.setTimeout(() => setMessage(''),3000)
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}))
    a.download = legacy ? 'akshara-bindumathi.txt' : 'akshara-unicode.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href),1000)
  }
  return <div className={light ? 'app light' : 'app'} onKeyDown={e=>{
    if (guide || !(e.ctrlKey || e.metaKey) || e.nativeEvent.isComposing) return
    const key = e.key.toLowerCase()
    if (key === 'enter') { e.preventDefault(); void copy() }
    if ((key === 'z' || key === 'y') && e.target instanceof HTMLTextAreaElement && !e.target.readOnly) {
      e.preventDefault()
      travel(key === 'z' && !e.shiftKey)
    }
  }}>
    {!light && <><AmbientBackground/><GlowCursor/></>}
    <div className="shell">
      <header className="bar panel">
        <div className="row"><img width="44" src={logo} alt=""/><h1>Akshara</h1></div>
        <div className="row">
          <button aria-label="Light theme" aria-pressed={light} onClick={()=>setLight(!light)}>{light?<Moon/>:<Sun/>}</button>
          <button onClick={()=>setGuide(true)}><BookOpen/> Guide</button>
        </div>
      </header>
      <p className="intro">Type in Singlish to get Sinhala Unicode and legacy text</p>
      <main>
        <section className="panel">
          <div className="bar"><h2>Input</h2>
            <div className="row">
              <button title="Undo" disabled={!history.past.length} onClick={()=>travel(true)}><Undo2/></button>
              <button title="Redo" disabled={!history.future.length} onClick={()=>travel(false)}><Redo2/></button>
              <button disabled={!text} onClick={()=>edit({...draft,text:''})}><Trash2/> Clear</button>
            </div>
          </div>
          <div className="row">{(['Singlish','English','Legacy'] as const).map(m=>
            <button key={m} aria-pressed={mode===m} onClick={()=>{if(m!==mode) edit({text,mode:m})}}>{m}</button>)}</div>
          <textarea aria-label="Input" spellCheck={false} value={text} placeholder={mode==='Legacy'?'Paste FM Bindumathi text…':'Start typing…'}
            onChange={e=>edit({mode,text:e.target.value})}/>
          <p>{mode==='English'?'English preserves the entire input.':mode==='Legacy'?'Legacy decoding is approximate. Wrap English in backticks.':
            'sha → ශ · kru → කෘ · shrii → ශ්‍රී · `English`'}</p>
          <small>{saveError?'Draft storage unavailable':text?'Draft saved on this device':'Clear removes the saved draft'}</small>
        </section>
        <section className="panel">
          <div className="bar"><h2>Output</h2><div className="row">
            <button aria-label="Smaller text" disabled={size<=16} onClick={()=>setSize(size-2)}>A−</button>
            <small>{size}px</small><button aria-label="Larger text" disabled={size>=48} onClick={()=>setSize(size+2)}>A+</button>
          </div></div>
          <div className="row"><button aria-pressed={!legacy} onClick={()=>setLegacyTab(false)}>Unicode</button>
            {mode!=='Legacy' && <button aria-pressed={legacy} onClick={()=>setLegacyTab(true)}>FM Bindumathi</button>}</div>
          {legacy ? <div className="preview" style={{fontSize:size}}>{renderLegacyText(preview)}</div>
            : <textarea aria-label="Unicode output" lang="si" readOnly style={{fontSize:size}} value={unicode} placeholder="සිංහල යුනිකෝඩ්…"/>}
          <div className="bar"><small>{counts}</small><div className="row">
            <button disabled={!output} onClick={download}><Download/> TXT</button>
            <button className="primary" disabled={!output} onClick={copy}><Copy/> Copy</button>
          </div></div>
          <p aria-live="polite">{message || (legacy && /[\u0d80-\u0dff]/.test(output) ? 'Some Sinhala characters have no legacy mapping.' :
            legacy && /[A-Za-z]/.test(unicode) ? 'Use a separate English font for Latin text after pasting.' :
            unknown ? 'Unrecognized letters remain. Check the guide.' : '')}</p>
        </section>
      </main>
      <footer>Akshara · Built by Desh ❤️</footer>
    </div>
    {guide && <Guide close={()=>setGuide(false)}/>}
  </div>
}
export default App
