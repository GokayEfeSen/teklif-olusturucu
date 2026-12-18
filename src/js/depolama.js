/*
 * depolama.js — Verileri SADECE kullanıcının tarayıcısında (localStorage) saklar.
 * Sunucuya hiçbir şey gönderilmez.
 *
 * Kullanım (tarayıcıda): var depo = Depolama.olustur(window.localStorage);
 * Testlerde sahte bir "depo" nesnesi verilir.
 */
(function (kok) {
  var ON_EK = 'teklif-olusturucu:';
  var ANAHTAR = { firma: ON_EK + 'firma', teklifler: ON_EK + 'teklifler', tercihler: ON_EK + 'tercihler', sayac: ON_EK + 'sayac' };
  var AZAMI_TEKLIF = 10;
  var YEDEK_SURUM = 1;

  // secenek.azamiTeklif: saklanacak en fazla teklif sayısı (web: 10; telefon uygulaması daha fazlasını verebilir)
  function olustur(depo, secenek) {
    var azami = (secenek && secenek.azamiTeklif) || AZAMI_TEKLIF;
    function oku(anahtar, varsayilan) {
      try {
        var ham = depo.getItem(anahtar);
        return ham ? JSON.parse(ham) : varsayilan;
      } catch (e) {
        return varsayilan; // bozuk veri uygulamayı çökertmesin
      }
    }
    function yaz(anahtar, deger) {
      try {
        depo.setItem(anahtar, JSON.stringify(deger));
      } catch (e) {
        throw new Error('Tarayıcı hafızası dolu veya kapalı. Logoyu küçültmeyi ya da eski teklifleri yedekleyip silmeyi deneyin.');
      }
    }

    function firmaOku() { return oku(ANAHTAR.firma, {}); }
    function firmaKaydet(firma) { yaz(ANAHTAR.firma, firma || {}); }

    function tercihOku() { return oku(ANAHTAR.tercihler, {}); }
    function tercihKaydet(t) { yaz(ANAHTAR.tercihler, Object.assign(tercihOku(), t)); }

    function teklifler() { return oku(ANAHTAR.teklifler, []); }

    // Sıradaki teklif numarası: YIL-001, YIL-002 … (yıl başında sıfırlanır)
    function sonrakiTeklifNo(yil) {
      var s = oku(ANAHTAR.sayac, {});
      var n = (s.yil === yil ? s.son : 0) + 1;
      return yil + '-' + String(n).padStart(3, '0');
    }

    // Teklifi kaydeder. Aynı numaralı teklif varsa günceller. En yeni en üstte, en fazla 10 tane.
    function teklifKaydet(teklif, simdi) {
      if (!teklif || !teklif.teklifNo) throw new Error('Teklif numarası boş olamaz.');
      var kayit = Object.assign({}, teklif, { kayitZamani: simdi || new Date().toISOString() });
      var liste = teklifler().filter(function (t) { return t.teklifNo !== kayit.teklifNo; });
      liste.unshift(kayit);
      yaz(ANAHTAR.teklifler, liste.slice(0, azami));

      // Otomatik numara kullanıldıysa sayacı ilerlet
      var m = /^(\d{4})-(\d+)$/.exec(kayit.teklifNo);
      if (m) {
        var yil = Number(m[1]), no = Number(m[2]);
        var s = oku(ANAHTAR.sayac, {});
        if (s.yil !== yil || no > s.son) yaz(ANAHTAR.sayac, { yil: yil, son: s.yil === yil ? Math.max(no, s.son) : no });
      }
      return teklifler();
    }

    function teklifBul(no) {
      return teklifler().filter(function (t) { return t.teklifNo === no; })[0] || null;
    }

    function teklifSil(no) {
      yaz(ANAHTAR.teklifler, teklifler().filter(function (t) { return t.teklifNo !== no; }));
    }

    function yedekOlustur(simdi) {
      return {
        uygulama: 'teklif-olusturucu',
        surum: YEDEK_SURUM,
        tarih: simdi || new Date().toISOString(),
        firma: firmaOku(),
        teklifler: teklifler(),
        tercihler: tercihOku(),
        sayac: oku(ANAHTAR.sayac, {})
      };
    }

    // Yedeği doğrular ve yükler. Hatalıysa hiçbir şeyi değiştirmeden Türkçe hata fırlatır.
    function yedekYukle(veri) {
      if (typeof veri === 'string') {
        try { veri = JSON.parse(veri); } catch (e) { throw new Error('Yedek dosyası okunamadı (JSON değil).'); }
      }
      if (!veri || veri.uygulama !== 'teklif-olusturucu') throw new Error('Bu dosya bu siteye ait bir yedek değil.');
      if (veri.surum !== YEDEK_SURUM) throw new Error('Yedek sürümü desteklenmiyor.');
      if (veri.firma && typeof veri.firma !== 'object') throw new Error('Yedekteki firma bilgisi bozuk.');
      if (veri.teklifler && !Array.isArray(veri.teklifler)) throw new Error('Yedekteki teklif listesi bozuk.');
      var liste = (veri.teklifler || []).filter(function (t) { return t && typeof t.teklifNo === 'string'; }).slice(0, azami);
      var firma = veri.firma || {};
      if (firma.logo && !/^data:image\/(png|jpeg|webp);base64,/.test(firma.logo)) delete firma.logo;
      yaz(ANAHTAR.firma, firma);
      yaz(ANAHTAR.teklifler, liste);
      yaz(ANAHTAR.tercihler, veri.tercihler && typeof veri.tercihler === 'object' ? veri.tercihler : {});
      if (veri.sayac && typeof veri.sayac.yil === 'number') yaz(ANAHTAR.sayac, veri.sayac);
      return { teklifSayisi: liste.length };
    }

    return {
      firmaOku: firmaOku, firmaKaydet: firmaKaydet,
      tercihOku: tercihOku, tercihKaydet: tercihKaydet,
      teklifler: teklifler, teklifKaydet: teklifKaydet, teklifBul: teklifBul, teklifSil: teklifSil,
      sonrakiTeklifNo: sonrakiTeklifNo,
      yedekOlustur: yedekOlustur, yedekYukle: yedekYukle
    };
  }

  var Depolama = { olustur: olustur, AZAMI_TEKLIF: AZAMI_TEKLIF };
  if (typeof module !== 'undefined' && module.exports) module.exports = Depolama;
  else kok.Depolama = Depolama;
})(this);
