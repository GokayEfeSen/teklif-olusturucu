/*
 * hazir-kalemler.js — Meslek sayfalarından gelince formda açılan örnek kalemler.
 * FİYATLAR BİLEREK BOŞ: piyasa fiyatı gibi görünmesin, kullanıcı kendi fiyatını girer.
 * KDV oranı varsayılan olarak gelir; doğru oranı kullanıcı seçer.
 */
(function (kok) {
  var HazirKalemler = {
    tadilat: { ad: 'Tadilat', kalemler: [
      { aciklama: 'Eski seramik ve fayans sökümü', birim: 'm²' },
      { aciklama: 'Duvar sıvası ve tesviyesi', birim: 'm²' },
      { aciklama: 'Seramik / fayans döşeme işçiliği', birim: 'm²' },
      { aciklama: 'Alçıpan asma tavan', birim: 'm²' },
      { aciklama: 'Moloz toplama ve taşıma', birim: 'sefer' },
      { aciklama: 'Malzeme (ayrıntısı notlarda)', birim: 'takım' }
    ] },
    'boya-badana': { ad: 'Boya badana', kalemler: [
      { aciklama: 'Eşya koruma ve zemin örtme', birim: 'hizmet' },
      { aciklama: 'Duvar çatlak ve delik tamiri', birim: 'hizmet' },
      { aciklama: 'Astar uygulaması', birim: 'm²' },
      { aciklama: 'Duvar boyası (2 kat)', birim: 'm²' },
      { aciklama: 'Tavan boyası', birim: 'm²' },
      { aciklama: 'Boya ve sarf malzemesi', birim: 'kutu' }
    ] },
    elektrik: { ad: 'Elektrik tesisatı', kalemler: [
      { aciklama: 'Mevcut tesisat kontrolü ve keşif', birim: 'hizmet' },
      { aciklama: 'Kablo çekimi', birim: 'm' },
      { aciklama: 'Priz / anahtar montajı', birim: 'adet' },
      { aciklama: 'Sigorta kutusu (pano) yenileme', birim: 'adet' },
      { aciklama: 'Aydınlatma armatürü montajı', birim: 'adet' },
      { aciklama: 'Kaçak akım rölesi montajı', birim: 'adet' }
    ] },
    fotograf: { ad: 'Fotoğraf çekimi', kalemler: [
      { aciklama: 'Çekim (süre)', birim: 'saat' },
      { aciklama: 'Ulaşım ve kurulum', birim: 'hizmet' },
      { aciklama: 'Fotoğraf seçimi ve düzenleme (rötuş)', birim: 'adet' },
      { aciklama: 'Online galeri teslimi', birim: 'hizmet' },
      { aciklama: 'Baskı / albüm', birim: 'adet' }
    ] },
    'web-sitesi': { ad: 'Web sitesi', kalemler: [
      { aciklama: 'Tasarım (ana sayfa + iç sayfalar)', birim: 'sayfa' },
      { aciklama: 'Kodlama ve mobil uyum', birim: 'hizmet' },
      { aciklama: 'İçerik girişi', birim: 'sayfa' },
      { aciklama: 'Alan adı ve barındırma (1 yıl)', birim: 'yıl' },
      { aciklama: 'Temel SEO ayarları', birim: 'hizmet' },
      { aciklama: 'Bakım ve destek', birim: 'ay' }
    ] },
    temizlik: { ad: 'Temizlik hizmeti', kalemler: [
      { aciklama: 'Genel ev / ofis temizliği', birim: 'm²' },
      { aciklama: 'İnşaat sonrası temizlik', birim: 'm²' },
      { aciklama: 'Cam silme', birim: 'm²' },
      { aciklama: 'Koltuk yıkama', birim: 'adet' },
      { aciklama: 'Halı yıkama', birim: 'm²' },
      { aciklama: 'Temizlik malzemesi', birim: 'hizmet' }
    ] }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HazirKalemler;
  else kok.HazirKalemler = HazirKalemler;
})(this);
