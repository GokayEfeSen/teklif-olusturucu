# Ürün Planı: Teklif uygulaması (iOS + Android)

> Durum: **Taslak, onay bekliyor** (2026-12-17).
> Gelir modeli: CLAUDE.md Bölüm 1A (mağaza içi satın alma + GVK mük. 20/B, şirket yok).
> Teknoloji: Expo (React Native) + TypeScript. Diğer uygulamalarla aynı yaklaşım.
> Uygulama adı henüz belli değil; geçici adı "Teklif".

## 1. Amaç
Esnafın telefonundan birkaç dakikada logolu, KDV'si hesaplanmış teklif hazırlayıp **PDF'i doğrudan WhatsApp'a göndermesi**. Web sitesi ücretsiz tanıtım ve SEO için kalır; para uygulamadan gelir.

## 2. İlkeler
- Hesap, giriş ve sunucu yok. Tüm veriler telefonda kalır.
- Fatura değildir: her PDF'te "Bu belge fiyat teklifidir, fatura yerine geçmez." notu.
- KDV oranlarına site/uygulama karar vermez (CLAUDE.md Bölüm 5).
- Satış yalnızca App Store / Google Play ödemesiyle. Uygulamada web'e satış linki yok.
- Web sitesindeki hesap kodu (`hesap.js`, `yaziyla.js`, `degerler.js`) ortak kullanılır; aynı testler iki tarafı da korur.

## 3. Ücretsiz ve Premium

| Özellik | Ücretsiz | Premium |
|---|---|---|
| Teklif formu, KDV/iskonto, yazıyla tutar | ✅ | ✅ |
| PDF oluşturma ve paylaşma (WhatsApp vb.) | ✅ (altında küçük "… ile hazırlandı" yazısı) | ✅ yazı yok |
| Şablon | Klasik | Klasik, Modern, Sade |
| Logo | — | ✅ |
| Kayıtlı teklif | Son 3 | Sınırsız |
| Müşteri listesi (tekrar yazmadan seç) | — | ✅ |
| Teklifi kopyalayıp yenisini başlatma | ✅ | ✅ |

**Açık soru (proje sahibi karar verecek): fiyatlandırma modeli.**
- **Seçenek A, tek seferlik "Pro" satın alma:** Esnaf için en anlaşılır; abonelik iptali derdi yok. Gelir tek seferlik.
- **Seçenek B, aylık + yıllık abonelik (ücretsiz deneme ile):** Düzenli gelir; abonelik yönetimi biraz daha karmaşık.
- Tutarlar mağaza panelinde TL olarak seçilir. Piyasa araştırması yapılmadı; fiyatı proje sahibi belirler.

## 4. Ekranlar (5)
1. **Teklifler (ana ekran):** Kayıtlı teklifler (no, müşteri, tarih, toplam), "Yeni teklif" butonu.
2. **Teklif düzenle:** Web'deki form; mobil için adım adım bölümler (müşteri → kalemler → iskonto/notlar). Meslek seçince hazır kalemler (fiyatsız).
3. **Önizleme:** A4 belge önizlemesi, "PDF paylaş" butonu.
4. **Müşteriler (Premium):** Liste, ekle/düzenle, teklifte seç.
5. **Ayarlar:** Firma bilgileri, logo, şablon, Premium'a geç, satın alımları geri yükle, yedek al/yükle, gizlilik politikası.

## 5. Teknik
- Expo SDK (güncel sürüm), TypeScript.
- PDF: `expo-print` (web'deki belge HTML'i + yazdırma CSS'i → PDF). Paylaşma: `expo-sharing`.
- Kayıt: AsyncStorage. Logo küçültme: `expo-image-manipulator`.
- Mağaza içi satın alma: sunucusuz bir kütüphane (ör. `react-native-iap` / `expo-iap`); seçim geliştirmeye başlarken güncel belgelere göre yapılır. Not: satın alma **Expo Go'da çalışmaz**, "development build" gerekir (Faz B).
- Testler: hesap ve depolama testleri Node ile.

## 6. Fazlar
- **Faz A, ücretsiz sürüm (Expo Go ile iPhone'da test):** Ekran 1, 2, 3, 5; PDF paylaşma; kayıt. Hesap açmadan yapılabilir.
- **Faz B, Premium:** Müşteri listesi, şablonlar, logo, sınırlar ve mağaza içi satın alma (mağazaların test/sandbox ortamında). Apple ve Google hesapları bu fazda gerekir.
- **Faz C, mağazalar:** İkon, ekran görüntüleri, mağaza metinleri, gizlilik politikası sayfası, inceleme ve yayın. Web sitesindeki "uygulama yakında" alanı mağaza linkleriyle güncellenir.

## 7. Proje sahibinin yapacakları
- Apple Developer (Individual) üyeliği; App Store Connect'te Paid Apps sözleşmesi, vergi ve banka bilgisi; Small Business Program başvurusu.
- Google Play Console kişisel hesap ve kimlik doğrulaması. **Dikkat:** Yeni kişisel hesaplarda Google, üretim yayınından önce belirli sayıda test kullanıcısıyla belirli süre kapalı test şartı koyuyor (bilinen şart: 12 test kullanıcısı, 14 gün). Güncel kuralı hesap açarken Play Console'da kontrol et; test kullanıcılarını şimdiden düşünmek iyi olur.
- 20/B istisna belgesi ve özel banka hesabı (sıra ve zamanlama: CLAUDE.md Bölüm 1A; başvuru mağazaya göndermeye yakın yapılır).
- Uygulama adı, alan adı ve iletişim e-postası kararı.

## 8. Kapsam dışı (şimdilik)
Bulut yedekleme, hesap, birden çok cihaz, e-fatura, randevu/veresiye/pazaryeri özellikleri, İngilizce, iPad'e özel tasarım.
