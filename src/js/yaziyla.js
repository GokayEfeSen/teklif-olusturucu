/*
 * yaziyla.js — Tutarı Türkçe yazıya çevirir.
 * Örnek: 1250000 kuruş → "Yalnız on iki bin beş yüz Türk lirasıdır."
 */
(function (kok) {
  var BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  var ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  var BOLUKLER = ['', 'bin', 'milyon', 'milyar', 'trilyon', 'katrilyon'];

  // 0–999 arası
  function ucHane(n) {
    var y = Math.floor(n / 100), o = Math.floor((n % 100) / 10), b = n % 10;
    var parca = [];
    if (y) parca.push(y === 1 ? 'yüz' : BIRLER[y] + ' yüz');
    if (o) parca.push(ONLAR[o]);
    if (b) parca.push(BIRLER[b]);
    return parca.join(' ');
  }

  // Tam sayıyı yazıya çevirir (0 → "sıfır")
  function sayiyiYaziyaCevir(n) {
    if (!Number.isSafeInteger(n)) throw new RangeError('Sayı tam sayı ve güvenli aralıkta olmalı');
    if (n === 0) return 'sıfır';
    if (n < 0) return 'eksi ' + sayiyiYaziyaCevir(-n);
    var parcalar = [];
    var i = 0;
    while (n > 0) {
      var uc = n % 1000;
      if (uc) {
        if (i === 1 && uc === 1) parcalar.unshift('bin');        // "bir bin" değil "bin"
        else parcalar.unshift(ucHane(uc) + (BOLUKLER[i] ? ' ' + BOLUKLER[i] : ''));
      }
      n = Math.floor(n / 1000);
      i++;
      if (i >= BOLUKLER.length && n > 0) throw new RangeError('Sayı çok büyük');
    }
    return parcalar.join(' ');
  }

  // Kuruş cinsinden tutarı yazıya çevirir
  function tutariYaziyaCevir(kurus) {
    if (!Number.isSafeInteger(kurus)) throw new RangeError('Tutar kuruş cinsinden tam sayı olmalı');
    var eksi = kurus < 0;
    var a = Math.abs(kurus);
    var lira = Math.floor(a / 100), krs = a % 100;
    var metin = 'Yalnız ' + (eksi ? 'eksi ' : '') + sayiyiYaziyaCevir(lira) + ' Türk lirası';
    if (krs) metin += ' ' + sayiyiYaziyaCevir(krs) + ' kuruştur.';
    else metin += 'dır.';
    return metin;
  }

  var Yaziyla = { sayiyiYaziyaCevir: sayiyiYaziyaCevir, tutariYaziyaCevir: tutariYaziyaCevir };
  if (typeof module !== 'undefined' && module.exports) module.exports = Yaziyla;
  else kok.Yaziyla = Yaziyla;
})(this);
