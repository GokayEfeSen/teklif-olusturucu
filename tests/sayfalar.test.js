// Üretilen sayfaların SEO ve bağlantı kontrolleri. Önce "npm run uret" çalıştırılmış olmalı.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const KAYNAK = path.join(__dirname, '..', 'sayfalar');
const slugs = fs.readdirSync(KAYNAK).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, ''));
const dosyalar = ['index.html'].concat(slugs.map(s => s + '/index.html'));
const oku = d => fs.readFileSync(path.join(SRC, d), 'utf8');
const metin = html => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('tüm sayfalar üretilmiş', () => {
  dosyalar.forEach(d => assert.ok(fs.existsSync(path.join(SRC, d)), d + ' yok; "npm run uret" çalıştırın'));
});

test('benzersiz title ve description, tek h1, canonical', () => {
  const basliklar = new Set(), aciklamalar = new Set();
  dosyalar.forEach(d => {
    const h = oku(d);
    const t = (/<title>([^<]+)<\/title>/.exec(h) || [])[1];
    const a = (/<meta name="description" content="([^"]+)"/.exec(h) || [])[1];
    assert.ok(t, d + ': title yok'); assert.ok(a, d + ': description yok');
    assert.ok(!basliklar.has(t), d + ': title tekrar ediyor'); basliklar.add(t);
    assert.ok(!aciklamalar.has(a), d + ': description tekrar ediyor'); aciklamalar.add(a);
    assert.ok(t.length <= 70, d + ': title çok uzun (' + t.length + ')');
    assert.ok(a.length >= 70 && a.length <= 170, d + ': description uzunluğu ' + a.length);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, d + ': h1 sayısı 1 değil');
    assert.ok(/<link rel="canonical"/.test(h), d + ': canonical yok');
    assert.ok(/<html lang="tr">/.test(h), d + ': lang="tr" yok');
  });
});

test('meslek sayfaları: 400–800 kelime, SSS 4–6, geçerli FAQPage JSON-LD, form bağlantısı', () => {
  const HK = require('../src/js/hazir-kalemler.js');
  slugs.forEach(s => {
    const h = oku(s + '/index.html');
    if (!/\?meslek=/.test(h)) return;
    const meslek = /\?meslek=([a-z-]+)/.exec(h)[1];
    assert.ok(HK[meslek], s + ': hazır kalem yok: ' + meslek);
    const main = /<main[\s\S]*<\/main>/.exec(h)[0];
    const kelime = metin(main).trim().split(' ').length;
    assert.ok(kelime >= 400 && kelime <= 800, s + ': kelime sayısı ' + kelime);
    const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h);
    assert.ok(ld, s + ': JSON-LD yok');
    const veri = JSON.parse(ld[1]);
    assert.equal(veri['@type'], 'FAQPage');
    assert.ok(veri.mainEntity.length >= 4 && veri.mainEntity.length <= 6, s + ': SSS sayısı');
  });
});

test('fiyat tablosunda rakamlı fiyat yok (örnek fiyatlar piyasa fiyatı gibi sunulmaz)', () => {
  const HK = require('../src/js/hazir-kalemler.js');
  Object.keys(HK).forEach(k => HK[k].kalemler.forEach(x => assert.equal(x.birimFiyat, undefined, k + ': fiyat girilmiş')));
});

test('iç bağlantılar kırık değil', () => {
  dosyalar.forEach(d => {
    const h = oku(d);
    const re = /(?:href|src)="([^"#:]+?)(?:\?[^"]*)?"/g;
    let m;
    while ((m = re.exec(h))) {
      const hedef = path.normalize(path.join(SRC, path.dirname(d), m[1]));
      assert.ok(fs.existsSync(hedef), d + ' → kırık bağlantı: ' + m[1]);
    }
  });
});

test('her sayfada "fatura yerine geçmez" notu var', () => {
  dosyalar.forEach(d => assert.ok(oku(d).includes('fatura yerine geçmez'), d));
});

test('sitemap tüm sayfaları içerir, robots sitemap gösterir', () => {
  const sm = fs.readFileSync(path.join(SRC, 'sitemap.xml'), 'utf8');
  slugs.forEach(s => assert.ok(sm.includes('/' + s + '/'), 'sitemap: ' + s));
  assert.ok(/Sitemap: https:\/\//.test(fs.readFileSync(path.join(SRC, 'robots.txt'), 'utf8')));
});

test('reklam ve web ödemesi yok (gelir modeli, CLAUDE.md 1A)', () => {
  dosyalar.forEach(d => {
    const h = oku(d);
    assert.ok(!/adsbygoogle|googlesyndication|iyzico|paytr/i.test(h), d + ': reklam veya ödeme kodu bulundu');
  });
});

test('ana sayfa ve meslek/rehber sayfalarında uygulama alanı var', () => {
  dosyalar.forEach(d => {
    const h = oku(d);
    const genel = /gizlilik-politikasi|hakkimizda|iletisim/.test(d);
    assert.equal(h.includes('id="b-uygulama"'), !genel, d);
  });
});
