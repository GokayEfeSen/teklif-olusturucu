const test = require('node:test');
const assert = require('node:assert/strict');
const { sayiyiYaziyaCevir: s, tutariYaziyaCevir: t } = require('../src/js/yaziyla.js');

test('sayılar', () => {
  assert.equal(s(0), 'sıfır');
  assert.equal(s(1), 'bir');
  assert.equal(s(10), 'on');
  assert.equal(s(100), 'yüz');
  assert.equal(s(1000), 'bin');
  assert.equal(s(1001), 'bin bir');
  assert.equal(s(2000), 'iki bin');
  assert.equal(s(11000), 'on bir bin');
  assert.equal(s(101000), 'yüz bir bin');
  assert.equal(s(1000000), 'bir milyon');
  assert.equal(s(1000000000), 'bir milyar');
  assert.equal(s(12500), 'on iki bin beş yüz');
  assert.equal(s(999999), 'dokuz yüz doksan dokuz bin dokuz yüz doksan dokuz');
});

test('tutarlar', () => {
  assert.equal(t(0), 'Yalnız sıfır Türk lirasıdır.');
  assert.equal(t(100), 'Yalnız bir Türk lirasıdır.');
  assert.equal(t(1250000), 'Yalnız on iki bin beş yüz Türk lirasıdır.');
  assert.equal(t(100000000), 'Yalnız bir milyon Türk lirasıdır.');
  assert.equal(t(123456), 'Yalnız bin iki yüz otuz dört Türk lirası elli altı kuruştur.');
  assert.equal(t(5), 'Yalnız sıfır Türk lirası beş kuruştur.');
});

test('geçersiz girişler hata verir', () => {
  assert.throws(() => t(1.5));
  assert.throws(() => s(Number.MAX_SAFE_INTEGER + 1));
});
