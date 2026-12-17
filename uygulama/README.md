# Teklif Oluşturucu — telefon uygulaması (Expo)

Web sitesindeki hesap dosyalarını (`../src/js`) ortak kullanır: KDV, toplam ve "yazıyla" tutar tek yerde durur.

## Telefonda denemek (Expo Go)

1. Telefona **Expo Go** uygulamasını kurun (App Store / Google Play, ücretsiz).
2. Mac'te Terminal'i açın ve şunları yazın:
   ```
   cd ~/benim-ofis/teklif-olusturucu/uygulama
   npm install        # sadece ilk sefer (birkaç dakika sürer)
   npx expo start
   ```
3. Ekranda bir QR kod çıkar. iPhone'da Kamera ile, Android'de Expo Go içinden okutun.
   Telefon ve Mac aynı Wi-Fi'da olmalı. Durdurmak için Terminal'de `Ctrl + C`.

## Kontroller

- `npx tsc --noEmit` → tür kontrolü
- Ana klasörde `npm test` → hesap ve PDF belgesi testleri

## Ekranlar (`src/app/`)

- `index.tsx` Teklifler · `teklif.tsx` Teklif düzenle · `onizleme.tsx` PDF gönder/yazdır · `ayarlar.tsx` Firma bilgileri
- PDF: `src/belge-html.js` (A4 HTML) → expo-print → expo-sharing. Veriler sadece telefonda (AsyncStorage).
