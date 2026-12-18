/*
 * Teklifler (ana ekran): kayıtlı teklifler, yeni teklif ve hazır kalemlerle başlama.
 */
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cip, Dugme, renk } from '../bilesenler';
import { depoAl } from '../depo';
import { BelgeHtml, Hesap, HazirKalemler, type Teklif } from '../ortak';
import { UCRETSIZ_TEKLIF_SINIRI, usePremium } from '../premium';

export default function Teklifler() {
  const alt = useSafeAreaInsets().bottom;
  const [liste, setListe] = useState<Teklif[]>([]);
  const [firmaVar, setFirmaVar] = useState(true);
  const { premium } = usePremium();
  const sinirda = !premium && liste.length >= UCRETSIZ_TEKLIF_SINIRI;

  // Ücretsiz sürümde sınır dolduysa yeni teklif yerine Premium ekranı açılır
  function yeniTeklif(meslek?: string) {
    if (sinirda) router.push('/premium');
    else router.push(meslek ? { pathname: '/teklif', params: { meslek } } : '/teklif');
  }

  // Ekran her göründüğünde (ör. kayıttan dönünce) listeyi yenile
  useFocusEffect(
    useCallback(() => {
      const depo = depoAl();
      setListe(depo.teklifler());
      setFirmaVar(!!(depo.firmaOku().ad || '').trim());
    }, [])
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityRole="button" onPress={() => router.push('/ayarlar')} hitSlop={12}>
              <Text style={s.ustLink}>Firma</Text>
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={liste}
        keyExtractor={(t) => t.teklifNo}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, paddingBottom: 100 + alt }}
        ListHeaderComponent={
          <View>
            {!firmaVar && (
              <Pressable style={s.uyari} onPress={() => router.push('/ayarlar')} accessibilityRole="button">
                <Text style={s.uyariYazi}>Önce firma bilgilerinizi girin. Her teklifte kendiliğinden yazılır. Dokunun →</Text>
              </Pressable>
            )}
            <Text style={s.baslik}>Hazır kalemlerle başla</Text>
            <View style={s.cipler}>
              {Object.keys(HazirKalemler).map((k) => (
                <Cip key={k} yazi={HazirKalemler[k].ad} onPress={() => yeniTeklif(k)} />
              ))}
            </View>
            <View style={s.baslikSatir}>
              <Text style={s.baslik}>Kayıtlı teklifler{premium ? '' : ' (' + liste.length + '/' + UCRETSIZ_TEKLIF_SINIRI + ')'}</Text>
              <Text accessibilityRole="button" style={s.ustLink} onPress={() => router.push(premium ? '/musteriler' : '/premium')}>
                {premium ? 'Müşteriler' : 'Premium'}
              </Text>
            </View>
            {sinirda ? (
              <Pressable style={s.uyari} onPress={() => router.push('/premium')} accessibilityRole="button">
                <Text style={s.uyariYazi}>
                  Ücretsiz sürümde {UCRETSIZ_TEKLIF_SINIRI} teklif saklanır. Yeni teklif için eskilerden birini silin ya da Premium’a geçin →
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Text style={s.bos}>Henüz teklif yok. Aşağıdaki “Yeni teklif” düğmesiyle başlayın. Teklifler sadece bu telefonda saklanır.</Text>
        }
        renderItem={({ item }) => {
          const toplam = Hesap.hesapla({ kalemler: item.kalemler || [], kdvDahil: !!item.kdvDahil, iskonto: item.iskonto }).genelToplam;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/onizleme', params: { no: item.teklifNo } })}
              style={({ pressed }) => [s.kart, pressed && { opacity: 0.7 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.kartAd} numberOfLines={1}>{item.musteri?.ad || 'Müşteri adı yok'}</Text>
                <Text style={s.kartAlt}>{item.teklifNo} · {BelgeHtml.tarihBicim(item.tarih)}</Text>
              </View>
              <Text style={s.kartTutar}>{Hesap.tutarBicim(toplam)}</Text>
            </Pressable>
          );
        }}
      />
      <View style={[s.altCubuk, { paddingBottom: 12 + alt }]}>
        <Dugme yazi="+ Yeni teklif" onPress={() => yeniTeklif()} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  ustLink: { color: renk.ana, fontSize: 16, fontWeight: '600', paddingHorizontal: 8 },
  uyari: { backgroundColor: '#fff7ed', borderColor: '#fdba74', borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 16 },
  uyariYazi: { color: '#7c2d12', fontSize: 15 },
  baslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  baslik: { fontSize: 15, fontWeight: '700', color: renk.soluk, marginBottom: 8, marginTop: 4 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  bos: { color: renk.soluk, fontSize: 15, lineHeight: 22 },
  kart: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: renk.beyaz, borderRadius: 12,
    padding: 16, marginBottom: 10, minHeight: 64,
  },
  kartAd: { fontSize: 16, fontWeight: '700', color: renk.yazi },
  kartAlt: { fontSize: 13, color: renk.soluk, marginTop: 2 },
  kartTutar: { fontSize: 16, fontWeight: '700', color: renk.yazi, marginLeft: 12 },
  altCubuk: {
    position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, paddingHorizontal: 16,
    backgroundColor: renk.zemin, borderTopWidth: 1, borderTopColor: renk.cizgi,
  },
});
