// Telefon uygulamasının PDF belgesi (uygulama/src/belge-html.js) için testler.
const test = require('node:test');
const assert = require('node:assert');
const BelgeHtml = require('../uygulama/src/belge-html.js');

const ornek = {
  firma: { ad: 'Usta Ali Tadilat', tel: '0555 000 00 00' },
  musteri: { ad: 'Ayşe Hanım' },
  teklifNo: '2026-001',
  tarih: '2026-12-17',
  gecerlilik: 15,
  kalemler: [
    { aciklama: 'Fayans döşeme', miktar: '20', birim: 'm²', birimFiyat: '500', kdvOrani: 20 },
    { aciklama: '', miktar: '', birim: '', birimFiyat: '', kdvOrani: 20 }
  ],
  kdvDahil: false,
  iskonto: { tur: 'yuzde', deger: '' },
  notlar: 'Ödeme: İş tesliminde.'
};

test('belge temel bilgileri ve toplamı içerir', () => {
  const { html, sonuc } = BelgeHtml.olustur(ornek);
  assert.strictEqual(sonuc.genelToplam, 1200000); // 10.000 + %20 KDV = 12.000,00 ₺
  assert.match(html, /FİYAT TEKLİFİ/);
  assert.match(html, /2026-001/);
  assert.match(html, /17\.12\.2026/);
  assert.match(html, /01\.01\.2027 tarihine kadar/);
  assert.match(html, /12\.000,00/);
  assert.match(html, /Yalnız on iki bin Türk lirasıdır\./);
  assert.match(html, /fatura yerine geçmez/);
  // Boş satır basılmaz: tabloda tek kalem
  assert.strictEqual((html.match(/<tr><td class="orta">/g) || []).length, 1);
});

test('kullanıcı girdisi HTML olarak çalışmaz', () => {
  const { html } = BelgeHtml.olustur({ ...ornek, musteri: { ad: '<script>alert(1)</script>' } });
  assert.ok(!html.includes('<script>'));
  assert.match(html, /&lt;script&gt;/);
});

test('hazırlandı notu sadece istenince eklenir', () => {
  assert.ok(!BelgeHtml.olustur(ornek).html.includes('class="hazirlandi"'));
  assert.match(BelgeHtml.olustur(ornek, { hazirlandiNotu: 'X ile hazırlandı' }).html, /X ile hazırlandı/);
});

test('boş teklif çökmez', () => {
  const { html, sonuc } = BelgeHtml.olustur({});
  assert.strictEqual(sonuc.genelToplam, 0);
  assert.match(html, /Henüz kalem eklenmedi/);
});

test('logo sadece istenince ve geçerli resimse basılır', () => {
  const logo = 'data:image/png;base64,iVBORw0KGgo=';
  const veri = { ...ornek, firma: { ...ornek.firma, logo } };
  assert.ok(!BelgeHtml.olustur(veri).html.includes('<img'));
  assert.match(BelgeHtml.olustur(veri, { logo: true }).html, /<img class="logo"/);
  const kotu = { ...ornek, firma: { ad: 'X', logo: 'javascript:alert(1)' } };
  assert.ok(!BelgeHtml.olustur(kotu, { logo: true }).html.includes('<img'));
});

test('şablonlar farklı stil ekler, bilinmeyen şablon klasik olur', () => {
  const klasik = BelgeHtml.olustur(ornek).html;
  assert.match(BelgeHtml.olustur(ornek, { sablon: 'modern' }).html, /#0f766e/);
  assert.strictEqual(BelgeHtml.olustur(ornek, { sablon: 'yok' }).html, klasik);
  assert.deepStrictEqual(Object.keys(BelgeHtml.SABLONLAR), ['klasik', 'modern', 'sade']);
});
