/*
 * belge.js — Teklif verisinden yazdırılacak belgeyi (A4) oluşturur.
 * Tüm metinler textContent ile yazılır; kullanıcı girdisi HTML olarak çalıştırılmaz.
 */
(function (kok) {
  var H = kok.Hesap, Y = kok.Yaziyla, D = kok.Degerler;

  function el(etiket, sinif, metin) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin !== undefined && metin !== null) e.textContent = metin;
    return e;
  }

  var miktarBicimci = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
  function miktarBicim(binde) { return miktarBicimci.format(binde / 1000); }

  function tarihBicim(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : iso;
  }

  function sonGecerlilik(iso, gun) {
    gun = parseInt(gun, 10);
    if (!iso || !(gun > 0)) return '';
    var t = new Date(iso + 'T12:00:00');
    t.setDate(t.getDate() + gun);
    return t.toLocaleDateString('tr-TR');
  }

  function satirlarEkle(kutu, satirlar) {
    satirlar.forEach(function (m) {
      if (m) kutu.appendChild(el('div', null, m));
    });
  }

  /*
   * olustur(veri, sonuc)
   * veri: formdaki her şey (firma, musteri, teklifNo, tarih, gecerlilik, kalemler, kdvDahil, notlar, sablon)
   * sonuc: Hesap.hesapla() çıktısı
   */
  function olustur(veri, sonuc) {
    var f = veri.firma || {}, m = veri.musteri || {};
    var belge = el('article', 'belge sablon-' + (veri.sablon || 'klasik'));
    belge.id = 'belge';

    // Üst kısım: logo + firma | başlık + numara
    var ust = el('header', 'b-ust');
    var firma = el('div', 'b-firma');
    if (f.logo && /^data:image\//.test(f.logo)) {
      var img = el('img', 'b-logo');
      img.src = f.logo; img.alt = (f.ad || 'Firma') + ' logosu';
      firma.appendChild(img);
    }
    var fBilgi = el('div', 'b-firma-bilgi');
    fBilgi.appendChild(el('div', 'b-firma-ad', f.ad || 'Firma adı'));
    satirlarEkle(fBilgi, [
      f.adres,
      [f.tel, f.eposta].filter(Boolean).join(' · '),
      f.vd || f.vn ? [f.vd ? f.vd + ' V.D.' : '', f.vn ? 'No: ' + f.vn : ''].filter(Boolean).join(' – ') : ''
    ]);
    firma.appendChild(fBilgi);
    ust.appendChild(firma);

    var baslik = el('div', 'b-baslik');
    baslik.appendChild(el('div', 'b-baslik-yazi', 'FİYAT TEKLİFİ'));
    var bilgi = el('dl', 'b-bilgi');
    [['Teklif no', veri.teklifNo], ['Tarih', tarihBicim(veri.tarih)], ['Geçerlilik', sonGecerlilik(veri.tarih, veri.gecerlilik) ? sonGecerlilik(veri.tarih, veri.gecerlilik) + ' tarihine kadar' : '']]
      .forEach(function (s) { if (s[1]) { bilgi.appendChild(el('dt', null, s[0])); bilgi.appendChild(el('dd', null, s[1])); } });
    baslik.appendChild(bilgi);
    ust.appendChild(baslik);
    belge.appendChild(ust);

    // Müşteri
    var mus = el('section', 'b-musteri');
    mus.appendChild(el('div', 'b-etiket', 'Sayın'));
    mus.appendChild(el('div', 'b-musteri-ad', m.ad || '—'));
    satirlarEkle(mus, [m.adres, m.tel]);
    belge.appendChild(mus);

    // Kalemler tablosu
    var tablo = el('table', 'b-tablo');
    var thead = el('thead'), tr = el('tr');
    ['#', 'Açıklama', 'Miktar', 'Birim', 'Birim fiyat', 'KDV', 'Tutar'].forEach(function (b, i) {
      var th = el('th', i >= 2 && i !== 3 ? 'sag' : null, b); th.scope = 'col'; tr.appendChild(th);
    });
    thead.appendChild(tr); tablo.appendChild(thead);
    var tbody = el('tbody'), sira = 0;
    (veri.kalemler || []).forEach(function (k, i) {
      var s = sonuc.satirlar[i];
      if (!s || (!k.aciklama && !s.tutar)) return; // tamamen boş satırı basma
      sira++;
      var r = el('tr');
      r.appendChild(el('td', 'orta', String(sira)));
      r.appendChild(el('td', 'b-aciklama', k.aciklama || ''));
      r.appendChild(el('td', 'sag', miktarBicim(s.miktarBinde)));
      r.appendChild(el('td', null, k.birim || ''));
      r.appendChild(el('td', 'sag', H.tutarBicim(s.birimFiyatKurus)));
      r.appendChild(el('td', 'sag', '%' + s.kdvOrani));
      r.appendChild(el('td', 'sag', H.tutarBicim(s.tutar)));
      tbody.appendChild(r);
    });
    if (!sira) {
      var bos = el('tr'), td = el('td', 'orta', 'Henüz kalem eklenmedi.');
      td.colSpan = 7; bos.appendChild(td); tbody.appendChild(bos);
    }
    tablo.appendChild(tbody);
    belge.appendChild(tablo);
    belge.appendChild(el('p', 'b-kdv-notu', veri.kdvDahil ? 'Birim fiyatlar ve satır tutarları KDV dahildir.' : 'Birim fiyatlar ve satır tutarları KDV hariçtir.'));

    // Toplamlar
    var top = el('section', 'b-toplam');
    var dl = el('dl');
    function ekle(ad, deger, sinif) { dl.appendChild(el('dt', sinif, ad)); dl.appendChild(el('dd', sinif, deger)); }
    ekle('Ara toplam (KDV hariç)', H.tutarBicim(sonuc.araToplam));
    if (sonuc.iskonto) { ekle('İskonto', '− ' + H.tutarBicim(sonuc.iskonto)); ekle('İskontolu tutar', H.tutarBicim(sonuc.matrah)); }
    sonuc.kdvGruplari.forEach(function (g) { if (g.matrah || g.kdv) ekle('KDV %' + g.oran, H.tutarBicim(g.kdv)); });
    ekle('GENEL TOPLAM', H.tutarBicim(sonuc.genelToplam), 'b-genel');
    top.appendChild(dl);
    top.appendChild(el('p', 'b-yaziyla', Y.tutariYaziyaCevir(sonuc.genelToplam)));
    belge.appendChild(top);

    // Notlar
    if (veri.notlar && veri.notlar.trim()) {
      var n = el('section', 'b-notlar');
      n.appendChild(el('div', 'b-etiket', 'Notlar ve şartlar'));
      n.appendChild(el('div', 'b-not-metin', veri.notlar.trim()));
      belge.appendChild(n);
    }

    var alt = el('footer', 'b-alt');
    alt.appendChild(el('div', 'b-imza', 'Teklifi veren: ' + (f.ad || '')));
    alt.appendChild(el('p', 'b-fatura-degil', D.faturaDegilNotu));
    belge.appendChild(alt);
    return belge;
  }

  var Belge = { olustur: olustur, sonGecerlilik: sonGecerlilik };
  if (typeof module !== 'undefined' && module.exports) module.exports = Belge;
  else kok.Belge = Belge;
})(this);
