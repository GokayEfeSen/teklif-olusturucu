/*
 * Premium ekranı: yıllık abonelik. Satın alma App Store / Google Play üzerinden yapılır.
 * Apple'ın abonelik kuralı gereği: adı, süresi, fiyatı, otomatik yenileme bilgisi,
 * kullanım şartları ve gizlilik politikası bağlantıları bu ekranda görünür.
 */
import { router } from 'expo-router';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Bolum, Dugme, renk } from '../bilesenler';
import { SITE_ADRESI, UYGULAMA_ADI } from '../ortak';
import { UCRETSIZ_TEKLIF_SINIRI, usePremium } from '../premium';

const OZELLIKLER = [
  'Logonuz teklifin üstünde',
  '3 görünüm şablonu (Klasik, Modern, Sade)',
  'Sınırsız kayıtlı teklif (ücretsiz sürümde ' + UCRETSIZ_TEKLIF_SINIRI + ')',
  'Müşteri listesi: müşteriyi tek dokunuşla seçin',
  'PDF altındaki “' + UYGULAMA_ADI + ' ile hazırlandı” notu kalkar',
];

// Apple'ın standart kullanım şartları (EULA). Google Play'de mağaza şartları geçerlidir.
const SARTLAR = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

function bildir(mesaj: string) {
  if (!mesaj) return;
  if (Platform.OS === 'web') window.alert(mesaj);
  else Alert.alert('Premium', mesaj);
}

export default function PremiumEkrani() {
  const p = usePremium();
  const magaza = Platform.OS === 'ios' ? 'App Store' : 'Google Play';

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16 }}>
      <Bolum baslik={p.premium ? 'Premium aktif ✓' : UYGULAMA_ADI + ' Premium'}>
        {OZELLIKLER.map((o) => (
          <Text key={o} style={s.ozellik}>✓ {o}</Text>
        ))}
        <Text style={s.not}>Temel teklif hazırlama ve PDF gönderme her zaman ücretsizdir.</Text>
      </Bolum>

      {p.premium ? (
        <View style={{ gap: 10 }}>
          <Dugme tur="ikincil" yazi="Aboneliği yönet" onPress={p.aboneligiYonet} />
          <Dugme tur="ikincil" yazi="Tamam" onPress={() => router.back()} />
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <Bolum baslik="Yıllık abonelik">
            <Text style={s.fiyat}>{p.fiyat ? p.fiyat + ' / yıl' : 'Fiyat mağazadan alınıyor…'}</Text>
            <Text style={s.not}>
              Abonelik 1 yıllıktır ve dönem bitmeden en az 24 saat önce iptal edilmezse aynı fiyatla kendiliğinden yenilenir.
              Ödeme {magaza} hesabınızdan alınır. İstediğiniz zaman {magaza} hesap ayarlarından iptal edebilirsiniz.
            </Text>
          </Bolum>
          <Dugme
            yazi={p.mesgul ? 'Lütfen bekleyin…' : p.fiyat ? 'Premium’a geç · ' + p.fiyat + ' / yıl' : 'Premium’a geç'}
            onPress={p.satinAl}
            disabled={p.mesgul || !p.magazaHazir}
          />
          {!p.magazaHazir ? (
            <Text style={s.not}>Mağazaya şu anda ulaşılamıyor. İnternet bağlantınızı kontrol edin.</Text>
          ) : null}
          {p.hata ? <Text style={s.hata}>{p.hata}</Text> : null}
          <Dugme tur="ikincil" yazi="Satın alımı geri yükle" onPress={async () => bildir(await p.geriYukle())} disabled={p.mesgul} />
        </View>
      )}

      <View style={s.linkler}>
        <Text accessibilityRole="link" style={s.link} onPress={() => Linking.openURL(SARTLAR)}>Kullanım şartları</Text>
        <Text accessibilityRole="link" style={s.link} onPress={() => Linking.openURL(SITE_ADRESI + 'gizlilik-politikasi/')}>Gizlilik politikası</Text>
      </View>

      {__DEV__ ? (
        <View style={s.gelistirici}>
          <Text style={[s.not, { flex: 1 }]}>Geliştirici denemesi (mağaza sürümünde görünmez): Premium’u aç</Text>
          <Switch value={p.gelistiriciPremium} onValueChange={p.gelistiriciAyarla} accessibilityLabel="Geliştirici denemesi: Premium'u aç" />
        </View>
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  ozellik: { fontSize: 16, color: renk.yazi, marginBottom: 8, lineHeight: 22 },
  fiyat: { fontSize: 24, fontWeight: '800', color: renk.yazi, marginBottom: 8 },
  not: { fontSize: 13, color: renk.soluk, lineHeight: 19, marginTop: 4 },
  hata: { color: renk.hata, fontSize: 14 },
  linkler: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 20 },
  link: { color: renk.ana, fontSize: 14, textDecorationLine: 'underline', padding: 8 },
  gelistirici: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, gap: 12 },
});
