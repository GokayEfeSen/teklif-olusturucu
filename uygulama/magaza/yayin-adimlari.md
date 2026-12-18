# Yayın adımları (hesaplarla yapılacaklar)

> Bu adımları **proje sahibi** yapar (CLAUDE.md Bölüm 9). Claude yanında adım adım yardım eder.
> Resmî işlerin sırası ve vergi tarafı: ana klasördeki `CLAUDE.md` → Bölüm 1A.
> Ücretler ve kurallar değişebilir; her adımda mağazanın kendi sayfasındaki güncel bilgi geçerlidir.

## 0. Önce karar

- [x] Uygulama adı: **Teklif Defteri**. Alan adı: **teklifdefteri.app** (Cloudflare, 18.12.2026).
- [x] Kimlik `app.json`'da: iOS `bundleIdentifier` ve Android `package` = **`com.gokayefesen.teklifdefteri`**. Mağazada uygulama kaydı açarken aynısını kullan; **kayıttan sonra değiştirilemez.**
- [ ] Premium yıllık fiyatı (TL) belirlendi.

## 1. Hesaplar

- [ ] **Apple Developer Program** (Individual / bireysel): developer.apple.com/programs → yıllık ücretli. Kimlik doğrulaması birkaç gün sürebilir.
- [ ] **Google Play Console** (kişisel hesap): play.google.com/console → tek seferlik ücret, kimlik doğrulaması var.
  - ⚠️ Yeni kişisel hesaplarda Google, yayından önce **kapalı test** şartı koşuyor (belirli sayıda test kullanıcısı, en az 14 gün). Güncel sayı Play Console'da yazar; buna göre Android yayını iOS'tan birkaç hafta sonra olabilir.
- [ ] **Expo hesabı** (ücretsiz): expo.dev → derlemeler (EAS Build) bununla yapılır.

## 2. Vergi ve ödeme (CLAUDE.md 1A sırasıyla)

- [ ] 20/B istisna belgesi başvurusu (mağazaya göndermeye yakın) → belgeyle bu gelire özel TL banka hesabı → IBAN'ı 1 ay içinde Dijital Vergi Dairesi'ne bildir.
- [ ] App Store Connect → Agreements, Tax, and Banking: **Paid Apps** sözleşmesi, banka hesabı, vergi formu (W-8BEN). Bu tamamlanmadan abonelik satılamaz.
- [ ] Play Console → Ödeme profili ve satıcı hesabı: aynı banka hesabı.
- [ ] Apple **Small Business Program** başvurusu (%15 komisyon).

## 3. Mağazada uygulamayı ve aboneliği oluştur

- [ ] App Store Connect → yeni uygulama (ad, kimlik, birincil dil Türkçe).
- [ ] App Store Connect → Subscriptions → grup oluştur → ürün kimliği **`premium_yillik`**, süre 1 yıl, fiyat, Türkçe ad ve açıklama (`magaza-metinleri.md`).
- [ ] Play Console → yeni uygulama → Para kazanma → Abonelikler → ürün kimliği **`premium_yillik`**, temel plan: yıllık, otomatik yenilenen.
- [ ] Mağaza metinleri ve ekran görüntüleri: `magaza-metinleri.md`. Formlar: `gizlilik-formlari.md`.

## 4. Derleme ve gönderme (Mac'te Terminal, `uygulama/` klasöründe)

```
npm install -g eas-cli        # bir kez
eas login                     # Expo hesabıyla
eas build:configure           # bir kez; proje kimliğini app.json'a yazar
eas build --platform ios --profile production
eas build --platform android --profile production
eas submit --platform ios     # App Store Connect'e yükler
eas submit --platform android # ilk Android yüklemesi Play Console'dan elle yapılır
```

- İmzalama anahtarlarını EAS kendisi üretir ve saklar; dosyalara şifre/anahtar yazılmaz.
- Satın almayı denemek için: iOS'ta TestFlight + sandbox test hesabı, Android'de dahili test + lisans test hesabı.

## 5. İncelemeye gönder

- [ ] iOS: TestFlight'ta dene → sürümü ve aboneliği **birlikte** incelemeye gönder (ilk abonelik uygulama sürümüyle beraber incelenir).
- [ ] Android: kapalı test şartı dolunca üretime (production) erişim iste → yayınla.
- [ ] Yayın sonrası: mağaza bağlantılarını ana klasördeki `site.json` → `magaza` alanına yaz, `npm run uret`, siteye gönder.

## 6. Her yıl

- [ ] Ocak: 20/B sınırını kontrol et, Apple üyeliğini yenile, Bağ-Kur durumuna bak (CLAUDE.md 1A).
