
import {test} from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {readFileSync} from 'node:fs'
const source = readFileSync('src/utils/converter.ts','utf8')
const js = ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})
const {convertSinglishToUnicode: type,convertLegacyToUnicode: decode,convertUnicodeToLegacy,restoreLegacyPunctuation} =
  await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const encode = text => restoreLegacyPunctuation(convertUnicodeToLegacy(text))
for (const [input,expected] of [['sinhala','සිංහල'],['sixhala','සිංහල'],['kru','කෘ'],['shrii','ශ්‍රී'],['xi','ංඉ'],['mama `React`','මම React'],['podi','පොඩි']]) {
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
