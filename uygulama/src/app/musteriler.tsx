/*
 * Müşteriler (premium): kayıtlı müşteriler. "sec=1" ile açılırsa dokunulan müşteri teklif formuna yazılır.
 * Müşteriler teklif kaydedilirken kendiliğinden eklenir; burada silinebilir.
 */
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { renk } from '../bilesenler';
import { musteriSil, musterileriOku } from '../depo';
import { type Musteri } from '../ortak';

// Seçilen müşteri teklif ekranına bu basit kutuyla taşınır (ekranlar arası tek seferlik)
let secilen: Musteri | null = null;
export function secilenMusteriyiAl(): Musteri | null {
  const m = secilen;
  secilen = null;
  return m;
}

export default function Musteriler() {
  const { sec } = useLocalSearchParams<{ sec?: string }>();
  const [liste, setListe] = useState<Musteri[]>([]);
  useFocusEffect(useCallback(() => setListe(musterileriOku()), []));

  function sil(m: Musteri) {
    const evet = () => { musteriSil(m.ad); setListe(musterileriOku()); };
    const soru = m.ad + ' müşteri listesinden silinsin mi? (Teklifleri silinmez.)';
    if (Platform.OS === 'web') { if (window.confirm(soru)) evet(); return; }
    Alert.alert('Emin misiniz?', soru, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: evet }]);
  }

  return (
    <FlatList
      data={liste}
      keyExtractor={(m) => m.ad}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16 }}
      ListEmptyComponent={
        <Text style={s.bos}>Henüz kayıtlı müşteri yok. Bir teklifi kaydettiğinizde müşterisi buraya kendiliğinden eklenir.</Text>
      }
      renderItem={({ item }) => (
        <View style={s.kart}>
          <Pressable
            style={{ flex: 1 }}
            accessibilityRole="button"
            disabled={!sec}
            onPress={() => { secilen = item; router.back(); }}
          >
            <Text style={s.ad}>{item.ad}</Text>
            {item.tel ? <Text style={s.alt}>{item.tel}</Text> : null}
            {item.adres ? <Text style={s.alt} numberOfLines={1}>{item.adres}</Text> : null}
          </Pressable>
          <Text accessibilityRole="button" style={s.sil} onPress={() => sil(item)}>Sil</Text>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  bos: { color: renk.soluk, fontSize: 15, lineHeight: 22 },
  kart: { flexDirection: 'row', alignItems: 'center', backgroundColor: renk.beyaz, borderRadius: 12, padding: 16, marginBottom: 10, minHeight: 64 },
  ad: { fontSize: 16, fontWeight: '700', color: renk.yazi },
  alt: { fontSize: 13, color: renk.soluk, marginTop: 2 },
  sil: { color: renk.hata, fontSize: 15, fontWeight: '600', padding: 12 },
});
