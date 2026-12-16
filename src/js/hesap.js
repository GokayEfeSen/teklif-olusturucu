/*
 * hesap.js — Teklif hesapları (saf fonksiyonlar, ekrana dokunmaz).
 *
 * Kurallar:
 *  - Tüm paralar KURUŞ cinsinden TAM SAYI tutulur (12,50 ₺ = 1250).
 *  - Miktarlar BİNDE cinsinden tam sayı tutulur (2,5 m² = 2500).
 *  - YUVARLAMA KURALI TEK YERDE: bolVeYuvarla() — "yarım ve üstü yukarı" (0,5 kuruş → 1 kuruş).
 *  - İskonto, KDV HARİÇ ara toplama uygulanır ve KDV oran gruplarına oranlı dağıtılır.
 */
(function (kok) {
  var AZAMI_KURUS = 1e13; // 100 milyar ₺ — bunun üstü "çok büyük sayı" hatası

  // --- Tek yuvarlama kuralı -------------------------------------------------
  // pay / payda bölümünü en yakın tam sayıya yuvarlar; tam yarım sıfırdan uzağa gider.
  // BigInt kullanılır, böylece ondalık sayı hatası olmaz.
  function bolVeYuvarla(pay, payda) {
    var p = BigInt(pay), d = BigInt(payda);
    if (d === 0n) throw new RangeError('Sıfıra bölme');
    if (d < 0n) { p = -p; d = -d; }
    var negatif = p < 0n;
    var a = negatif ? -p : p;
    var q = (2n * a + d) / (2n * d);
    return Number(negatif ? -q : q);
  }

  // --- Metin → tam sayı -----------------------------------------------------
  // "1.234,56" / "1234,56" / "1234.56" / "2,5" gibi girişleri okur.
  // basamak: virgülden sonra kaç hane tutulacak (para için 2, miktar için 3).
  // Boş giriş → null, geçersiz → NaN.
  function ondalikOku(girdi, basamak) {
    if (girdi === null || girdi === undefined) return null;
    if (typeof girdi === 'number') {
      if (!isFinite(girdi)) return NaN;
      girdi = String(girdi);
    }
    var s = String(girdi).replace(/\s|₺|TL/gi, '');
    if (s === '') return null;
    var negatif = false;
    if (s[0] === '-') { negatif = true; s = s.slice(1); }
    if (s.indexOf(',') >= 0) {
      s = s.replace(/\./g, '').replace(',', '.');      // Türkçe: nokta binlik, virgül ondalık
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');                          // "1.234" → binlik ayraç
    }
    if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
    var parcalar = s.split('.');
    var tam = parcalar[0];
    var kesir = parcalar[1] || '';
    var fazla = kesir.slice(basamak);
    kesir = (kesir + '0'.repeat(basamak)).slice(0, basamak);
    var deger = BigInt(tam + kesir);
    if (fazla.length && Number(fazla[0]) >= 5) deger += 1n; // aynı kural: yarım yukarı
    var n = Number(deger);
    return negatif ? -n : n;
  }

  function kurusOku(girdi) { return ondalikOku(girdi, 2); }
  function miktarOku(girdi) { return ondalikOku(girdi, 3); }

  // --- Biçimlendirme --------------------------------------------------------
  var bicimci = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function tutarBicim(kurus) {
    return bicimci.format(kurus / 100) + ' ₺';
  }

  // --- Satır hesabı ---------------------------------------------------------
  // miktarBinde × birimFiyatKurus → satır tutarı (kuruş)
  function satirTutari(miktarBinde, birimFiyatKurus) {
    return bolVeYuvarla(BigInt(miktarBinde) * BigInt(birimFiyatKurus), 1000);
  }

  // Oranlı dağıtım (en büyük kalan yöntemi): toplam, ağırlıklara bölünür; parçaların toplamı = toplam.
  function oranliDagit(toplam, agirliklar) {
    var agirlikToplam = agirliklar.reduce(function (a, b) { return a + b; }, 0);
    if (agirlikToplam === 0) return agirliklar.map(function () { return 0; });
    var payler = agirliklar.map(function (w) {
      var tamPay = BigInt(toplam) * BigInt(w);
      return { tam: Number(tamPay / BigInt(agirlikToplam)), kalan: Number(tamPay % BigInt(agirlikToplam)) };
    });
    var dagitilan = payler.reduce(function (a, p) { return a + p.tam; }, 0);
    var sira = payler.map(function (p, i) { return i; }).sort(function (a, b) { return payler[b].kalan - payler[a].kalan; });
    for (var k = 0; k < toplam - dagitilan; k++) payler[sira[k % sira.length]].tam += 1;
    return payler.map(function (p) { return p.tam; });
  }

  /*
   * hesapla(girdi)
   * girdi = {
   *   kalemler: [{ miktar: '2,5', birimFiyat: '1.000,00', kdvOrani: 20 }, ...],  (metin veya sayı)
   *   kdvDahil: false,                 // birim fiyatlar KDV dahil mi?
   *   iskonto: { tur: 'yuzde' | 'tutar', deger: '10' }   // tutar: KDV hariç TL
   * }
   * Dönüş: { satirlar, araToplam, iskonto, matrah, kdvGruplari, toplamKdv, genelToplam, hatalar }
   * (hepsi kuruş). Hatalı satırlar 0 sayılır ve "hatalar" listesine yazılır.
   */
  function hesapla(girdi) {
    girdi = girdi || {};
    var kalemler = girdi.kalemler || [];
    var kdvDahil = !!girdi.kdvDahil;
    var hatalar = [];

    var satirlar = kalemler.map(function (k, i) {
      var no = i + 1;
      var miktar = miktarOku(k.miktar);
      var fiyat = kurusOku(k.birimFiyat);
      var oran = Number(k.kdvOrani);
      var gecerli = true;
      if (miktar === null) miktar = 0;
      if (fiyat === null) fiyat = 0;
      if (isNaN(miktar)) { hatalar.push(no + '. satır: miktar sayı değil.'); gecerli = false; }
      else if (miktar < 0) { hatalar.push(no + '. satır: miktar negatif olamaz.'); gecerli = false; }
      if (isNaN(fiyat)) { hatalar.push(no + '. satır: birim fiyat sayı değil.'); gecerli = false; }
      else if (fiyat < 0) { hatalar.push(no + '. satır: birim fiyat negatif olamaz.'); gecerli = false; }
      if (!isFinite(oran) || oran < 0 || oran > 100) { hatalar.push(no + '. satır: KDV oranı 0–100 arasında olmalı.'); gecerli = false; oran = 0; }
      var tutar = gecerli ? satirTutari(miktar, fiyat) : 0;
      if (tutar > AZAMI_KURUS) { hatalar.push(no + '. satır: tutar çok büyük.'); tutar = 0; gecerli = false; }
      return { miktarBinde: gecerli ? miktar : 0, birimFiyatKurus: gecerli ? fiyat : 0, kdvOrani: oran, tutar: tutar, gecerli: gecerli };
    });

    // KDV oranına göre grupla. tutar = kullanıcının girdiği türde (dahil/hariç) satır toplamı.
    var gruplar = {};
    satirlar.forEach(function (s) {
      if (!gruplar[s.kdvOrani]) gruplar[s.kdvOrani] = { oran: s.kdvOrani, girilen: 0 };
      gruplar[s.kdvOrani].girilen += s.tutar;
    });
    var oranlar = Object.keys(gruplar).map(Number).sort(function (a, b) { return b - a; });
    var liste = oranlar.map(function (o) {
      var g = gruplar[o];
      var net = kdvDahil ? bolVeYuvarla(BigInt(g.girilen) * 100n, 100 + o) : g.girilen;
      return { oran: o, net: net, girilen: g.girilen };
    });

    var araToplam = liste.reduce(function (a, g) { return a + g.net; }, 0);

    // İskonto (KDV hariç ara toplam üzerinden)
    var iskontoTutar = 0;
    var isk = girdi.iskonto;
    if (isk && isk.deger !== undefined && isk.deger !== '') {
      if (isk.tur === 'yuzde') {
        var yuzdeBinde = miktarOku(isk.deger); // %12,5 → 12500
        if (isNaN(yuzdeBinde) || yuzdeBinde < 0 || yuzdeBinde > 100000) hatalar.push('İskonto yüzdesi 0–100 arasında olmalı.');
        else if (yuzdeBinde) iskontoTutar = bolVeYuvarla(BigInt(araToplam) * BigInt(yuzdeBinde), 100000);
      } else {
        var t = kurusOku(isk.deger);
        if (isNaN(t) || t < 0) hatalar.push('İskonto tutarı geçerli değil.');
        else if (t) {
          if (t > araToplam) { hatalar.push('İskonto ara toplamdan büyük olamaz; ara toplam kadar uygulandı.'); t = araToplam; }
          iskontoTutar = t;
        }
      }
    }

    var paylar = oranliDagit(iskontoTutar, liste.map(function (g) { return g.net; }));
    var kdvGruplari = liste.map(function (g, i) {
      var matrah = g.net - paylar[i];
      var kdv;
      if (kdvDahil && iskontoTutar === 0) kdv = g.girilen - g.net; // girilen toplam aynen korunur
      else kdv = bolVeYuvarla(BigInt(matrah) * BigInt(g.oran), 100);
      return { oran: g.oran, matrah: matrah, kdv: kdv };
    });

    var matrahToplam = kdvGruplari.reduce(function (a, g) { return a + g.matrah; }, 0);
    var toplamKdv = kdvGruplari.reduce(function (a, g) { return a + g.kdv; }, 0);
    var genelToplam = matrahToplam + toplamKdv;
    if (genelToplam > AZAMI_KURUS) hatalar.push('Genel toplam çok büyük.');

    return {
      satirlar: satirlar,
      araToplam: araToplam,
      iskonto: iskontoTutar,
      matrah: matrahToplam,
      kdvGruplari: kdvGruplari,
      toplamKdv: toplamKdv,
      genelToplam: genelToplam,
      hatalar: hatalar
    };
  }

  var Hesap = {
    AZAMI_KURUS: AZAMI_KURUS,
    bolVeYuvarla: bolVeYuvarla,
    kurusOku: kurusOku,
    miktarOku: miktarOku,
    tutarBicim: tutarBicim,
    satirTutari: satirTutari,
    oranliDagit: oranliDagit,
    hesapla: hesapla
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Hesap;
  else kok.Hesap = Hesap;
})(this);
