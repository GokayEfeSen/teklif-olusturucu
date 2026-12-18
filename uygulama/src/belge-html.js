/*
 * belge-html.js — Telefon uygulamasında PDF'e dönüştürülecek teklif belgesini
 * HTML metni olarak üretir (expo-print bu HTML'den A4 PDF yapar).
 *
 * Web sitesindeki belge.js ile aynı bilgileri aynı sırayla basar.
 * Kullanıcının yazdığı her şey kaçışlanır (escape); HTML olarak çalıştırılmaz.
 * Node testleri: ../../tests/belge-html.test.js
 */
var Hesap = require('../../src/js/hesap');
var Yaziyla = require('../../src/js/yaziyla');
var Degerler = require('../../src/js/degerler');

function kac(metin) {
  return String(metin === undefined || metin === null ? '' : metin)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

var miktarBicimci = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
function miktarBicim(binde) { return miktarBicimci.format(binde / 1000); }

function tarihBicim(iso) {
  if (!iso) return '';
  var p = String(iso).split('-');
  return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : String(iso);
}

// Geçerlilik bitiş tarihi (GG.AA.YYYY). Saat dilimi kaymasın diye öğlen alınır.
function sonGecerlilik(iso, gun) {
  gun = parseInt(gun, 10);
  if (!iso || !(gun > 0)) return '';
  var p = String(iso).split('-').map(Number);
  if (p.length !== 3 || p.some(isNaN)) return '';
  var t = new Date(p[0], p[1] - 1, p[2], 12);
  t.setDate(t.getDate() + gun);
  var iki = function (n) { return String(n).padStart(2, '0'); };
  return iki(t.getDate()) + '.' + iki(t.getMonth() + 1) + '.' + t.getFullYear();
}

var CSS = [
  '@page { size: A4; margin: 12mm; }',
  '* { box-sizing: border-box; }',
  'body { margin: 0; font-family: -apple-system, "Helvetica Neue", Roboto, Arial, sans-serif; font-size: 10.5pt; color: #1f2933; }',
  '.ust { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid #1d4ed8; padding-bottom: 10px; }',
  '.firma-ad { font-size: 15pt; font-weight: 700; margin-bottom: 4px; }',
  '.baslik { text-align: right; }',
  '.baslik-yazi { font-size: 16pt; font-weight: 800; color: #1d4ed8; letter-spacing: 1px; }',
  'dl { margin: 6px 0 0; display: grid; grid-template-columns: auto auto; gap: 2px 10px; }',
  'dt { color: #52606d; } dd { margin: 0; font-weight: 600; }',
  '.musteri { margin: 14px 0; } .etiket { color: #52606d; font-size: 9pt; text-transform: uppercase; }',
  '.musteri-ad { font-weight: 700; font-size: 12pt; }',
  'table { width: 100%; border-collapse: collapse; }',
  'th { background: #eef2ff; text-align: left; font-size: 9pt; padding: 6px; }',
  'td { padding: 6px; border-bottom: 1px solid #e4e7eb; vertical-align: top; }',
  'tr { break-inside: avoid; page-break-inside: avoid; }',
  '.sag { text-align: right; white-space: nowrap; } .orta { text-align: center; }',
  '.kdv-notu { font-size: 9pt; color: #52606d; margin: 6px 0 0; }',
  '.toplam { margin-left: auto; width: 60%; margin-top: 10px; break-inside: avoid; }',
  '.toplam dl { grid-template-columns: 1fr auto; } .toplam dd { text-align: right; }',
  '.genel { font-size: 12pt; font-weight: 800; border-top: 2px solid #1f2933; padding-top: 4px; }',
  '.yaziyla { font-style: italic; margin: 6px 0 0; text-align: right; }',
  '.notlar { margin-top: 16px; white-space: pre-wrap; break-inside: avoid; }',
  '.alt { margin-top: 24px; break-inside: avoid; }',
  '.fatura-degil { font-size: 8.5pt; color: #52606d; margin: 12px 0 0; }',
  '.hazirlandi { font-size: 8pt; color: #9aa5b1; margin: 4px 0 0; }',
  '.logo { max-width: 120px; max-height: 70px; margin-bottom: 6px; display: block; }',
  '.firma-ust { display: flex; gap: 12px; align-items: flex-start; }'
].join('\n');

// Görünüm şablonları (web'deki yazdir.css ile aynı renkler). Klasik ücretsiz, diğerleri premium.
var SABLONLAR = {
  klasik: { ad: 'Klasik', css: '' },
  modern: {
    ad: 'Modern',
    css: [
      '.ust { background: #0f766e; color: #fff; border-bottom: 0; padding: 14px; border-radius: 6px; }',
      '.baslik-yazi, .ust dt, .ust dd { color: #fff; }',
      '.logo { background: #fff; padding: 3px; border-radius: 4px; }',
      'th { background: #e6f4f2; }',
      '.genel { color: #0f766e; }'
    ].join('\n')
  },
  sade: {
    ad: 'Sade',
    css: [
      '.ust { border-bottom: 2px solid #111; }',
      '.baslik-yazi { color: #111; }',
      'th { background: #fff; border-bottom: 2px solid #111; }',
      '.notlar { border: 1px solid #999; padding: 8px; }'
    ].join('\n')
  }
};

/*
 * olustur(veri, secenek)
 * veri: { firma, musteri, teklifNo, tarih, gecerlilik, kalemler, kdvDahil, iskonto, notlar }
 * secenek.hazirlandiNotu: ücretsiz sürümde belgenin en altına eklenen küçük not (boşsa eklenmez)
 * secenek.logo: true ise firma.logo (data:image/...) belgeye konur (premium)
 * secenek.sablon: 'klasik' | 'modern' | 'sade' (bilinmeyen değer klasik sayılır)
 * Dönen: { html, sonuc } — sonuc Hesap.hesapla() çıktısıdır.
 */
function olustur(veri, secenek) {
  veri = veri || {};
  secenek = secenek || {};
  var f = veri.firma || {}, m = veri.musteri || {};
  var kalemler = veri.kalemler || [];
  var sonuc = Hesap.hesapla({ kalemler: kalemler, kdvDahil: !!veri.kdvDahil, iskonto: veri.iskonto });
  var tb = Hesap.tutarBicim;

  var firmaSatirlari = [
    f.adres,
    [f.tel, f.eposta].filter(Boolean).join(' · '),
    f.vd || f.vn ? [f.vd ? f.vd + ' V.D.' : '', f.vn ? 'No: ' + f.vn : ''].filter(Boolean).join(' – ') : ''
  ].filter(Boolean).map(function (s) { return '<div>' + kac(s) + '</div>'; }).join('');

  var logo = secenek.logo && f.logo && /^data:image\/(png|jpe?g);base64,[A-Za-z0-9+\/=]+$/.test(f.logo)
    ? '<img class="logo" alt="" src="' + f.logo + '">' : '';
  var sablon = SABLONLAR[secenek.sablon] || SABLONLAR.klasik;

  var son = sonGecerlilik(veri.tarih, veri.gecerlilik);
  var bilgi = [['Teklif no', veri.teklifNo], ['Tarih', tarihBicim(veri.tarih)], ['Geçerlilik', son ? son + ' tarihine kadar' : '']]
    .filter(function (s) { return s[1]; })
    .map(function (s) { return '<dt>' + kac(s[0]) + '</dt><dd>' + kac(s[1]) + '</dd>'; }).join('');

  var sira = 0;
  var satirlar = kalemler.map(function (k, i) {
    var s = sonuc.satirlar[i];
    if (!s || (!k.aciklama && !s.tutar)) return ''; // tamamen boş satırı basma
    sira++;
    return '<tr><td class="orta">' + sira + '</td><td>' + kac(k.aciklama) + '</td>' +
      '<td class="sag">' + kac(miktarBicim(s.miktarBinde)) + '</td><td>' + kac(k.birim) + '</td>' +
      '<td class="sag">' + kac(tb(s.birimFiyatKurus)) + '</td><td class="sag">%' + kac(s.kdvOrani) + '</td>' +
      '<td class="sag">' + kac(tb(s.tutar)) + '</td></tr>';
  }).join('');
  if (!sira) satirlar = '<tr><td class="orta" colspan="7">Henüz kalem eklenmedi.</td></tr>';

  var toplam = '<dt>Ara toplam (KDV hariç)</dt><dd>' + kac(tb(sonuc.araToplam)) + '</dd>';
  if (sonuc.iskonto) {
    toplam += '<dt>İskonto</dt><dd>− ' + kac(tb(sonuc.iskonto)) + '</dd>';
    toplam += '<dt>İskontolu tutar</dt><dd>' + kac(tb(sonuc.matrah)) + '</dd>';
  }
  sonuc.kdvGruplari.forEach(function (g) {
    if (g.matrah || g.kdv) toplam += '<dt>KDV %' + kac(g.oran) + '</dt><dd>' + kac(tb(g.kdv)) + '</dd>';
  });
  toplam += '<dt class="genel">GENEL TOPLAM</dt><dd class="genel">' + kac(tb(sonuc.genelToplam)) + '</dd>';

  var notlar = veri.notlar && String(veri.notlar).trim()
    ? '<section class="notlar"><div class="etiket">Notlar ve şartlar</div><div>' + kac(String(veri.notlar).trim()) + '</div></section>'
    : '';

  var html = '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Fiyat teklifi ' + kac(veri.teklifNo) + '</title><style>' + CSS + '\n' + sablon.css + '</style></head><body>' +
    '<header class="ust"><div>' + logo + '<div class="firma-ad">' + kac(f.ad || 'Firma adı') + '</div>' + firmaSatirlari + '</div>' +
    '<div class="baslik"><div class="baslik-yazi">FİYAT TEKLİFİ</div><dl>' + bilgi + '</dl></div></header>' +
    '<section class="musteri"><div class="etiket">Sayın</div><div class="musteri-ad">' + kac(m.ad || '—') + '</div>' +
    [m.adres, m.tel].filter(Boolean).map(function (s) { return '<div>' + kac(s) + '</div>'; }).join('') + '</section>' +
    '<table><thead><tr><th class="orta">#</th><th>Açıklama</th><th class="sag">Miktar</th><th>Birim</th>' +
    '<th class="sag">Birim fiyat</th><th class="sag">KDV</th><th class="sag">Tutar</th></tr></thead><tbody>' + satirlar + '</tbody></table>' +
    '<p class="kdv-notu">' + (veri.kdvDahil ? 'Birim fiyatlar ve satır tutarları KDV dahildir.' : 'Birim fiyatlar ve satır tutarları KDV hariçtir.') + '</p>' +
    '<section class="toplam"><dl>' + toplam + '</dl><p class="yaziyla">' + kac(Yaziyla.tutariYaziyaCevir(sonuc.genelToplam)) + '</p></section>' +
    notlar +
    '<footer class="alt"><div>Teklifi veren: ' + kac(f.ad || '') + '</div>' +
    '<p class="fatura-degil">' + kac(Degerler.faturaDegilNotu) + '</p>' +
    (secenek.hazirlandiNotu ? '<p class="hazirlandi">' + kac(secenek.hazirlandiNotu) + '</p>' : '') +
    '</footer></body></html>';

  return { html: html, sonuc: sonuc };
}

module.exports = { olustur: olustur, SABLONLAR: SABLONLAR, kac: kac, sonGecerlilik: sonGecerlilik, tarihBicim: tarihBicim };
