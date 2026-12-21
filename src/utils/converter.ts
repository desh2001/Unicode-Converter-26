// Phonetic keys are case sensitive. Independent vowels and consonant
// modifiers differ (e.g. I is an independent ඊ even after a consonant).
export const vowels: Record<string,string> = {
  a:'', aa:'ා', A:'ැ', Aa:'ෑ', AA:'ෑ', i:'ි', ii:'ී',
  u:'ු', U:'ු', uu:'ූ', uU:'ූ', Uu:'ූ', UU:'ූ',
  e:'ෙ', ee:'ේ', ai:'ෛ', o:'ො', O:'ො', oo:'ෝ', oO:'ෝ', Oo:'ෝ', OO:'ෝ',
  au:'ෞ', aU:'ෞ', R:'ෘ', Ru:'ෲ', RU:'ෲ',
}
export const independentVowels: Record<string, string> = {
  'AA': 'ඈ',
  'Aa': 'ඈ',
  'aa': 'ආ',
  'A': 'ඇ',
  'ii': 'ඊ',
  'i': 'ඉ',
  'uu': 'ඌ',
  'u': 'උ',
  'ee': 'ඒ',
  'e': 'එ',
  'ai': 'ඓ',
  'oo': 'ඕ',
  'o': 'ඔ',
  'au': 'ඖ',
  'a': 'අ',
  aA:'ඇ', aAa:'ඈ', aAA:'ඈ', I:'ඊ', E:'ඓ',
  U:'උ', uU:'ඌ', Uu:'ඌ', UU:'ඌ', O:'ඔ', oO:'ඕ', Oo:'ඕ', OO:'ඕ',
  aU:'ඖ', ou:'ඖ', oU:'ඖ', Ou:'ඖ', OU:'ඖ', R:'ඍ', Ru:'ඎ', RU:'ඎ', RR:'ඎ',
};

/**
 * Consonants (Base form with hal-kirima ්)
 * Incorporates Helakuru's 'z' prefix and capital letter rules.
 */
export const consonants: Record<string, string> = {
  // Helakuru Sanyaka & Special ('z' prefix)
  'zg': 'ඟ්',
  'zj': 'ඦ්',
  'zd': 'ඬ්',
  'zdh': 'ඳ්',
  'zq': 'ඳ්',
  'zk': 'ඤ්',
  'zh': 'ඥ්',

  // Mahaprana (Aspirated)
  'chh': 'ඡ්',
  'thh': 'ථ්',
  'dhh': 'ධ්',
  'kh': 'ඛ්',
  'gh': 'ඝ්',
  'ph': 'ඵ්',
  'bh': 'භ්',

  // Standard Modifiers
  'sh': 'ශ්',
  'Sh': 'ෂ්',
  'ch': 'ච්',
  'th': 'ත්',
  'dh': 'ද්',

  // Base Capital Letters
  'T': 'ඨ්',
  'D': 'ඪ්',
  'B': 'ඹ්',
  'L': 'ළ්',
  'X': 'ඞ',
  'H': 'ඃ', // kaH -> කඃ

  // Anusvaraya
  'x': 'ං', // kax -> කං
  'zn': 'ං', // kazn -> කං

  // Base Simple Letters
  'k': 'ක්',
  'g': 'ග්',
  't': 'ට්',
  'd': 'ඩ්',
  'n': 'න්',
  'N': 'ණ්',
  'p': 'ප්',
  'b': 'බ්',
  'm': 'ම්',
  'y': 'ය්',
  'r': 'ර්',
  'l': 'ල්',
  'v': 'ව්',
  'w': 'ව්',
  's': 'ස්',
  'h': 'හ්',
  'j': 'ජ්',
  'f': 'ෆ්',
  c:'ක්', q:'ද්', qh:'ධ්', Ch:'ච්', Chh:'ඡ්', Th:'ථ්',
  C:'ක්', F:'ෆ්', G:'ඝ්', J:'ඣ්', K:'ක්', Kh:'ඛ්', M:'ම්', P:'ඵ්',
  Q:'ද්', Qh:'ධ්', S:'ෂ්', V:'ව්', W:'ව්', Y:'ය්', zK:'ඤ්', zQ:'ඳ්',

};


const longest = (a: string, b: string) => b.length - a.length

function compile() {
  const syllables: Record<string,string> = { ...independentVowels, ...consonants }
  for (const [key, base] of Object.entries(consonants)) {
    if (!base.endsWith('්')) continue
    // The live phonetic keyboard emits Sinhala digit two after consonant + RR.
    syllables[key+'RR'] = base.slice(0,-1) + '෨'
    for (const [suffix, mark] of Object.entries(vowels)) {
      syllables[key + suffix] = base.slice(0,-1) + mark
    }
  }
  const pattern = new RegExp(Object.keys(syllables).sort(longest).join('|'), 'g')
  return (word: string) => word.replace(pattern, key => syllables[key])
}
const transliterate = compile()
function joinLetters(text: string) {
  return text.replace(/්(?=[රය])/g, '්\u200d')
}

export function convertSinglishToUnicode(text: string) {
  return text.split('\x60').map((part, i) => {
    if (i % 2) return part
    return part.replace(/[a-zA-Z]+/g, word => {
      // z is a prefix, not a standalone Latin letter. Only consume it
      // with supported combinations, without exposing a temporary glyph.
      const keys = word.replaceAll('Z','z').replace(/z(?![gjdkKqhQn])/g, '')
      const typed = joinLetters(transliterate(keys))
      // The live keyboard distinguishes kru (hal + vowel) from kR.
      return typed.replace(/්‍රු/g, '්ෘ').replace(/්‍රූ/g, '්ෲ')
    })
  }).join('')
}

const legacyMap: Record<string, string> = {

    // Rakaransaya (්‍ර) + vowel combinations not covered by extracted map
    // Format: consonant + aS% = cons + Diga Ispilla + Rakaransaya in FM Abhaya


    // Rakaransaya (ර්‍) + vowel combinations for common consonants
    // Pattern: [cons_char][vowel_char][%]   for ා ి ී ු ූ forms
    //          f[cons_char][%]               for ෙ (kombuva) form
    //          f[cons_char][%]da             for ෝ  /  f[cons_char][%]d for ො
    //          [cons_char]a%                 for standalone (hal-kirima)


    // ණ + Rakaransaya
    'ණ්රි': 'Ks%', 'ණ්රී': 'KS%', 'ණ්රා': 'Kd%', 'ණ්රු': 'Kq%', 'ණ්රූ': 'KQ%',
    'ණ්රෙ': 'fK%', 'ණ්රේ': 'fKa%', 'ණ්රෝ': 'fK%da', 'ණ්රො': 'fK%d',
    'ණ්ර': 'K%',

    // ක + Rakaransaya
    'ක්රි': 'ls%', 'ක්රී': 'lS%', 'ක්රා': 'ld%', 'ක්රු': 'lq%', 'ක්රූ': 'lQ%',
    'ක්රෙ': 'fl%', 'ක්රේ': 'fla%', 'ක්රෝ': 'fl%da', 'ක්රො': 'fl%d',
    'ක්ර': 'l%',

    // ග + Rakaransaya
    'ග්රි': '.s%', 'ග්රී': '.S%', 'ග්රා': '.d%', 'ග්රු': '.q%', 'ග්රූ': '.Q%',
    'ග්රෙ': 'f.%', 'ග්රේ': 'f.a%', 'ග්රෝ': 'f.%da', 'ග්රො': 'f.%d',
    'ග්ර': '.%',

    // ත + Rakaransaya
    'ත්රි': ';s%', 'ත්රී': ';S%', 'ත්රා': ';d%', 'ත්රු': ';q%', 'ත්රූ': ';Q%',
    'ත්රෙ': 'f;%', 'ත්රේ': 'f;a%', 'ත්රෝ': 'f;%da', 'ත්රො': 'f;%d',
    'ත්ර': ';%',

    // ට + Rakaransaya
    'ට්රි': 'á%', 'ට්රී': 'à%', 'ට්රා': 'gd%', 'ට්රු': 'gq%', 'ට්රූ': 'gQ%',
    'ට්රෙ': 'fg%', 'ට්රේ': 'fga%', 'ට්රෝ': 'fg%da', 'ට්රො': 'fg%d',
    'ට්ර': 'g%',

    // ඩ + Rakaransaya
    'ඩ්රි': 'vs%', 'ඩ්රී': 'vS%', 'ඩ්රා': 'vd%', 'ඩ්රු': 'vq%', 'ඩ්රූ': 'vQ%',
    'ඩ්රෙ': 'fv%', 'ඩ්රේ': 'fva%', 'ඩ්රෝ': 'fv%da', 'ඩ්රො': 'fv%d',
    'ඩ්ර': 'v%',

    // බ + Rakaransaya
    'බ්රි': 'ns%', 'බ්රී': 'nS%', 'බ්රා': 'nd%', 'බ්රු': 'nq%', 'බ්රූ': 'nQ%',
    'බ්රෙ': 'fn%', 'බ්රේ': 'fna%', 'බ්රෝ': 'fn%da', 'බ්රො': 'fn%d',
    'බ්ර': 'n%',

    // ෆ + Rakaransaya
    'ෆ්රි': '*s%', 'ෆ්රී': '*S%', 'ෆ්රා': '*d%', 'ෆ්රු': '*q%', 'ෆ්රූ': '*Q%',
    'ෆ්රෙ': 'f*%', 'ෆ්රේ': 'f*a%', 'ෆ්රෝ': 'f*%da', 'ෆ්රො': 'f*%d',
    'ෆ්ර': '*%',

    // ඝ + Rakaransaya
    'ඝ්රි': '>s%', 'ඝ්රී': '>S%', 'ඝ්රා': '>d%', 'ඝ්රු': '>q%', 'ඝ්රූ': '>Q%',
    'ඝ්රෙ': 'f>%', 'ඝ්රේ': 'f>a%', 'ඝ්රෝ': 'f>%da', 'ඝ්රො': 'f>%d',
    'ඝ්ර': '>%',

    // ධ + Rakaransaya
    'ධ්රි': 'Os%', 'ධ්රී': 'OS%', 'ධ්රා': 'Od%', 'ධ්රු': 'Oq%', 'ධ්රූ': 'OQ%',
    'ධ්රෙ': 'fO%', 'ධ්රේ': 'fOa%', 'ධ්රෝ': 'fO%da', 'ධ්රො': 'fO%d',
    'ධ්ර': 'O%',

    // භ + Rakaransaya
    'භ්රි': 'Ns%', 'භ්රී': 'NS%', 'භ්රා': 'Nd%', 'භ්රු': 'Nq%', 'භ්රූ': 'NQ%',
    'භ්රෙ': 'fN%', 'භ්රේ': 'fNa%', 'භ්රෝ': 'fN%da', 'භ්රො': 'fN%d',
    'භ්ර': 'N%',

    // ද + Rakaransaya (common)
    'ද්රි': 'os%', 'ද්රී': 'oS%', 'ද්රා': 'od%', 'ද්රු': 'oq%', 'ද්රූ': 'oQ%',
    'ද්රෙ': 'fo%', 'ද්රේ': 'foa%', 'ද්රෝ': 'fo%da', 'ද්රො': 'fo%d',
    'ද්ර': 'o%',

    // ස + Rakaransaya
    'ස්රි': 'is%', 'ස්රී': 'iS%', 'ස්රා': 'id%', 'ස්රු': 'iq%', 'ස්රූ': 'iQ%',
    'ස්රෙ': 'fi%', 'ස්රේ': 'fia%', 'ස්රෝ': 'fi%da', 'ස්රො': 'fi%d',
    'ස්ර': 'i%',

    // ප + Rakaransaya
    'ප්රි': 'ms%', 'ප්රී': 'mS%', 'ප්රා': 'md%', 'ප්රු': 'mq%', 'ප්රූ': 'mQ%',
    'ප්රෙ': 'fm%', 'ප්රේ': 'fma%', 'ප්රෝ': 'fm%da', 'ප්රො': 'fm%d',
    'ප්ර': 'm%',

    // ශ + Rakaransaya (more forms)
    'ශ්රි': 'Ys%', 'ශ්රෙ': 'fY%', 'ශ්රෝ': 'fY%da', 'ශ්රො': 'fY%d', 'ශ්රේ': 'fYa%',
    'ශ්රී': 'YS%', 'ශ්රා': 'Yd%', 'ශ්රු': 'Yq%', 'ශ්රූ': 'YQ%',
    'ශ්ර': 'Y%',


    // ෛ (AI) vowel combinations - prefixed with 'ff' in FM Abhaya
    'ත්‍රෛ': 'ff;%', 'ශෛ': 'ffY', 'චෛ': 'ffp', 'ජෛ': 'ffc', 'කෛ': 'ffl',
    'මෛ': 'ffu', 'පෛ': 'ffm', 'දෛ': 'ffo', 'තෛ': 'ff;', 'නෛ': 'ffk',
    'ධෛ': 'ffO', 'වෛ': 'ffj', 'ප්‍රෞ': 'fm%!',
    'ෂෛ': 'ffI', 'ළෛ': 'ff<', 'ඨෛ': 'ffG', 'ඩෛ': 'ffv', 'ගෛ': 'ff.', 'හෛ': 'ffy',
    'ලෛ': 'ff,', 'රෛ': 'ffr', 'සෛ': 'ffi', 'ටෛ': 'ffg', 'බෛ': 'ffn', 'යෛ': 'ffh',

    // ෞ (AU) vowel combinations
    'ෂෞ': 'fI!', 'ඡෞ': 'fP!', 'ශෞ': 'fY!', 'බෞ': 'fn!', 'චෞ': 'fp!', 'ඩෞ': 'fv!',
    'ෆෞ': 'f*!', 'ගෞ': 'f.!', 'ජෞ': 'fc!', 'කෞ': 'fl!', 'ලෞ': 'f,!', 'මෞ': 'fu!',
    'නෞ': 'fk!', 'පෞ': 'fm!', 'දෞ': 'fo!', 'රෞ': 'fr!', 'සෞ': 'fi!', 'ටෞ': 'fg!',
    'තෞ': 'f;!', 'භෞ': 'fN!', 'ඤෞ': 'f[!', 'හෞ': 'fy!', 'වෞ': 'fj!', 'යෞ': 'fh!',

    'ඳෝ': 'f|da',

    

    // =======================================================
    // YANSAYA (්‍ය) COMBINATIONS (For words like විද්‍යාව, කාව්‍ය)
    // =======================================================

    // ක + ය (kya)
    'ක්යා': 'lHd', 'ක්‍යා': 'lHd',
    'ක්යු': 'lHq', 'ක්‍යු': 'lHq',
    'ක්යූ': 'lHQ', 'ක්‍යූ': 'lHQ',
    'ක්ය': 'lH', 'ක්‍ය': 'lH',

    // ග + ය (gya)
    'ග්යා': '.Hd', 'ග්‍යා': '.Hd',
    'ග්යු': '.Hq', 'ග්‍යු': '.Hq',
    'ග්යූ': '.HQ', 'ග්‍යූ': '.HQ',
    'ග්ය': '.H', 'ග්‍ය': '.H',

    // ච + ය (chya)
    'ච්යා': 'pHd', 'ච්‍යා': 'pHd',
    'ච්යු': 'pHq', 'ච්‍යු': 'pHq',
    'ච්යූ': 'pHQ', 'ච්‍යූ': 'pHQ',
    'ච්ය': 'pH', 'ච්‍ය': 'pH',

    // ට + ය (tya)
    'ට්යා': 'gHd', 'ට්‍යා': 'gHd',
    'ට්යු': 'gHq', 'ට්‍යු': 'gHq',
    'ට්යූ': 'gHQ', 'ට්‍යූ': 'gHQ',
    'ට්ය': 'gH', 'ට්‍ය': 'gH',

    // ඩ + ය (dya)
    'ඩ්යා': 'vHd', 'ඩ්‍යා': 'vHd',
    'ඩ්යු': 'vHq', 'ඩ්‍යු': 'vHq',
    'ඩ්යූ': 'vHQ', 'ඩ්‍යූ': 'vHQ',
    'ඩ්ය': 'vH', 'ඩ්‍ය': 'vH',

    // ත + ය (thya) - Very Common (සත්‍ය, නිත්‍ය)
    'ත්යා': ';Hd', 'ත්‍යා': ';Hd',
    'ත්යු': ';Hq', 'ත්‍යු': ';Hq',
    'ත්යූ': ';HQ', 'ත්‍යූ': ';HQ',
    'ත්ය': ';H', 'ත්‍ය': ';H',

    // ද + ය (dhya) - Very Common (විද්‍යාව)
    'ද්යා': 'oHd', 'ද්‍යා': 'oHd',
    'ද්යු': 'oHq', 'ද්‍යු': 'oHq',
    'ද්යූ': 'oHQ', 'ද්‍යූ': 'oHQ',
    'ද්ය': 'oH', 'ද්‍ය': 'oH',

    // ධ + ය (Dhya)
    'ධ්යා': 'OHd', 'ධ්‍යා': 'OHd',
    'ධ්යු': 'OHq', 'ධ්‍යු': 'OHq',
    'ධ්යූ': 'OHQ', 'ධ්‍යූ': 'OHQ',
    'ධ්ය': 'OH', 'ධ්‍ය': 'OH',

    // න + ය (nya) - Very Common (අන්‍ය)
    'න්යා': 'kHd', 'න්‍යා': 'kHd',
    'න්යු': 'kHq', 'න්‍යු': 'kHq',
    'න්යූ': 'kHQ', 'න්‍යූ': 'kHQ',
    'න්ය': 'kH', 'න්‍ය': 'kH',

    // ප + ය (pya)
    'ප්යා': 'mHd', 'ප්‍යා': 'mHd',
    'ප්යු': 'mHq', 'ප්‍යු': 'mHq',
    'ප්යූ': 'mHQ', 'ප්‍යූ': 'mHQ',
    'ප්ය': 'mH', 'ප්‍ය': 'mH',

    // බ + ය (bya)
    'බ්යා': 'nHd', 'බ්‍යා': 'nHd',
    'බ්යු': 'nHq', 'බ්‍යු': 'nHq',
    'බ්යූ': 'nHQ', 'බ්‍යූ': 'nHQ',
    'බ්ය': 'nH', 'බ්‍ය': 'nH',

    // භ + ය (Bhya)
    'භ්යා': 'NHd', 'භ්‍යා': 'NHd',
    'භ්යු': 'NHq', 'භ්‍යු': 'NHq',
    'භ්යූ': 'NHQ', 'භ්‍යූ': 'NHQ',
    'භ්ය': 'NH', 'භ්‍ය': 'NH',

    // ම + ය (mya) - Very Common (ග්‍රාම්‍ය)
    'ම්යා': 'uHd', 'ම්‍යා': 'uHd',
    'ම්යු': 'uHq', 'ම්‍යු': 'uHq',
    'ම්යූ': 'uHQ', 'ම්‍යූ': 'uHQ',
    'ම්ය': 'uH', 'ම්‍ය': 'uH',

    // ව + ය (vya) - Very Common (කාව්‍ය)
    'ව්යා': 'jHd', 'ව්‍යා': 'jHd',
    'ව්යු': 'jHq', 'ව්‍යු': 'jHq',
    'ව්යූ': 'jHQ', 'ව්‍යූ': 'jHQ',
    'ව්ය': 'jH', 'ව්‍ය': 'jH',

    // ශ + ය (shya)
    'ශ්යා': 'YHd', 'ශ්‍යා': 'YHd',
    'ශ්යු': 'YHq', 'ශ්‍යු': 'YHq',
    'ශ්යූ': 'YHQ', 'ශ්‍යූ': 'YHQ',
    'ශ්ය': 'YH', 'ශ්‍ය': 'YH',

    // ෂ + ය (Shya)
    'ෂ්යා': 'IHd', 'ෂ්‍යා': 'IHd',
    'ෂ්යු': 'IHq', 'ෂ්‍යු': 'IHq',
    'ෂ්යූ': 'IHQ', 'ෂ්‍යූ': 'IHQ',
    'ෂ්ය': 'IH', 'ෂ්‍ය': 'IH',

    // ස + ය (sya) - Very Common (හාස්‍ය)
    'ස්යා': 'iHd', 'ස්‍යා': 'iHd',
    'ස්යු': 'iHq', 'ස්‍යු': 'iHq',
    'ස්යූ': 'iHQ', 'ස්‍යූ': 'iHQ',
    'ස්ය': 'iH', 'ස්‍ය': 'iH',

    // ල + ය (lya)
    'ල්යා': ',Hd', 'ල්‍යා': ',Hd',
    'ල්යු': ',Hq', 'ල්‍යු': ',Hq',
    'ල්යූ': ',HQ', 'ල්‍යූ': ',HQ',
    'ල්ය': ',H', 'ල්‍ය': ',H',



    'ක්ෂෝ': 'fÌda',
    'බෝ': 'fnda',
    'චෝ': 'fpda',
    'ඩෝ': 'fvda',
    'ෆෝ': 'f*da',
    'ගෝ': 'f.da',
    'හෝ': 'fyda',
    'ජෝ': 'fcda',
    'කෝ': 'flda',
    'ලෝ': 'f,da',
    'මෝ': 'fuda',
    'නෝ': 'fkda',
    'පෝ': 'fmda',
    'දෝ': 'foda',
    'රෝ': 'frda',
    'සෝ': 'fida',
    'ටෝ': 'fgda',
    'වෝ': 'fjda',
    'තෝ': 'f;da',
    'භෝ': 'fNda',
    'යෝ': 'fhda',
    'ඤෝ': 'f[da',
    'ධෝ': 'fOda',
    'ථෝ': 'f:da',
    'ෂො': 'fId',
    'ඹො': 'fUd',
    'ඡො': 'fPd',
    'ඪො': 'fVd',
    'ඝො': 'f>d',
    'ඛො': 'fLd',
    'ළො': 'f<d',
    'ඟො': 'fÕd',
    'ණො': 'fKd',
    'ඵො': 'fMd',
    'ඨො': 'fGd',
    'ඬො': 'fËd',
    'ශො': 'fYd',
    'ඥො': 'f{d',
    'ඳො': 'f|d',
    'ක්ෂො': 'fÌd',
    'බො': 'fnd',
    'චො': 'fpd',
    'ඩො': 'fvd',
    'ෆො': 'f*d',
    'ගො': 'f.d',
    'හො': 'fyd',
    'ජො': 'fcd',
    'කො': 'fld',
    'ලො': 'f,d',
    'මො': 'fud',
    'නො': 'fkd',
    'පො': 'fmd',
    'දො': 'fod',
    'රො': 'frd',
    'සො': 'fid',
    'ටො': 'fgd',
    'වො': 'fjd',
    'තො': 'f;d',
    'භො': 'fNd',
    'යො': 'fhd',
    'ඤො': 'f[d',
    'ධො': 'fOd',
    'ථො': 'f:d',
    'ෂේ': 'fIa',
    'ඹේ': 'fò',
    'ඡේ': 'fþ',
    'ඪේ': 'fVa',
    'ඝේ': 'f>a',
    'ඛේ': 'fÄ',
    'ළේ': 'f<a',
    'ඟේ': 'fÕa',
    'ණේ': 'fKa',
    'ඵේ': 'fMa',
    'ඨේ': 'fGa',
    'ඬේ': 'få',
    'ශේ': 'fYa',
    'ඥේ': 'f{a',
    'ඳේ': 'f|a',
    'ක්ෂේ': 'fÌa',
    'බේ': 'fí',
    'චේ': 'fÉ',
    'ඩේ': 'fâ',
    'ෆේ': 'f*a',
    'ගේ': 'f.a',
    'හේ': 'fya',
    'පේ': 'fma',
    'කේ': 'fla',
    'ලේ': 'f,a',
    'මේ': 'fï',
    'නේ': 'fka',
    'ජේ': 'fÊ',
    'දේ': 'foa',
    'රේ': 'f¾',
    'සේ': 'fia',
    'ටේ': 'fÜ',
    'වේ': 'fõ',
    'තේ': 'f;a',
    'භේ': 'fNa',
    'යේ': 'fha',
    'ඤේ': 'f[a',
    'ධේ': 'fè',
    'ථේ': 'f:a',
    'ෂෙ': 'fI',
    'ඹෙ': 'fU',
    'ඓ': 'ft',
    'ඡෙ': 'fP',
    'ඪෙ': 'fV',
    'ඝෙ': 'f>',
    'ඛෙ': 'fL',
    'ළෙ': 'f<',
    'ඟෙ': 'fÕ',
    'ණෙ': 'fK',
    'ඵෙ': 'fM',
    'ඨෙ': 'fG',
    'ඬෙ': 'fË',
    'ශෙ': 'fY',
    'ඥෙ': 'f{',
    'ඳෙ': 'f|',
    'ක්ෂෙ': 'fÌ',
    'බෙ': 'fn',
    'චෙ': 'fp',
    'ඩෙ': 'fv',
    'ෆෙ': 'f*',
    'ගෙ': 'f.',
    'හෙ': 'fy',
    'ජෙ': 'fc',
    'කෙ': 'fl',
    'ලෙ': 'f,',
    'මෙ': 'fu',
    'නෙ': 'fk',
    'පෙ': 'fm',
    'දෙ': 'fo',
    'රෙ': 'fr',
    'සෙ': 'fi',
    'ටෙ': 'fg',
    'වෙ': 'fj',
    'තෙ': 'f;',
    'භෙ': 'fN',
    'යෙ': 'fh',
    'ඤෙ': 'f[',
    'ධෙ': 'fO',
    'ථෙ': 'f:',
    'තු': ';=',
    'ගු': '.=',
    'කු': 'l=',
    'ශු': 'Y=',
    'භු': 'N=',
    'තූ': ';+',
    'ගූ': '.+',
    'කූ': 'l+',
    'ශූ': 'Y+',
    'භූ': 'N+',
    'රු': 're',
    'රූ': 'rE',
    'ආ': 'wd',
    'ඇ': 'we',
    'ඈ': 'wE',
    'ඌ': 'W!',
    'ඖ': 'T!',
    'ඕ': '´',
    'ඳි': '¢',
    'ඳී': '£',
    'දූ': '¥',
    'දී': '§',
    'ලූ': 'Æ',
    'ර්ය': '©',
    'ඳූ': 'ª',
    'ර්': '¾',
    'ඨි': 'À',
    'ඨී': 'Á',
    'ඡී': 'Â',
    'ඛ්': 'Ä',
    'ඛි': 'Å',
    'ලු': '¨',
    'ඛී': 'Ç',
    'දි': 'È',
    'ච්': 'É',
    'ජ්': 'Ê',
    'රී': 'Í',
    'ඪී': 'Ð',
    'චි': 'Ñ',
    'ථී': 'Ó',
    'ජී': 'Ô',
    'චී': 'Ö',
    'ඞ්': 'û',
    'ඵී': 'Ú',
    'ට්': 'Ü',
    'ඵි': 'Ý',
    'රි': 'ß',
    'ටී': 'à',
    'ටි': 'á',
    'ඩ්': 'â',
    'ඩී': 'ã',
    'ඩි': 'ä',
    'ඬ්': 'å',
    'ඬි': 'ç',
    'ධ්': 'è',
    'ඬී': 'é',
    'ධි': 'ê',
    'ධී': 'ë',
    'බි': 'ì',
    'බ්': 'í',
    'බී': 'î',
    'ම්': 'ï',
    'ජි': 'ð',
    'මි': 'ñ',
    'ඹ්': 'ò',
    'මී': 'ó',
    'ඹි': 'ô',
    'ව්': 'õ',
    'ඹී': 'ö',
    'ඳු': '÷',
    'වී': 'ù',
    'වි': 'ú',
    'ඞී': 'ü',
    'ඡි': '‰',
    'ඡ්': 'þ',
    'දු': 'ÿ',
    'ර්ණ': '“',
    'ණී': 'KS',
    'ඤු': '™',
    'ඞ': 'X', 'ඬ': 'Ë', 'ග': '.',
    'ළු': '¿',
    'ෂ': 'I',
    'ං': 'x',
    'ඃ': '#',
    'ඹ': 'U',
    'ඡ': 'P',
    'ඪ': 'V',
    'ඝ': '>',
    'ඊ': 'B',
    'ඣ': 'CO',
    'ඛ': 'L',
    'ළ': '<',
    'ඟ': 'Õ',
    'ණ': 'K',
    'ඵ': 'M',
    'ඨ': 'G',
    '"': ',',
    ':': '(',
    'ෆ': '*',
    'ල': ',',
    '-': '-',
    'රැ': '/',
    'ථ': ':',
    'ත': ';',
    'රෑ': '?',
    'ක': 'l',
    'ෘ': 'D',
    'ෑ': 'E',
    'න': 'k',
    'භ': 'N',
    'ධ': 'O',
    'ඍ': 'R',
    'ඔ': 'T',
    'උ': 'W',
    'ශ': 'Y',
    'ඤ': '[',
    'ඉ': 'b',
    'ජ': 'c',
    'ට': 'g',
    'ය': 'h',
    'ස': 'i',
    'ව': 'j',
    'ප': 'm',
    'බ': 'n',
    'ද': 'o',
    'ච': 'p',
    'ර': 'r',
    'එ': 't',
    'ඒ': 'tA',
    'ම': 'u',
    'ඩ': 'v',
    'අ': 'w',
    'හ': 'y',
    'ඥ': '{',
    'ඳ': '|',
    'ක්ෂ': 'laI',
    'ැ': 'e',
    'ෙ': 'f',
    'ු': 'q',
    'ි': 's',
    'ූ': 'Q',
    'ී': 'S',
    'ෲ': 'DD',
    'ෟ': '!',
    'ා': 'd',
    '්': 'a',
    '￫': '^',
    '￩': '&',
    'ￔ': '‐`',
    'ￓ': '@',
    'ￒ': 'æ',
    'ￏ': '}',
    'ￎ': '~',
    'ￍ': '¤',
    'ￌ': '•',
    'ￊ': '›',
    'ﾶ': '∙',
    'ￕ': ']'
  };


// Normalize both sides of the lookup before compiling a longest-match scanner.
const forward = new Map<string,string>()
const reverse = new Map<string,string>()
for (const [raw, encoded] of Object.entries(legacyMap)) {
  if (!/^[\u0d80-\u0dff]/.test(raw)) continue
  const key = raw.replaceAll('\u200d', '')
  forward.set(key, encoded)
  reverse.set(encoded, joinLetters(key))
}
// Bindumathi uses H for yansaya. Register the cluster before generating
// pre-base vowel combinations so ඛ්‍යෙ becomes fLH, not Äfh.
for (const [letter, base] of [...forward]) {
  if (!/^[ක-ෆ]$/.test(letter)) continue
  for (const [tail, glyph] of [['්ය','H'],['්ර','%']]) {
    const cluster = letter + tail
    if (forward.has(cluster)) continue
    forward.set(cluster, base + glyph)
    reverse.set(base + glyph, joinLetters(cluster))
  }
}
// Recover the spelling emitted by older versions for ඛ්‍ය.
reverse.set('Äh', 'ඛ්‍ය')
// Retain decoding for documents exported before the Bindumathi ජ fixes.
reverse.set('„', 'ජී')
reverse.set('–', 'ජ්')
reverse.set('f–', 'ජේ')

// Retain explicitly joined ksha and repaya before stripping other joiners.
forward.set('ක්‍ෂ', 'Ì')
reverse.set('Ì', 'ක්‍ෂ')
for (const [key, base] of [...forward]) {
  if (!/^[ක-ෆ]$/.test(key)) continue
  forward.set('ර්‍' + key, base + '_')
  reverse.set(base + '_', 'ර්‍' + key)
}

for (const [key, base] of [...forward]) {
  if (!/^[ක-ෆ](්[රය])?$/.test(key) && key !== 'ක්‍ෂ') continue
  for (const [mark, suffix] of Object.entries({'ෙ':'','ේ':'a','ො':'d','ෝ':'da','ෞ':'!','ෛ':''})) {
    if (forward.has(key + mark)) continue
    const encoded = (mark === 'ෛ' ? 'ff' : 'f') + base + suffix
    forward.set(key + mark, encoded)
    reverse.set(encoded, joinLetters(key + mark))
  }
}

const punctuation = new Map([['.',"'"],[',','"'],[';', '¦'],[':', '(']])
for (const [plain, encoded] of punctuation) reverse.set(encoded, plain)
function scanner(map: Map<string,string>) {
  const pattern = [...map.keys()].sort(longest).map(key =>
    key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  return new RegExp(pattern, 'g')
}
const encode = scanner(forward)
const decode = scanner(reverse)

export function convertUnicodeToLegacy(text: string) {
  return text.normalize('NFC').replace(/(?<!ර)්\u200d(?!ෂ)/g, '්').replace(/ර්\u200d(?=[යර])/g, 'ර්')
    .replace(/[!-~]/g, c => String.fromCharCode(0xe000 + c.charCodeAt(0)))
    .replace(encode, key => forward.get(key)!)
}

export function restoreLegacyPunctuation(text: string) {
  return text.replace(/[\ue021-\ue07e]/g, c => {
    const plain = String.fromCharCode(c.charCodeAt(0) - 0xe000)
    return punctuation.get(plain) ?? plain
  })
}

export function convertLegacyToUnicode(text: string) {
  return text.split('\x60').map((part,i) => i % 2 ? part :
    part.replace(decode, key => reverse.get(key)!)).join('')
}
