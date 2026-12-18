const test = require('node:test');
const assert = require('node:assert/strict');
const Depolama = require('../src/js/depolama.js');

function sahteDepo() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
}

test('firma kaydet / oku', () => {
  const d = Depolama.olustur(sahteDepo());
  assert.deepEqual(d.firmaOku(), {});
  d.firmaKaydet({ ad: 'Yılmaz Tadilat' });
  assert.equal(d.firmaOku().ad, 'Yılmaz Tadilat');
});

test('teklif numarası yıl içinde artar, yeni yılda sıfırlanır', () => {
  const d = Depolama.olustur(sahteDepo());
  assert.equal(d.sonrakiTeklifNo(2026), '2026-001');
  d.teklifKaydet({ teklifNo: '2026-001' });
  assert.equal(d.sonrakiTeklifNo(2026), '2026-002');
  d.teklifKaydet({ teklifNo: '2026-001' }); // aynı teklifi tekrar kaydetmek sayacı artırmaz
  assert.equal(d.sonrakiTeklifNo(2026), '2026-002');
  d.teklifKaydet({ teklifNo: 'ÖZEL-7' });   // elle yazılan numara sayacı bozmaz
  assert.equal(d.sonrakiTeklifNo(2026), '2026-002');
  assert.equal(d.sonrakiTeklifNo(2027), '2027-001');
});

test('aynı numara güncellenir, en fazla 10 teklif tutulur, en yeni üstte', () => {
  const d = Depolama.olustur(sahteDepo());
  for (let i = 1; i <= 12; i++) d.teklifKaydet({ teklifNo: '2026-' + String(i).padStart(3, '0') });
  d.teklifKaydet({ teklifNo: '2026-012', musteri: { ad: 'Güncel' } });
  const l = d.teklifler();
  assert.equal(l.length, Depolama.AZAMI_TEKLIF);
  assert.equal(l[0].teklifNo, '2026-012');
  assert.equal(l[0].musteri.ad, 'Güncel');
  assert.equal(l.filter(t => t.teklifNo === '2026-012').length, 1);
  assert.equal(d.teklifBul('2026-001'), null);
});

test('boş numaralı teklif reddedilir', () => {
  const d = Depolama.olustur(sahteDepo());
  assert.throws(() => d.teklifKaydet({ teklifNo: '' }));
});

test('yedek indir → başka cihazda yükle', () => {
  const a = Depolama.olustur(sahteDepo());
  a.firmaKaydet({ ad: 'A Firma', logo: 'data:image/png;base64,AAAA' });
  a.teklifKaydet({ teklifNo: '2026-001' });
  a.tercihKaydet({ sablon: 'modern' });
  const yedek = JSON.stringify(a.yedekOlustur());

  const b = Depolama.olustur(sahteDepo());
  assert.deepEqual(b.yedekYukle(yedek), { teklifSayisi: 1 });
  assert.equal(b.firmaOku().ad, 'A Firma');
  assert.equal(b.firmaOku().logo, 'data:image/png;base64,AAAA');
  assert.equal(b.tercihOku().sablon, 'modern');
  assert.equal(b.sonrakiTeklifNo(2026), '2026-002');
});

test('hatalı yedek hiçbir şeyi değiştirmez', () => {
  const d = Depolama.olustur(sahteDepo());
  d.firmaKaydet({ ad: 'Eski' });
  assert.throws(() => d.yedekYukle('bozuk{'), /JSON/);
  assert.throws(() => d.yedekYukle({ uygulama: 'baska' }), /ait/);
  assert.throws(() => d.yedekYukle({ uygulama: 'teklif-olusturucu', surum: 99 }), /sürüm/);
  assert.equal(d.firmaOku().ad, 'Eski');
});

test('yedekteki güvensiz logo atılır', () => {
  const d = Depolama.olustur(sahteDepo());
  d.yedekYukle({ uygulama: 'teklif-olusturucu', surum: 1, firma: { ad: 'X', logo: 'javascript:alert(1)' } });
  assert.equal(d.firmaOku().logo, undefined);
});

test('bozuk kayıt uygulamayı çökertmez, dolu hafıza anlaşılır hata verir', () => {
  const s = sahteDepo();
  s.setItem('teklif-olusturucu:teklifler', '{{bozuk');
  const d = Depolama.olustur(s);
  assert.deepEqual(d.teklifler(), []);
  const dolu = Depolama.olustur({ getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } });
  assert.throws(() => dolu.firmaKaydet({ ad: 'x' }), /hafıza/);
});

test('azamiTeklif seçeneği daha fazla teklif saklamaya izin verir', () => {
  const bellek = {};
  const d = Depolama.olustur({ getItem: (k) => bellek[k] ?? null, setItem: (k, v) => { bellek[k] = v; } }, { azamiTeklif: 50 });
  for (let i = 1; i <= 15; i++) d.teklifKaydet({ teklifNo: '2026-' + String(i).padStart(3, '0') });
  assert.strictEqual(d.teklifler().length, 15);
});
