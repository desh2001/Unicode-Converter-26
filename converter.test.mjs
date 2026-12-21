
import {test} from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {readFileSync} from 'node:fs'
const source = readFileSync('src/utils/converter.ts','utf8')
const js = ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})
const {convertSinglishToUnicode: type,convertLegacyToUnicode: decode,convertUnicodeToLegacy,restoreLegacyPunctuation} =
  await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const encode = text => restoreLegacyPunctuation(convertUnicodeToLegacy(text))
for (const [input,expected] of [['sinhala','සින්හල'],['sixhala','සිංහල'],['kR','කෘ'],['shrii','ශ්‍රී'],['xi','ංඉ'],['mama `React`','මම React'],['podi','පොඩි']]) {
  test(input,()=>assert.equal(type(input),expected))
}
for (const [input,code] of [['පොඩි','fmdä'],['ත්‍රෛ','ff;%'],['ප්‍රෞ','fm%!'],['ඛෙ','fL'],['බෙ','fn'],['ෆෙ','f*'],['ෆේ','f*a'],['ග.',".'"],['ශ්‍රී','YS%'],['විද්‍යාව','úoHdj']]) {
  test(input,()=>{assert.equal(encode(input),code);assert.equal(decode(code),input)})
}

test('health with yansaya and a separate final ya', () => {
  assert.equal(type('saukhyaya'), 'සෞඛ්‍යය')
  assert.equal(encode('සෞඛ්‍යය'), 'fi!LHh')
  assert.equal(encode('සෞඛ්යය'), 'fi!LHh')
  assert.equal(decode('fi!LHh'), 'සෞඛ්‍යය')
  assert.equal(decode('fi!Ähh'), 'සෞඛ්‍යය')
})

for (const [word, code] of [['ඛ්‍යා','LHd'], ['ඛ්‍යු','LHq'], ['ඛ්‍යෙ','fLH'],
  ['ඛ්‍යෝ','fLHda'], ['ඛ්‍යෞ','fLH!'], ['සංඛ්‍යාව','ixLHdj'], ['වාක්‍යය','jdlHh']]) {
  test('yansaya ' + word, () => {
    assert.equal(encode(word), code)
    assert.equal(decode(code), word)
  })
}

for (const [input, word, code] of [
  ['jii', 'ජී', 'Ô'], ['ji', 'ජි', 'ð'], ['j', 'ජ්', 'Ê'],
  ['jee', 'ජේ', 'fÊ'], ['jiivithaya', 'ජීවිතය', 'Ôú;h'],
]) {
  test('Bindumathi ' + word, () => {
    assert.equal(type(input), word)
    assert.equal(encode(word), code)
    assert.equal(decode(code), word)
  })
}

test('old Bindumathi exports', () => assert.equal(decode('„ – f–'), 'ජී ජ් ජේ'))

test('FM clusters and vowel order',()=>{
  for(const letter of 'කඛගඝඞඟචඡජඣඤඥටඨඩඪණඬතථදධනඳපඵබභමඹයරලවශෂසහළෆ'){
    for(const cluster of ['','්‍ය','්‍ර']){
      for(const mark of ['','ා','ැ','ෑ','ි','ී','ු','ූ','ෙ','ේ','ෛ','ො','ෝ','ෞ']){
        const word=letter+cluster+mark
        const encoded=encode(word)
        assert.doesNotMatch(encoded, /[඀-෿]/,word)
        assert.equal(decode(encoded),word,word+' '+encoded)
      }
    }
  }
})

// Expected strings captured by typing into the public Sinhala phonetic editor.
const phoneticCases = [
  ['kRR kR Ru RR', 'ක෨ කෘ ඎ ඎ'],
  ['sinhala saukhyaya shrii jiivithaya mal kohaa','සින්හල සෞඛ්‍යය ශ්‍රී ජීවිතය මල් කොහා'],
  ['a aa A Aa AA ae aee ai au i ii ie u uu e ee ei ea o oo oe','අ ආ ඇ ඈ ඈ අඑ අඒ ඓ ඖ ඉ ඊ ඉඑ උ ඌ එ ඒ එඉ එඅ ඔ ඕ ඔඑ'],
  ['ka kaa kA kAa kAA kae ki kii kie ku kuu ke kee kei ko koo koe kau kai kru kruu kra kri kYa kya','ක කා කැ කෑ කෑ කඑ කි කී කිඑ කු කූ කෙ කේ කෙඉ කො කෝ කොඑ කෞ කෛ ක්ෘ ක්ෲ ක්‍ර ක්‍රි ක්‍ය ක්‍ය'],
  ['ba ca da fa ga ha ja ka la ma na pa qa ra sa ta va wa xa ya za','බ ක ඩ ෆ ග හ ජ ක ල ම න ප ද ර ස ට ව ව ංඅ ය අ'],
  ['Ba Ca Da Fa Ga Ha Ja Ka La Ma Na Pa Qa Ra Sa Ta Va Wa Xa Ya Za','ඹ ක ඪ ෆ ඝ ඃඅ ඣ ක ළ ම ණ ඵ ද ඍඅ ෂ ඨ ව ව ඞඅ ය අ'],
  ['kha gha cha chha jha tha thha dha dhha pha bha sha Sha Cha Tha Dha GNa KNa','ඛ ඝ ච ඡ ජ්හ ත ථ ද ධ ඵ භ ශ ෂ ච ථ ඪ්හ ඝ්ණ ක්ණ'],
  ['zga zja zda zdha zqa zka zha zna nnga nnda nndha nga nya gna ksha kSha','ඟ ඦ ඬ ඳ ඳ ඤ ඥ ංඅ න්න්ග න්න්ඩ න්න්ද න්ග න්‍ය ග්න ක්ශ ක්ෂ'],
  ['sri lanka Sri Lanka sixhala sinhala vidhyaava adhyaapanaya saamaanya prashnaya','ස්‍රි ලන්ක ෂ්‍රි ළන්ක සිංහල සින්හල විද්‍යාව අද්‍යාපනය සාමාන්‍ය ප්‍රශ්නය'],
  ['kR kRu kru kruu ru ruu kRa kRi R Ru RR','කෘ කෲ ක්ෘ ක්ෲ රු රූ කෘඅ කෘඉ ඍ ඎ ඎ'],
  ['k. ki, a! 123 _ + - / # @ : ; % & ( ) [abc]','ක්. කි, අ! 123 _ + - / # @ : ; % & ( ) [අබ්ක්]'],
  ['aayuboowan mama api sinhala sixhala siZnhaLa siZnhala laZkaa laxkaawa aMga paan poya gaurawa bauddha','ආයුබෝවන් මම අපි සින්හල සිංහල සිංහළ සිංහල ලඤා ලංකාව අම්ග පාන් පොය ගෞරව බෞඩ්ද'],
]
for (const [keys,expected] of phoneticCases) {
  test('Helakuru phonetic '+keys,()=>assert.equal(type(keys),expected))
}
test('Helakuru leaves pasted Sinhala and literal English intact',()=>{
  assert.equal(type('සෞඛ්‍යය\nshrii laxkaa \x60Word\x60'),'සෞඛ්‍යය\nශ්‍රී ලංකා Word')
})
