import { createRequire } from 'node:module';

// Hata kaydi etiket kurali (#393). Sinanan kod, is akisinin require ile yukledigi modulun kendisidir.
const require = createRequire(import.meta.url);
const { plan, classScanNote, riskNote, metadataProblems, metadataNote, METADATA_MARKER } = require('./issue-labels.cjs');
const { classScanProblems, riskLinkProblems } = require('./pr-rules.cjs');

const bug = (severity) => `### Ne oldu?\n\nx\n\n### Şiddet\n\n${severity}\n\n### Sürüm\n\n_No response_`;
let failures = 0;
function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`  ${ok ? 'OK    ' : 'YANLIS'} ${name}${ok ? '' : ` (beklenen ${JSON.stringify(expected)}, gelen ${JSON.stringify(actual)})`}`);
}

check('Sablondan, etiketler tam', plan({ title: '[HATA] x', body: bug('Orta — sorun var'), labels: ['tur:hata', 'surec:TEC.13', 'oncelik:orta'] }), { add: [], note: null });
check('NEGATIF: surec yok -> eklenir', plan({ title: '[HATA] x', body: bug('Orta — sorun var'), labels: ['tur:hata', 'oncelik:orta'] }).add, ['surec:TEC.13']);
check('NEGATIF: oncelik yok, Kritik -> yuksek', plan({ title: '[HATA] x', body: bug('Kritik — sistem kullanılamıyor'), labels: ['tur:hata', 'surec:TEC.13'] }).add, ['oncelik:yuksek']);
check('Yuksek -> yuksek', plan({ title: '[HATA] x', body: bug('Yüksek — ana iş akışı çalışmıyor'), labels: ['tur:hata', 'surec:TEC.13'] }).add, ['oncelik:yuksek']);
check('Dusuk -> dusuk', plan({ title: '[HATA] x', body: bug('Düşük — görsel'), labels: ['tur:hata', 'surec:TEC.13'] }).add, ['oncelik:dusuk']);
check('NEGATIF: siddet yok -> not yazilir', plan({ title: '[HATA] main kirmizi', body: 'serbest metin', labels: ['tur:hata', 'surec:TEC.13'] }).note !== null, true);
check('Elle verilen oncelik korunur', plan({ title: '[HATA] x', body: bug('Düşük — görsel'), labels: ['tur:hata', 'surec:TEC.13', 'oncelik:yuksek'] }).add, []);
check('Etiketsiz [HATA] basligi: tur da eklenir', plan({ title: '[HATA] x', body: bug('Orta — x'), labels: [] }).add, ['surec:TEC.13', 'tur:hata', 'oncelik:orta']);
check('Hata olmayan issue dokunulmaz', plan({ title: '[GÖREV] x', body: bug('Orta'), labels: ['tur:gelistirme'] }), { add: [], note: null });
check('CRLF govde', plan({ title: '[HATA] x', body: bug('Orta — x').replace(/\n/g, '\r\n'), labels: ['tur:hata', 'surec:TEC.13'] }).add, ['oncelik:orta']);

console.log('Sinif taramasi notu (#491):');
const red = '## Belirti\n\n`main` dalinda CI basarisiz.';
check('NEGATIF: sablonsuz main kirmizi kaydi -> not yazilir', classScanNote({ title: '[HATA] main kırmızı: CI', body: red, labels: ['tur:hata'] }) !== null, true);
check('Sablonla acilan kayit -> not yok', classScanNote({ title: '[HATA] x', body: `${bug('Orta')}\n\n### Aynı sınıf başka nerede?\n\nSınıf: incelenecek`, labels: ['tur:hata'] }), null);
check('Hata olmayan issue -> not yok', classScanNote({ title: '[GÖREV] x', body: 'x', labels: ['tur:gelistirme'] }), null);
const sample = (classScanNote({ title: '[HATA] main kırmızı: CI', body: red, labels: ['tur:hata'] }) || '').match(/```\n([\s\S]*?)```/)[1];
check('Nottaki ornek, PR kuralinin basligiyla bulunur (yer tutucular doldurulunca gecer)',
  classScanProblems([{ number: 1, closing: true, title: '[HATA] x', labels: ['tur:hata'], body: sample.replace(/<[^>]*>/g, 'dolu') }]), []);

console.log('Risk defteri notu (#489):');
check('NEGATIF: sablonsuz main kirmizi kaydi -> not yazilir', riskNote({ title: '[HATA] main kırmızı: CI', body: red, labels: ['tur:hata'] }) !== null, true);
check('NEGATIF: sablonsuz duzeltici kayit -> not yazilir', riskNote({ title: '[DÜZELTİCİ] x', body: '### Tespit edilen uygunsuzluk\n\nx', labels: ['tur:duzeltici-faaliyet'] }) !== null, true);
check('Sablonla acilan kayit -> not yok', riskNote({ title: '[HATA] x', body: `${bug('Orta')}\n\n### Risk defteri\n\nyeni`, labels: ['tur:hata'] }), null);
check('Gorev issue\'su -> not yok', riskNote({ title: '[GÖREV] x', body: 'x', labels: ['tur:gelistirme'] }), null);
const riskSample = (riskNote({ title: '[HATA] main kırmızı: CI', body: red, labels: ['tur:hata'] }) || '').match(/```\n([\s\S]*?)```/)[1];
check('Nottaki ornek, PR kuralinin basligiyla bulunur (R-NN doldurulunca gecer)',
  riskLinkProblems([{ number: 9, closing: true, title: '[HATA] x', labels: ['tur:hata'], body: riskSample.replace('R-NN', 'R-28') }],
    '### R-28 — x\n\n#9\n'), []);

console.log('Butun issue: tur, surec, milestone (K-47; #465):');
check('Tam issue', metadataProblems({ labels: ['tur:gelistirme', 'surec:MAN.8'], milestone: { title: 'SK' } }), []);
check('NEGATIF: milestone yok', metadataProblems({ labels: ['tur:hata', 'surec:TEC.13'], milestone: null }), ['milestone']);
check('NEGATIF: surec yok', metadataProblems({ labels: ['tur:gelistirme'], milestone: { title: 'SK' } }), ['`surec:` etiketi']);
check('NEGATIF: hicbiri yok', metadataProblems({ labels: ['modul:genel'] }).length, 3);
check('Not isaret tasir (bir kez yazilir)', metadataNote(['milestone']).startsWith(METADATA_MARKER), true);

console.log(failures === 0 ? '\nTum ornekler beklendigi gibi.' : `\n${failures} ornek beklenenden farkli!`);
process.exit(failures ? 1 : 0);
