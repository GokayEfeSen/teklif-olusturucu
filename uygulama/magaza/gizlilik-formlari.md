# Mağaza formlarına verilecek cevaplar

Uygulama hesap açtırmaz, sunucusu yoktur, reklam ve analitik içermez. Aşağıdaki cevaplar buna göredir.
Uygulamaya ileride analitik, reklam veya sunucu eklenirse bu formlar YENİDEN doldurulmalıdır.

## App Store Connect → Uygulama Gizliliği (App Privacy)

- "Bu uygulamadan veri topluyor musunuz?" → **Hayır (Data Not Collected)**
  - Gerekçe: teklifler, firma bilgileri, logo ve müşteri listesi sadece telefonda saklanır; geliştiriciye iletilmez.
  - Satın alma Apple üzerinden yapılır; Apple'ın topladığı veri bu formda beyan edilmez.
- Gizlilik politikası adresi: https://gokayefesen.github.io/teklif-olusturucu/gizlilik-politikasi/

## App Store Connect → diğer sorular

- İhracat uyumu (şifreleme): uygulama özel şifreleme kullanmaz (`ITSAppUsesNonExemptEncryption = false`, app.json'da ayarlı).
- İçerik hakları: üçüncü taraf içerik yok.
- Yaş derecelendirme anketi: tüm sorular "Yok/Hayır" → 4+.
- Reklam kimliği (IDFA): kullanılmıyor.
- İnceleme notu (App Review'a): "Hesap gerekmez. Premium abonelik ekranı: Teklifler → Premium. Uygulama resmî fatura kesmez, yalnızca fiyat teklifi PDF'i üretir."

## Google Play Console → Veri güvenliği (Data safety)

- Uygulama gerekli kullanıcı verisi türlerini topluyor veya paylaşıyor mu? → **Hayır**
- Veriler aktarım sırasında şifreleniyor mu / silme talebi → veri toplanmadığı için sorulmaz.
- Gizlilik politikası adresi: yukarıdaki ile aynı.

## Google Play Console → diğer formlar

- Reklam içeriyor mu? → Hayır
- İçerik derecelendirme anketi: kategori "Yardımcı program / üretkenlik"; şiddet, cinsellik, kumar vb. hepsi Hayır.
- Hedef kitle: 18 yaş ve üzeri (iş uygulaması; çocuklara yönelik değil).
- Haber uygulaması / sağlık / finans özellikleri: Hayır. (Uygulama kredi, ödeme veya yatırım hizmeti vermez.)
- Uygulama erişimi: tüm özellikler girişsiz kullanılabilir (Premium hariç; mağaza test hesabıyla denenir).
- İzinler: fotoğraf seçici (logo için) dışında izin istenmez.
