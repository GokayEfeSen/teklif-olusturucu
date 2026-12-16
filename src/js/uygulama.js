/*
 * uygulama.js — Formu hesaplara, belgeye ve tarayıcı kaydına bağlar.
 */
(function () {
  var D = window.Degerler, H = window.Hesap, Y = window.Yaziyla, B = window.Belge;
  var form = document.getElementById('teklif-formu');
  var kalemlerKutu = document.getElementById('kalemler');
  var sablon = document.getElementById('satir-sablon');
  var $ = function (id) { return document.getElementById(id); };

  // localStorage kapalıysa (ör. gizli sekme kısıtlaması) uygulama yine çalışsın
  var depo;
  try { window.localStorage.setItem('teklif-olusturucu:deneme', '1'); depo = Depolama.olustur(window.localStorage); }
  catch (e) { var bellek = {}; depo = Depolama.olustur({ getItem: function (k) { return bellek[k] || null; }, setItem: function (k, v) { bellek[k] = v; } }); }

  var HAZIR_SARTLAR = [
    'Ödeme: İşe başlarken %50, iş tesliminde %50.',
    'Ödeme: İş tesliminde nakit veya havale/EFT.',
    'Teslim süresi: Onaydan itibaren … iş günü.',
    'Malzeme fiyat değişikliklerinde teklif güncellenebilir.',
    'Yapılan işçilik … ay garantilidir.',
    'Teklifte yer almayan ek işler ayrıca fiyatlandırılır.'
  ];
  var FIRMA_ALANLARI = { ad: 'firmaAd', tel: 'firmaTel', eposta: 'firmaEposta', adres: 'firmaAdres', vd: 'firmaVd', vn: 'firmaVn' };
  var KALEM_ALANLARI = ['aciklama', 'miktar', 'birim', 'birimFiyat', 'kdvOrani'];
  var logo = '';

  function bugun() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function durum(metin, kutu) { var p = $(kutu || 'durum'); p.textContent = metin; }

  // ---------- Kalem satırları ----------
  function satirEkle(veri) {
    var parca = sablon.content.cloneNode(true);
    var satir = parca.querySelector('.satir');
    var sec = satir.querySelector('[data-alan="kdvOrani"]');
    D.kdvOranlari.forEach(function (k) {
      var o = document.createElement('option'); o.value = k.oran; o.textContent = k.ad; sec.appendChild(o);
    });
    sec.value = String(D.varsayilanKdv);
    if (veri) KALEM_ALANLARI.forEach(function (k) {
      if (veri[k] === undefined) return;
      var e = satir.querySelector('[data-alan="' + k + '"]');
      if (k === 'kdvOrani' && !sec.querySelector('option[value="' + veri[k] + '"]')) {
        var o = document.createElement('option'); o.value = veri[k]; o.textContent = '%' + veri[k]; sec.appendChild(o);
      }
      e.value = veri[k];
    });
    satir.querySelector('.sil').addEventListener('click', function () {
      satir.remove();
      if (!kalemlerKutu.children.length) satirEkle();
      guncelle();
    });
    kalemlerKutu.appendChild(parca);
    return satir;
  }

  function kalemleriOku() {
    return Array.prototype.map.call(kalemlerKutu.children, function (s) {
      var k = {};
      KALEM_ALANLARI.forEach(function (a) { k[a] = s.querySelector('[data-alan="' + a + '"]').value; });
      k.kdvOrani = Number(k.kdvOrani);
      return k;
    });
  }

  // ---------- Form ↔ veri ----------
  function firmaOku() {
    var f = {};
    Object.keys(FIRMA_ALANLARI).forEach(function (k) { f[k] = form[FIRMA_ALANLARI[k]].value; });
    if (logo) f.logo = logo;
    return f;
  }
  function firmaYaz(f) {
    f = f || {};
    Object.keys(FIRMA_ALANLARI).forEach(function (k) { form[FIRMA_ALANLARI[k]].value = f[k] || ''; });
    logoAyarla(f.logo || '');
  }

  function veriOku() {
    return {
      firma: firmaOku(),
      musteri: { ad: form.musteriAd.value, tel: form.musteriTel.value, adres: form.musteriAdres.value },
      teklifNo: form.teklifNo.value.trim(),
      tarih: form.tarih.value,
      gecerlilik: form.gecerlilik.value,
      kalemler: kalemleriOku(),
      kdvDahil: form.kdvDahil.value === 'evet',
      iskonto: { tur: form.iskontoTur.value, deger: form.iskontoDeger.value },
      notlar: form.notlar.value,
      sablon: document.querySelector('input[name="sablon"]:checked').value
    };
  }

  function teklifYaz(t) {
    var m = t.musteri || {};
    form.musteriAd.value = m.ad || ''; form.musteriTel.value = m.tel || ''; form.musteriAdres.value = m.adres || '';
    form.teklifNo.value = t.teklifNo || '';
    form.tarih.value = t.tarih || bugun();
    form.gecerlilik.value = t.gecerlilik || 15;
    form.kdvDahil.value = t.kdvDahil ? 'evet' : 'hayir';
    form.iskontoTur.value = (t.iskonto && t.iskonto.tur) || 'yuzde';
    form.iskontoDeger.value = (t.iskonto && t.iskonto.deger) || '';
    form.notlar.value = t.notlar || '';
    kalemlerKutu.innerHTML = '';
    (t.kalemler && t.kalemler.length ? t.kalemler : [null]).forEach(function (k) { satirEkle(k); });
    if (t.sablon) sablonSec(t.sablon);
  }

  function sablonSec(ad) {
    var r = document.querySelector('input[name="sablon"][value="' + ad + '"]');
    if (r) r.checked = true;
  }

  // ---------- Hesap + ekran ----------
  var sonSonuc = null;
  function guncelle() {
    var veri = veriOku();
    var sonuc = H.hesapla(veri);
    sonSonuc = sonuc;

    Array.prototype.forEach.call(kalemlerKutu.children, function (s, i) {
      var st = sonuc.satirlar[i];
      s.querySelector('[data-alan="tutar"]').textContent = H.tutarBicim(st.tutar);
      s.classList.toggle('hatali', !st.gecerli);
    });

    var dl = $('toplam-listesi');
    dl.innerHTML = '';
    function ekle(ad, deger, sinif) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = ad; dd.textContent = deger;
      if (sinif) { dt.className = sinif; dd.className = sinif; }
      dl.appendChild(dt); dl.appendChild(dd);
    }
    ekle('Ara toplam (KDV hariç)', H.tutarBicim(sonuc.araToplam));
    if (sonuc.iskonto) { ekle('İskonto', '− ' + H.tutarBicim(sonuc.iskonto)); ekle('İskontolu tutar', H.tutarBicim(sonuc.matrah)); }
    sonuc.kdvGruplari.forEach(function (g) {
      if (g.matrah || g.kdv) ekle('KDV %' + g.oran + ' (' + H.tutarBicim(g.matrah) + ' üzerinden)', H.tutarBicim(g.kdv));
    });
    ekle('Genel toplam', H.tutarBicim(sonuc.genelToplam), 'genel');
    $('yaziyla').textContent = Y.tutariYaziyaCevir(sonuc.genelToplam);

    var hl = $('hatalar');
    hl.innerHTML = '';
    sonuc.hatalar.forEach(function (h) { var li = document.createElement('li'); li.textContent = h; hl.appendChild(li); });

    var son = B.sonGecerlilik(veri.tarih, veri.gecerlilik);
    $('gecerlilik-metni').textContent = son ? 'Bu teklif ' + son + ' tarihine kadar geçerlidir.' : '';

    var yer = $('belge-yeri');
    yer.innerHTML = '';
    yer.appendChild(B.olustur(veri, sonuc));
    onizlemeOlcekle();
  }

  // Önizlemeyi kutuya sığdır (telefonda A4 küçültülerek gösterilir)
  function onizlemeOlcekle() {
    var kutu = $('onizleme-kutu'), yer = $('belge-yeri'), belge = $('belge');
    if (!belge) return;
    var olcek = Math.min(1, kutu.clientWidth / belge.offsetWidth);
    yer.style.transform = 'scale(' + olcek + ')';
    kutu.style.height = Math.ceil(belge.offsetHeight * olcek) + 'px';
  }
  window.addEventListener('resize', onizlemeOlcekle);

  // ---------- Firma bilgisini otomatik kaydet ----------
  var firmaZamanlayici;
  function firmaKaydetGecikmeli() {
    clearTimeout(firmaZamanlayici);
    firmaZamanlayici = setTimeout(function () {
      try { depo.firmaKaydet(firmaOku()); } catch (e) { durum(e.message); }
    }, 400);
  }

  // ---------- Logo ----------
  function logoAyarla(veri) {
    logo = veri || '';
    $('logo-onizleme').hidden = !logo;
    $('logo-resim').src = logo || '';
  }

  function logoKucult(dosya) {
    return new Promise(function (coz, reddet) {
      var url = URL.createObjectURL(dosya);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var AZAMI = 400;
        var o = Math.min(1, AZAMI / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * o));
        c.height = Math.max(1, Math.round(img.height * o));
        var ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        var sonuc = c.toDataURL('image/png');
        if (sonuc.length > 300000) { // çok büyükse JPEG'e çevir (beyaz zemin)
          ctx.globalCompositeOperation = 'destination-over';
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          sonuc = c.toDataURL('image/jpeg', 0.85);
        }
        coz(sonuc);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reddet(new Error('Resim açılamadı. PNG veya JPG dosyası seçin.')); };
      img.src = url;
    });
  }

  $('logo-sec').addEventListener('change', function (e) {
    var dosya = e.target.files[0];
    e.target.value = '';
    if (!dosya) return;
    if (!/^image\/(png|jpeg|webp)$/.test(dosya.type)) { durum('Sadece PNG, JPG veya WEBP resim yükleyebilirsiniz.', 'logo-mesaj'); return; }
    if (dosya.size > 5 * 1024 * 1024) { durum('Dosya çok büyük (en fazla 5 MB).', 'logo-mesaj'); return; }
    logoKucult(dosya).then(function (veri) {
      logoAyarla(veri);
      depo.firmaKaydet(firmaOku());
      durum('Logo eklendi ve bu cihaza kaydedildi.', 'logo-mesaj');
      guncelle();
    }).catch(function (h) { durum(h.message, 'logo-mesaj'); });
  });
  $('logo-kaldir').addEventListener('click', function () {
    logoAyarla('');
    try { depo.firmaKaydet(firmaOku()); } catch (e) {}
    durum('Logo kaldırıldı.', 'logo-mesaj');
    guncelle();
  });

  // ---------- Kayıt ve liste ----------
  function teklifiKaydet() {
    var veri = veriOku();
    if (!veri.teklifNo) { durum('Kaydetmek için teklif numarası yazın.'); form.teklifNo.focus(); return false; }
    var kayit = Object.assign({}, veri, { genelToplam: sonSonuc ? sonSonuc.genelToplam : 0 });
    delete kayit.firma; // firma ayrı saklanır
    try {
      depo.firmaKaydet(veri.firma);
      depo.teklifKaydet(kayit);
      listeyiCiz();
      durum(veri.teklifNo + ' numaralı teklif bu cihaza kaydedildi.');
      return true;
    } catch (e) { durum(e.message); return false; }
  }

  function listeyiCiz() {
    var ul = $('teklif-listesi');
    ul.innerHTML = '';
    var liste = depo.teklifler();
    if (!liste.length) {
      var bos = document.createElement('li'); bos.className = 'bos'; bos.textContent = 'Henüz kayıtlı teklif yok.'; ul.appendChild(bos); return;
    }
    liste.forEach(function (t) {
      var li = document.createElement('li');
      var bilgi = document.createElement('span');
      bilgi.textContent = t.teklifNo + ' · ' + ((t.musteri && t.musteri.ad) || 'Müşteri yok') + ' · ' + (t.tarih ? t.tarih.split('-').reverse().join('.') : '') + ' · ' + H.tutarBicim(t.genelToplam || 0);
      var ac = document.createElement('button');
      ac.type = 'button'; ac.className = 'dugme kucuk'; ac.textContent = 'Aç';
      ac.setAttribute('aria-label', t.teklifNo + ' numaralı teklifi aç');
      ac.addEventListener('click', function () {
        teklifYaz(depo.teklifBul(t.teklifNo) || t);
        guncelle();
        durum(t.teklifNo + ' açıldı.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      li.appendChild(bilgi); li.appendChild(ac);
      ul.appendChild(li);
    });
  }

  function yeniTeklif() {
    teklifYaz({ teklifNo: depo.sonrakiTeklifNo(new Date().getFullYear()), tarih: bugun(), gecerlilik: 15, sablon: veriOku().sablon });
    guncelle();
    durum('Yeni teklif açıldı. Firma bilgileriniz korunuyor.');
  }

  // ---------- Yazdır / paylaş ----------
  $('yazdir').addEventListener('click', function () {
    guncelle();
    teklifiKaydet();
    window.print();
  });

  function ozetMetni() {
    var v = veriOku();
    var son = B.sonGecerlilik(v.tarih, v.gecerlilik);
    return [
      'Fiyat Teklifi' + (v.teklifNo ? ' No: ' + v.teklifNo : ''),
      v.firma.ad ? 'Gönderen: ' + v.firma.ad : '',
      v.musteri.ad ? 'Sayın ' + v.musteri.ad : '',
      'Genel toplam (KDV dahil): ' + H.tutarBicim(sonSonuc ? sonSonuc.genelToplam : 0),
      son ? 'Geçerlilik: ' + son + ' tarihine kadar' : '',
      'Teklifin ayrıntıları ekteki PDF dosyasındadır.'
    ].filter(Boolean).join('\n');
  }

  $('paylas').addEventListener('click', function () {
    var metin = ozetMetni();
    if (navigator.share) {
      navigator.share({ title: 'Fiyat Teklifi', text: metin }).catch(function () {});
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
      durum('WhatsApp açılıyor. PDF dosyasını göndermek için aşağıdaki "PDF\'i WhatsApp\'tan nasıl gönderirim?" adımlarına bakın.');
    }
  });

  $('kaydet').addEventListener('click', teklifiKaydet);
  $('yeni').addEventListener('click', yeniTeklif);

  // ---------- Yedek ----------
  $('yedek-indir').addEventListener('click', function () {
    var json = JSON.stringify(depo.yedekOlustur(), null, 2);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = 'teklif-yedek-' + bugun() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    durum('Yedek dosyası indirildi. Güvenli bir yerde saklayın.', 'yedek-mesaj');
  });

  $('yedek-yukle').addEventListener('change', function (e) {
    var dosya = e.target.files[0];
    e.target.value = '';
    if (!dosya) return;
    if (dosya.size > 10 * 1024 * 1024) { durum('Dosya çok büyük.', 'yedek-mesaj'); return; }
    if (!window.confirm('Yedek yüklenirse bu cihazdaki firma bilgileri ve kayıtlı teklifler yedektekilerle değiştirilir. Devam edilsin mi?')) return;
    dosya.text().then(function (metin) {
      var s = depo.yedekYukle(metin);
      firmaYaz(depo.firmaOku());
      var t = depo.tercihOku(); if (t.sablon) sablonSec(t.sablon);
      listeyiCiz();
      yeniTeklif();
      durum('Yedek yüklendi: ' + s.teklifSayisi + ' teklif.', 'yedek-mesaj');
    }).catch(function (h) { durum(h.message, 'yedek-mesaj'); });
  });

  // ---------- Başlangıç ----------
  $('kdv-uyari').textContent = D.uyariMetni;
  $('fatura-degil').textContent = D.faturaDegilNotu;

  var sartSec = $('hazir-sart');
  HAZIR_SARTLAR.forEach(function (s) { var o = document.createElement('option'); o.value = s; o.textContent = s; sartSec.appendChild(o); });
  sartSec.addEventListener('change', function () {
    if (!sartSec.value) return;
    var n = form.notlar;
    n.value = (n.value.trim() ? n.value.replace(/\s+$/, '') + '\n' : '') + sartSec.value;
    sartSec.value = '';
    guncelle();
  });

  $('satir-ekle').addEventListener('click', function () {
    var s = satirEkle();
    s.querySelector('[data-alan="aciklama"]').focus();
    guncelle();
  });

  form.addEventListener('input', function (e) {
    if (e.target.name && e.target.name.indexOf('firma') === 0) firmaKaydetGecikmeli();
    guncelle();
  });
  form.addEventListener('change', guncelle);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('sablon-secim').addEventListener('change', function () {
    try { depo.tercihKaydet({ sablon: veriOku().sablon }); } catch (e) {}
    guncelle();
  });

  firmaYaz(depo.firmaOku());
  var tercih = depo.tercihOku();
  // Meslek sayfasından gelindiyse (?meslek=tadilat) hazır kalemleri aç; fiyatlar boş gelir
  var meslek = new URLSearchParams(location.search).get('meslek');
  var hazir = meslek && window.HazirKalemler && Object.prototype.hasOwnProperty.call(HazirKalemler, meslek) ? HazirKalemler[meslek] : null;
  teklifYaz({
    teklifNo: depo.sonrakiTeklifNo(new Date().getFullYear()), tarih: bugun(), gecerlilik: 15, sablon: tercih.sablon || 'klasik',
    kalemler: hazir ? hazir.kalemler.map(function (k) { return { aciklama: k.aciklama, birim: k.birim, miktar: '1', birimFiyat: '', kdvOrani: D.varsayilanKdv }; }) : null
  });
  listeyiCiz();
  guncelle();
  if (hazir) durum(hazir.ad + ' için örnek kalemler yüklendi. Miktar, fiyat ve KDV oranını kendiniz girin; gereksiz satırları silin.', 'kalem-mesaj');
})();
