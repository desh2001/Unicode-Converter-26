import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { consonants, convertSinglishToUnicode as convert, independentVowels, vowels } from './utils/converter'
import './guide.css'

const bases = Object.keys(consonants).filter(key => consonants[key].endsWith('්'))
const examples = (keys: string) => keys.split(' ')
const sections = [
  {
    name: 'මුලින්ම',
    title: 'අකුරක් හදන හැටි',
    tip: 'k විතරක් ලියද්දී ක් ලැබෙනවා. අගට a දැම්මොත් ක ලැබෙනවා. ලොකු අකුරු සහ පොඩි අකුරු වෙනස් ප්‍රතිඵල දෙනවා.',
    keys: examples('k ka kaa ki kii ku kA kAa kR na Na la La sha Sha'),
  },
  {
    name: 'ස්වර',
    title: 'ස්වර අකුරු',
    tip: 'වචනයක මුලට ස්වරයක් ලියන විට මේ යතුරු භාවිත කරන්න.',
    keys: examples('a aa A Aa i ii u uu R Ru e ee ai o oo au'),
  },
  {
    name: 'ව්‍යංජන',
    title: 'ව්‍යංජන සහ හල් අකුරු',
    tip: 'හල් අකුර ලියන්න අග තියෙන a ඉවත් කරන්න. උදාහරණයක් විදිහට ma → ම සහ m → ම්.',
    keys: examples('ka kha ga gha X zga cha chha ja Ja zka zja ta Ta da Da Na zda tha thha dha dhha na zdha pa pha ba bha ma Ba ya ra la wa sha Sha sa ha La fa zha'),
  },
  {
    name: 'පිල්ලම්',
    title: 'පිල්ලම් යොදන හැටි',
    tip: 'වෙනත් අකුරකටත් මේ පිල්ලම් යොදන්න පුළුවන්. උදාහරණයක් විදිහට kii → කී සහ jii → ජී.',
    keys: examples('ka kaa kA kAa ki kii ku kuu kR kRu ke kee kai ko koo kau'),
  },
  {
    name: 'බැඳි අකුරු',
    title: 'යංශය සහ රකාරාංශය',
    tip: 'හල් අකුරට පස්සේ y හෝ r ලියන්න. කෘ සඳහා ලොකු R යොදන්න.',
    keys: examples('kya khya dhya thya vya nya kra kri krii pra thra shrii kR kSha'),
  },
  {
    name: 'විශේෂ',
    title: 'විශේෂ අකුරු හා ලකුණු',
    tip: 'ං සඳහා x හෝ zn යොදන්න. ඃ සඳහා ලොකු H යොදන්න.',
    keys: examples('x zn H kax kaH zga zja zda zdha zka zha'),
  },
  {
    name: 'වචන',
    title: 'වචන සහ වාක්‍ය',
    tip: 'English වචන එලෙසම තබන්න ඒවා දෙපස backtick (`) යොදන්න.',
    keys: ['sixhala','shrii laxkaa','saukhyaya','jiivithaya','vidhyaawa','kRShi','aayuboowan','mal kohaa','mama `Word`'],
  },
]
const allKeys = new Set([
  ...sections.flatMap(section => section.keys),
  ...Object.keys(independentVowels), ...Object.keys(consonants),
  ...bases.flatMap(base => Object.keys(vowels).map(mark => base + mark)),
  ...bases.flatMap(base => ['ya', 'yaa', 'ra', 'ri', 'rii'].map(mark => base + mark)),
])
const clean = (s: string) => s.normalize().replaceAll('\u200d', '')
const entries = [...allKeys].map(key => ({key, value: convert(key)}))

export default function Guide({close}: {close: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  useEffect(() => { dialog.current?.showModal() }, [])
  const term = clean(query.trim())
  const section = sections[active]
  const matches = term ? entries.filter(({key, value}) =>
    key.includes(term) || clean(value).includes(term)
  ).sort((a,b) => Number(b.key===term || clean(b.value)===term) - Number(a.key===term || clean(a.value)===term) || a.key.length - b.key.length) : []
  const rows = term ? matches : section.keys.map(key => ({key,value:convert(key)}))
  const update = (value: string) => {
    setQuery(value)
    body.current?.scrollTo(0,0)
  }
  return <dialog ref={dialog} className="guide" onClose={close} aria-labelledby="guide-title" lang="si">
    <div className="guide-head">
      <div className="bar">
        <h2 id="guide-title">Helakuru ලියන හැටි</h2>
        <button aria-label="Close" onClick={close}><X/></button>
      </div>
      <label className="guide-search">
        <Search size={17}/>
        <input type="search" aria-label="Search Sinhala or Singlish" placeholder="සිංහල හෝ Singlish සොයන්න · ජී / jii"
          autoCapitalize="off" autoCorrect="off" spellCheck={false} value={query}
          onChange={e=>update(e.target.value)}/>
      </label>
      {!term && <div className="row">{sections.map(({name},index)=>
        <button key={name} aria-pressed={active===index} onClick={()=>{setActive(index);update('')}}>{name}</button>
      )}</div>}
    </div>
    <div className="guide-body" ref={body}>
      {term ? <>
        {/[a-z]/i.test(term) && <div className="guide-result" aria-live="polite">ඔබ ලියූ විදිහට <strong>{convert(query)}</strong></div>}
        <h3>සෙවුම් ප්‍රතිඵල ({matches.length})</h3>
        {!matches.length && <p>ලැයිස්තුවේ ගැළපෙන උදාහරණයක් නැහැ. අකුරක් හෝ වචනයෙන් කොටසක් සොයන්න.</p>}
      </> : <><h3>{section.title}</h3><p>{section.tip}</p></>}
      {rows.length>0 && <>
        <p className="guide-legend">ලියන්න <span>→</span> ලැබෙන අකුර හෝ වචනය</p>
        <dl className={rows.some(row=>row.key.length>6) ? 'wide' : ''}>
          {rows.map(({key,value})=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl>
      </>}
      {!term && active===0 && <p>Undo · Ctrl+Z  |  Redo · Ctrl+Y  |  Copy · Ctrl+Enter</p>}
    </div>
  </dialog>
}
