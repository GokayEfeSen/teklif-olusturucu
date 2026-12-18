# Mağaza sayfası metinleri (taslak)

> Uygulama adı: Teklif Defteri (karar 18.12.2026). Karakter sınırları mağazaların kuralıdır.
> Metinlerde "fatura keser", "e-fatura" gibi bir vaat YOK; uygulama sadece fiyat teklifi hazırlar.

## App Store (iOS)

- **Ad (en fazla 30):** `Teklif Defteri: Fiyat Teklifi`
- **Alt başlık (en fazla 30):** `Dakikada PDF teklif hazırla`
- **Tanıtım metni (en fazla 170):**
  `Müşterine kâğıt yerine düzgün bir PDF teklif gönder. Kalemleri yaz, KDV ve toplam kendiliğinden hesaplansın, WhatsApp'tan paylaş.`
- **Anahtar kelimeler (en fazla 100, virgülle):**
  `teklif,fiyat teklifi,proforma,keşif,usta,tadilat,kdv,pdf,esnaf,teklif formu,boya,elektrik`
- **Kategori:** İş (Business) · ikinci: Verimlilik (Productivity)
- **Yaş sınırı:** 4+

## Google Play (Android)

- **Ad (en fazla 30):** `Teklif Defteri: Fiyat Teklifi`
- **Kısa açıklama (en fazla 80):** `Dakikalar içinde KDV'li PDF fiyat teklifi hazırla, WhatsApp'tan gönder.`
- **Kategori:** İş

## Uzun açıklama (ikisi için ortak)

Usta, tadilatçı, boyacı, elektrikçi, fotoğrafçı, serbest çalışan… Müşterine teklifini kâğıda yazıp fotoğrafını atmak yerine birkaç dakikada düzgün bir PDF fiyat teklifi hazırla.

NASIL ÇALIŞIR?
• Firma bilgilerini bir kez gir; her teklifte kendiliğinden yazılır.
• Kalemleri ekle: açıklama, miktar, birim, birim fiyat ve KDV oranı.
• Ara toplam, iskonto, KDV ve genel toplam kendiliğinden hesaplanır; tutar yazıyla da yazılır.
• "PDF olarak gönder" de; WhatsApp, e-posta veya istediğin uygulamayla paylaş.

ÖZELLİKLER
• KDV dahil veya hariç fiyat girme
• Yüzde veya tutar olarak iskonto
• Tadilat, boya badana, elektrik, fotoğraf, web sitesi ve temizlik için hazır kalemler
• Hazır ödeme, teslim ve garanti şartları
• A4 PDF çıktısı, Türkçe karakter sorunu yok
• Hesap açmak gerekmez, reklam yok
• Verilerin sadece telefonunda saklanır

PREMIUM (yıllık abonelik)
• Logon teklifin üstünde
• 3 görünüm şablonu
• Sınırsız kayıtlı teklif (ücretsiz sürümde 3)
• Müşteri listesi
• PDF altındaki "Teklif Defteri ile hazırlandı" notu kalkar

Temel teklif hazırlama ve PDF gönderme her zaman ücretsizdir.

ÖNEMLİ
Bu uygulama fiyat teklifi hazırlar; resmî fatura, e-fatura veya e-arşiv fatura kesmez. KDV oranını her kalemde sen seçersin; doğru oran için mali müşavirine danış.

Abonelik: Premium 1 yıllıktır ve dönem bitmeden en az 24 saat önce iptal edilmezse kendiliğinden yenilenir. Mağaza hesabının ayarlarından istediğin zaman iptal edebilirsin.
Gizlilik politikası: https://gokayefesen.github.io/teklif-olusturucu/gizlilik-politikasi/
Kullanım şartları (Apple standart EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

## Ekran görüntüleri (hazırlanacak)

1. Teklif formu — "Kalemleri yaz, toplam hazır"
2. Hazır PDF — "Düzgün, KDV'li teklif"
3. Teklif hazır ekranı — "WhatsApp'tan gönder"
4. Teklif listesi — "Tekliflerin cebinde"
5. Premium: logo ve şablonlar

## Abonelik ürünü (iki mağazada da aynı kimlik)

- **Ürün kimliği:** `premium_yillik` (kodda `uygulama/src/premium.tsx` içinde; değiştirme)
- **Tür:** otomatik yenilenen abonelik, süre 1 yıl
- **Görünen ad:** `Teklif Defteri Premium (Yıllık)`
- **Açıklama:** `Logo, şablonlar, sınırsız teklif ve müşteri listesi`
- **Fiyat:** proje sahibi mağaza panelinden girer (uygulama fiyatı mağazadan okur, kodda fiyat yazmaz)
