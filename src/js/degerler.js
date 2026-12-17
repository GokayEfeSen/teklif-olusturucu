/*
 * degerler.js — Değişebilen resmî değerler (KDV oranları) TEK YERDE durur.
 *
 * ⚠️ Bu oranlar yayından önce GİB (gib.gov.tr) ve Resmî Gazete'den kontrol edilmelidir.
 * Site hangi ürüne hangi oranın uygulanacağına KARAR VERMEZ; kullanıcı her kalemde
 * oranı kendisi seçer veya elle girer.
 */
(function (kok) {
  var Degerler = {
    // Son kontrol tarihi (sayfalarda "Son güncelleme: AA.YYYY" olarak gösterilir)
    sonGuncelleme: '12.2026',

    kdvOranlari: [
      // Genel oran. 10.07.2023'ten itibaren %20 (önceki %18).
      // Kaynak: Cumhurbaşkanı Kararı (Karar Sayısı: 7346), Resmî Gazete 07.07.2023, Sayı 32241.
      { oran: 20, ad: '%20', gecerlilik: '10.07.2023', kaynak: 'Resmî Gazete 07.07.2023 / CK 7346' }, // DOĞRULANMALI

      // İndirimli oran. 10.07.2023'ten itibaren %10 (önceki %8).
      // Kaynak: aynı karar.
      { oran: 10, ad: '%10', gecerlilik: '10.07.2023', kaynak: 'Resmî Gazete 07.07.2023 / CK 7346' }, // DOĞRULANMALI

      // İndirimli oran %1 (I sayılı liste). 2023'te değişmedi.
      { oran: 1, ad: '%1', gecerlilik: '10.07.2023', kaynak: '3065 sayılı KDV Kanunu, I sayılı liste / GİB' }, // DOĞRULANMALI

      // %0: istisna veya KDV'siz kalemler için (ör. KDV mükellefi olmayan kişi).
      { oran: 0, ad: '%0', gecerlilik: '-', kaynak: 'Kullanıcının durumuna bağlıdır' }
    ],

    // Yeni satırda varsayılan oran
    varsayilanKdv: 20,

    uyariMetni: 'KDV oranları bilgilendirme amaçlıdır. Doğru oran için mali müşavirinize danışın.',
    faturaDegilNotu: 'Bu belge fiyat teklifidir, fatura yerine geçmez.',

    // Notlar alanına tek dokunuşla eklenebilen örnek şartlar (web ve telefon uygulaması ortak)
    hazirSartlar: [
      'Ödeme: İşe başlarken %50, iş tesliminde %50.',
      'Ödeme: İş tesliminde nakit veya havale/EFT.',
      'Teslim süresi: Onaydan itibaren … iş günü.',
      'Malzeme fiyat değişikliklerinde teklif güncellenebilir.',
      'Yapılan işçilik … ay garantilidir.',
      'Teklifte yer almayan ek işler ayrıca fiyatlandırılır.'
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Degerler;
  else kok.Degerler = Degerler;
})(this);
