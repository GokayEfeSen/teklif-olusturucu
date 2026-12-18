/*
 * Teklif düzenle: müşteri, kalemler, iskonto, notlar. Toplam altta canlı görünür.
 * Parametreler: no (kayıtlı teklifi düzenle), kopya (kayıtlı tekliften yeni teklif), meslek (hazır kalemler)
 */
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alan, Bolum, Cip, Dugme, renk } from '../bilesenler';
import { depoAl, musteriKaydet } from '../depo';
import { UCRETSIZ_TEKLIF_SINIRI, usePremium } from '../premium';
import { secilenMusteriyiAl } from './musteriler';
import {
  BelgeHtml, bosKalem, bugunIso, Degerler, Hesap, HazirKalemler, tarihOku, type Kalem, type Teklif,
} from '../ortak';

function baslangic(p: { no?: string; kopya?: string; meslek?: string }): Teklif {
  const depo = depoAl();
  const yeniNo = depo.sonrakiTeklifNo(new Date().getFullYear());
  if (p.no) {
    const t = depo.teklifBul(p.no);
    if (t) return t;
  }
  if (p.kopya) {
    const t = depo.teklifBul(p.kopya);
    if (t) return { ...t, teklifNo: yeniNo, tarih: bugunIso(), kayitZamani: undefined };
  }
  const hazir = p.meslek ? HazirKalemler[p.meslek] : undefined;
  return {
    musteri: { ad: '', tel: '', adres: '' },
    teklifNo: yeniNo,
    tarih: bugunIso(),
    gecerlilik: '15',
    kalemler: hazir ? hazir.kalemler.map((k) => ({ ...bosKalem(), aciklama: k.aciklama, birim: k.birim })) : [bosKalem()],
    kdvDahil: false,
    iskonto: { tur: 'yuzde', deger: '' },
    notlar: '',
  };
}

export default function TeklifDuzenle() {
  const p = useLocalSearchParams<{ no?: string; kopya?: string; meslek?: string }>();
  const alt = useSafeAreaInsets().bottom;
  const [t, setT] = useState<Teklif>(() => baslangic(p));
  const [tarihMetin, setTarihMetin] = useState(() => BelgeHtml.tarihBicim(t.tarih));
  const [hata, setHata] = useState('');
  const duzenleme = !!p.no;
  const { premium } = usePremium();
  // Müşteriler ekranından dönünce seçilen müşteri forma yazılır
  useFocusEffect(
    useCallback(() => {
      const m = secilenMusteriyiAl();
      if (m) setT((e) => ({ ...e, musteri: { ad: m.ad, tel: m.tel, adres: m.adres } }));
    }, [])
  );
  // Klavye açıkken alttaki toplam/kaydet çubuğu gizlenir; yazılan alan görünür kalır
  const [klavyeAcik, setKlavyeAcik] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setKlavyeAcik(true));
    const k = Keyboard.addListener('keyboardDidHide', () => setKlavyeAcik(false));
    return () => { a.remove(); k.remove(); };
  }, []);
  // Kullanıcı formu değiştirince eski uyarı kalksın
  useEffect(() => { setHata(''); }, [t, tarihMetin]);

  const sonuc = useMemo(
    () => Hesap.hesapla({ kalemler: t.kalemler, kdvDahil: t.kdvDahil, iskonto: t.iskonto }),
    [t.kalemler, t.kdvDahil, t.iskonto]
  );

  const guncelle = (parca: Partial<Teklif>) => setT((eski) => ({ ...eski, ...parca }));
  const musteri = (alan: keyof Teklif['musteri'], v: string) => setT((e) => ({ ...e, musteri: { ...e.musteri, [alan]: v } }));
  const kalem = (i: number, parca: Partial<Kalem>) =>
    setT((e) => ({ ...e, kalemler: e.kalemler.map((k, j) => (j === i ? { ...k, ...parca } : k)) }));

  function sartEkle(sart: string) {
    setT((e) => ({ ...e, notlar: e.notlar.trim() ? e.notlar.trim() + '\n' + sart : sart }));
  }

  function kaydet() {
    const no = t.teklifNo.trim();
    if (!no) return setHata('Teklif numarası boş olamaz.');
    const tarih = tarihOku(tarihMetin);
    if (!tarih) return setHata('Tarihi GG.AA.YYYY biçiminde yazın (ör. 17.12.2026).');
    const depo = depoAl();
    if (!premium && !depo.teklifBul(p.no || '') && depo.teklifler().length >= UCRETSIZ_TEKLIF_SINIRI) {
      return setHata('Ücretsiz sürümde ' + UCRETSIZ_TEKLIF_SINIRI + ' teklif saklanır. Eskilerden birini silin ya da Premium’a geçin.');
    }
    // Yeni teklif başka bir kayıtlı teklifin numarasını almasın
    if (no !== p.no && depo.teklifBul(no)) return setHata(no + ' numaralı bir teklif zaten var. Numarayı değiştirin.');
    // Fiyatı girilmemiş satırlar (ör. kullanılmayan hazır kalemler) belgeye 0,00 ₺ olarak çıkmasın
    const kalemler = t.kalemler.filter((k) => k.birimFiyat.trim());
    if (!kalemler.length || sonuc.genelToplam <= 0) return setHata('Teklifin tutarı 0. En az bir kaleme birim fiyat girin.');
    try {
      depo.teklifKaydet({ ...t, teklifNo: no, tarih, kalemler, firma: depo.firmaOku() });
      if (p.no && p.no !== no) depo.teklifSil(p.no);
      if (premium) musteriKaydet(t.musteri);
    } catch (e) {
      return setHata((e as Error).message);
    }
    setHata('');
    // Geri tuşu düzenleme ekranına değil teklif listesine dönsün
    if (router.canDismiss()) router.dismissAll();
    router.push({ pathname: '/onizleme', params: { no } });
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Bolum baslik="Müşteri">
          <Text
            accessibilityRole="button"
            style={s.sart}
            onPress={() => router.push(premium ? { pathname: '/musteriler', params: { sec: '1' } } : '/premium')}
          >
            {premium ? 'Kayıtlı müşteriden seç →' : 'Kayıtlı müşteriden seç (Premium) →'}
          </Text>
          <Alan etiket="Müşteri adı / firma" value={t.musteri.ad} onChangeText={(v) => musteri('ad', v)} placeholder="Ör. Ayşe Yılmaz" />
          <Alan etiket="Telefon" value={t.musteri.tel} onChangeText={(v) => musteri('tel', v)} keyboardType="phone-pad" />
          <Alan etiket="Adres" value={t.musteri.adres} onChangeText={(v) => musteri('adres', v)} />
        </Bolum>

        <Bolum baslik="Teklif bilgileri">
          <View style={s.ikili}>
            <View style={{ flex: 1 }}>
              <Alan etiket="Teklif no" value={t.teklifNo} onChangeText={(v) => guncelle({ teklifNo: v })} autoCapitalize="characters" />
            </View>
            <View style={{ flex: 1 }}>
              <Alan etiket="Tarih" value={tarihMetin} onChangeText={setTarihMetin} placeholder="GG.AA.YYYY" keyboardType="numbers-and-punctuation" />
            </View>
          </View>
          <Alan
            etiket="Geçerlilik (gün)"
            value={t.gecerlilik}
            onChangeText={(v) => guncelle({ gecerlilik: v.replace(/\D/g, '') })}
            keyboardType="number-pad"
            ipucu={BelgeHtml.sonGecerlilik(tarihOku(tarihMetin) || '', t.gecerlilik) ? BelgeHtml.sonGecerlilik(tarihOku(tarihMetin) || '', t.gecerlilik) + ' tarihine kadar geçerli' : undefined}
          />
        </Bolum>

        <Bolum baslik="Kalemler">
          <View style={s.satirArasi}>
            <Text style={s.etiket}>Fiyatları KDV dahil giriyorum</Text>
            <Switch value={t.kdvDahil} onValueChange={(v) => guncelle({ kdvDahil: v })} accessibilityLabel="Fiyatları KDV dahil giriyorum" />
          </View>
          {t.kalemler.map((k, i) => (
            <View key={i} style={s.kalem}>
              <Alan etiket={i + 1 + '. kalem açıklaması'} value={k.aciklama} onChangeText={(v) => kalem(i, { aciklama: v })} placeholder="Ör. Fayans döşeme işçiliği" />
              <View style={s.ikili}>
                <View style={{ flex: 1 }}>
                  <Alan etiket="Miktar" value={k.miktar} onChangeText={(v) => kalem(i, { miktar: v })} keyboardType="decimal-pad" />
                </View>
                <View style={{ flex: 1 }}>
                  <Alan etiket="Birim" value={k.birim} onChangeText={(v) => kalem(i, { birim: v })} placeholder="adet, m², saat" />
                </View>
              </View>
              <Alan
                etiket={'Birim fiyat (₺, KDV ' + (t.kdvDahil ? 'dahil' : 'hariç') + ')'}
                value={k.birimFiyat}
                onChangeText={(v) => kalem(i, { birimFiyat: v })}
                keyboardType="decimal-pad"
                placeholder="0,00"
              />
              <Text style={s.etiket}>KDV oranı</Text>
              <View style={s.cipler}>
                {Degerler.kdvOranlari.map((o) => (
                  <Cip key={o.oran} yazi={o.ad} secili={k.kdvOrani === o.oran} onPress={() => kalem(i, { kdvOrani: o.oran })} />
                ))}
              </View>
              <View style={s.satirArasi}>
                <Text style={s.tutar}>Tutar: {Hesap.tutarBicim(sonuc.satirlar[i]?.tutar || 0)}</Text>
                {t.kalemler.length > 1 && (
                  <Text
                    accessibilityRole="button"
                    style={s.sil}
                    onPress={() => setT((e) => ({ ...e, kalemler: e.kalemler.filter((_, j) => j !== i) }))}
                  >
                    Kalemi sil
                  </Text>
                )}
              </View>
            </View>
          ))}
          <Dugme tur="ikincil" yazi="+ Kalem ekle" onPress={() => setT((e) => ({ ...e, kalemler: [...e.kalemler, bosKalem()] }))} />
          <Text style={s.not}>{Degerler.uyariMetni}</Text>
        </Bolum>

        <Bolum baslik="İskonto (isteğe bağlı)">
          <View style={s.cipler}>
            <Cip yazi="Yüzde (%)" secili={t.iskonto.tur === 'yuzde'} onPress={() => guncelle({ iskonto: { ...t.iskonto, tur: 'yuzde' } })} />
            <Cip yazi="Tutar (₺)" secili={t.iskonto.tur === 'tutar'} onPress={() => guncelle({ iskonto: { ...t.iskonto, tur: 'tutar' } })} />
          </View>
          <Alan
            etiket={t.iskonto.tur === 'yuzde' ? 'İskonto yüzdesi' : 'İskonto tutarı (KDV hariç)'}
            value={t.iskonto.deger}
            onChangeText={(v) => guncelle({ iskonto: { ...t.iskonto, deger: v } })}
            keyboardType="decimal-pad"
            placeholder="0"
          />
        </Bolum>

        <Bolum baslik="Notlar ve şartlar">
          <Alan etiket="Notlar" value={t.notlar} onChangeText={(v) => guncelle({ notlar: v })} multiline placeholder="Ödeme şekli, teslim süresi, garanti…" />
          <Text style={s.etiket}>Hazır şart ekle</Text>
          {Degerler.hazirSartlar.map((sart) => (
            <Text key={sart} accessibilityRole="button" style={s.sart} onPress={() => sartEkle(sart)}>+ {sart}</Text>
          ))}
        </Bolum>

        {sonuc.hatalar.length > 0 && (
          <View style={s.hataKutu}>
            {sonuc.hatalar.map((h) => <Text key={h} style={s.hata}>{h}</Text>)}
          </View>
        )}
      </ScrollView>

      {!klavyeAcik && (
        <View style={[s.altCubuk, { paddingBottom: 12 + alt }]}>
          {hata ? <Text style={[s.hata, { marginBottom: 8 }]}>{hata}</Text> : null}
          <View style={s.satirArasi}>
            <Text style={s.toplamEtiket}>Genel toplam</Text>
            <Text style={s.toplam}>{Hesap.tutarBicim(sonuc.genelToplam)}</Text>
          </View>
          <Dugme yazi={duzenleme ? 'Kaydet' : 'Kaydet ve hazırla'} onPress={kaydet} />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  ikili: { flexDirection: 'row', gap: 12 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  etiket: { fontSize: 14, fontWeight: '600', color: renk.yazi, marginBottom: 6 },
  kalem: { borderTopWidth: 1, borderTopColor: renk.cizgi, paddingTop: 12, marginBottom: 8 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap' },
  tutar: { fontSize: 15, fontWeight: '700', color: renk.yazi },
  sil: { color: renk.hata, fontSize: 15, fontWeight: '600', padding: 8 },
  not: { fontSize: 12, color: renk.soluk, marginTop: 10 },
  sart: { color: renk.ana, fontSize: 15, paddingVertical: 10 },
  hataKutu: { backgroundColor: '#fef2f2', borderRadius: 10, padding: 12, marginBottom: 12 },
  hata: { color: renk.hata, fontSize: 14 },
  altCubuk: { backgroundColor: renk.beyaz, borderTopWidth: 1, borderTopColor: renk.cizgi, padding: 12, paddingHorizontal: 16 },
  toplamEtiket: { fontSize: 15, color: renk.soluk },
  toplam: { fontSize: 20, fontWeight: '800', color: renk.yazi },
});
