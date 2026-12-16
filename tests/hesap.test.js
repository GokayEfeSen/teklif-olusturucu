const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/js/hesap.js');

test('yuvarlama kuralı: yarım yukarı, sıfırdan uzağa', () => {
  assert.equal(H.bolVeYuvarla(5, 2), 3);    // 2,5 → 3
  assert.equal(H.bolVeYuvarla(-5, 2), -3);  // -2,5 → -3
  assert.equal(H.bolVeYuvarla(4, 3), 1);    // 1,33 → 1
  assert.equal(H.bolVeYuvarla(5, 3), 2);    // 1,67 → 2
});

test('metin okuma: Türkçe ve noktalı biçimler', () => {
  assert.equal(H.kurusOku('1.234,56'), 123456);
  assert.equal(H.kurusOku('1234,5'), 123450);
  assert.equal(H.kurusOku('1234.56'), 123456);
  assert.equal(H.kurusOku('12.500'), 1250000);
  assert.equal(H.kurusOku('0,005'), 1);      // yarım kuruş yukarı
  assert.equal(H.kurusOku(''), null);
  assert.ok(Number.isNaN(H.kurusOku('abc')));
  assert.equal(H.miktarOku('2,5'), 2500);
});

test('0,1 + 0,2 ondalık hatası olmaz', () => {
  const s = H.hesapla({ kalemler: [
    { miktar: '1', birimFiyat: '0,10', kdvOrani: 0 },
    { miktar: '1', birimFiyat: '0,20', kdvOrani: 0 }
  ] });
  assert.equal(s.genelToplam, 30);
});

test('tek kalem, %20 KDV hariç', () => {
  const s = H.hesapla({ kalemler: [{ miktar: '2', birimFiyat: '1.000', kdvOrani: 20 }] });
  assert.equal(s.araToplam, 200000);
  assert.equal(s.toplamKdv, 40000);
  assert.equal(s.genelToplam, 240000);
  assert.deepEqual(s.hatalar, []);
});

test('çok kalem, farklı KDV oranları ayrı ayrı', () => {
  const s = H.hesapla({ kalemler: [
    { miktar: '10', birimFiyat: '100', kdvOrani: 20 },   // 1000 ₺ → KDV 200
    { miktar: '3', birimFiyat: '50', kdvOrani: 10 },     //  150 ₺ → KDV 15
    { miktar: '1', birimFiyat: '99,99', kdvOrani: 1 }    //  99,99 ₺ → KDV 1,00 (0,9999)
  ] });
  assert.equal(s.araToplam, 124999);
  assert.deepEqual(s.kdvGruplari.map(g => [g.oran, g.matrah, g.kdv]), [
    [20, 100000, 20000],
    [10, 15000, 1500],
    [1, 9999, 100]
  ]);
  assert.equal(s.genelToplam, 124999 + 21600);
});

test('yüzde iskonto, oranlara dağıtılır', () => {
  const s = H.hesapla({
    kalemler: [
      { miktar: '1', birimFiyat: '1000', kdvOrani: 20 },
      { miktar: '1', birimFiyat: '500', kdvOrani: 10 }
    ],
    iskonto: { tur: 'yuzde', deger: '10' }
  });
  assert.equal(s.iskonto, 15000);
  assert.deepEqual(s.kdvGruplari.map(g => g.matrah), [90000, 45000]);
  assert.equal(s.toplamKdv, 18000 + 4500);
  assert.equal(s.genelToplam, 135000 + 22500);
});

test('tutar iskonto', () => {
  const s = H.hesapla({
    kalemler: [{ miktar: '1', birimFiyat: '1000', kdvOrani: 20 }],
    iskonto: { tur: 'tutar', deger: '250' }
  });
  assert.equal(s.iskonto, 25000);
  assert.equal(s.matrah, 75000);
  assert.equal(s.toplamKdv, 15000);
  assert.equal(s.genelToplam, 90000);
});

test('tutar iskonto ara toplamdan büyükse sınırlanır ve uyarır', () => {
  const s = H.hesapla({
    kalemler: [{ miktar: '1', birimFiyat: '100', kdvOrani: 20 }],
    iskonto: { tur: 'tutar', deger: '500' }
  });
  assert.equal(s.genelToplam, 0);
  assert.equal(s.hatalar.length, 1);
});

test('KDV dahil fiyattan geriye hesap', () => {
  const s = H.hesapla({ kdvDahil: true, kalemler: [{ miktar: '1', birimFiyat: '1.200', kdvOrani: 20 }] });
  assert.equal(s.araToplam, 100000);
  assert.equal(s.toplamKdv, 20000);
  assert.equal(s.genelToplam, 120000);
});

test('KDV dahil: girilen toplam kuruşu kuruşuna korunur', () => {
  const s = H.hesapla({ kdvDahil: true, kalemler: [{ miktar: '3', birimFiyat: '99,99', kdvOrani: 20 }] });
  assert.equal(s.genelToplam, 29997);
  assert.equal(s.araToplam + s.toplamKdv, 29997);
});

test('kenar: boş alanlar ve 0 miktar hata vermez, 0 sayılır', () => {
  const s = H.hesapla({ kalemler: [
    { miktar: '', birimFiyat: '', kdvOrani: 20 },
    { miktar: '0', birimFiyat: '500', kdvOrani: 20 }
  ] });
  assert.equal(s.genelToplam, 0);
  assert.deepEqual(s.hatalar, []);
  assert.deepEqual(H.hesapla({}).genelToplam, 0);
});

test('kenar: negatif sayılar reddedilir', () => {
  const s = H.hesapla({ kalemler: [
    { miktar: '-1', birimFiyat: '100', kdvOrani: 20 },
    { miktar: '1', birimFiyat: '-100', kdvOrani: 20 },
    { miktar: '1', birimFiyat: '100', kdvOrani: 20 }
  ] });
  assert.equal(s.hatalar.length, 2);
  assert.equal(s.genelToplam, 12000);
});

test('kenar: çok büyük sayı reddedilir', () => {
  const s = H.hesapla({ kalemler: [{ miktar: '1000000', birimFiyat: '999.999.999', kdvOrani: 20 }] });
  assert.ok(s.hatalar.length >= 1);
  assert.equal(s.genelToplam, 0);
});

test('kenar: 1 kuruşluk kalemler, ondalıklı miktar', () => {
  const s = H.hesapla({ kalemler: [{ miktar: '2,5', birimFiyat: '0,01', kdvOrani: 0 }] });
  assert.equal(s.genelToplam, 3); // 2,5 kuruş → 3 kuruş
});

test('Türkçe tutar biçimi', () => {
  assert.equal(H.tutarBicim(1250000), '12.500,00 ₺');
  assert.equal(H.tutarBicim(5), '0,05 ₺');
});
