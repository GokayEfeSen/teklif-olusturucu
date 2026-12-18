/*
 * Firma bilgileri: bir kez girilir, her teklife kendiliğinden yazılır. Yazdıkça kaydedilir.
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alan, Bolum, Cip, Dugme, renk } from '../bilesenler';
import { depoAl } from '../depo';
import { BelgeHtml, Degerler, SITE_ADRESI, UYGULAMA_ADI, type Firma } from '../ortak';
import { usePremium } from '../premium';

export default function Ayarlar() {
  const [firma, setFirma] = useState<Firma>(() => depoAl().firmaOku());

  const [sablon, setSablon] = useState(() => depoAl().tercihOku().sablon || 'klasik');
  const [logoHata, setLogoHata] = useState('');
  const { premium } = usePremium();

  // Logo telefondaki fotoğraflardan seçilir, en fazla 300 px genişliğe küçültülür ve sadece telefonda saklanır.
  async function logoSec() {
    if (!premium) return router.push('/premium');
    setLogoHata('');
    try {
      const secim = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (secim.canceled || !secim.assets[0]) return;
      const kaynak = secim.assets[0];
      const islem = ImageManipulator.manipulate(kaynak.uri);
      if (kaynak.width > 300) islem.resize({ width: 300 });
      const sonuc = await (await islem.renderAsync()).saveAsync({ base64: true, format: SaveFormat.PNG });
      if (!sonuc.base64) throw new Error('Resim okunamadı.');
      if (sonuc.base64.length > 700000) return setLogoHata('Bu resim çok büyük. Daha sade bir logo seçin.');
      const yeni = { ...firma, logo: 'data:image/png;base64,' + sonuc.base64 };
      setFirma(yeni);
      depoAl().firmaKaydet(yeni);
    } catch (e) {
      setLogoHata('Logo eklenemedi: ' + (e as Error).message);
    }
  }

  function logoKaldir() {
    const { logo: _eski, ...kalan } = firma;
    setFirma(kalan);
    depoAl().firmaKaydet(kalan);
  }

  function sablonSec(ad: string) {
    if (!premium && ad !== 'klasik') return router.push('/premium');
    setSablon(ad);
    depoAl().tercihKaydet({ sablon: ad });
  }

  function degistir(alan: keyof Firma, deger: string) {
    const yeni = { ...firma, [alan]: deger };
    setFirma(yeni);
    depoAl().firmaKaydet(yeni);
  }

  return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Bolum baslik="Firma bilgileri">
          <Alan etiket="Firma adı / unvan" value={firma.ad || ''} onChangeText={(v) => degistir('ad', v)} placeholder="Ör. Usta Ali Tadilat" />
          <Alan etiket="Telefon" value={firma.tel || ''} onChangeText={(v) => degistir('tel', v)} keyboardType="phone-pad" />
          <Alan etiket="E-posta" value={firma.eposta || ''} onChangeText={(v) => degistir('eposta', v)} keyboardType="email-address" autoCapitalize="none" />
          <Alan etiket="Adres" value={firma.adres || ''} onChangeText={(v) => degistir('adres', v)} multiline />
          <Alan etiket="Vergi dairesi (isteğe bağlı)" value={firma.vd || ''} onChangeText={(v) => degistir('vd', v)} />
          <Alan etiket="Vergi no / TC kimlik no (isteğe bağlı)" value={firma.vn || ''} onChangeText={(v) => degistir('vn', v)} keyboardType="number-pad" />
          <Text style={s.not}>Yazdıklarınız kendiliğinden kaydedilir.</Text>
        </Bolum>

        <Bolum baslik={'Logo' + (premium ? '' : ' (Premium)')}>
          {firma.logo ? (
            <View style={s.logoSatir}>
              <Image source={{ uri: firma.logo }} style={s.logo} resizeMode="contain" accessibilityLabel="Firma logosu" />
              <Text accessibilityRole="button" style={s.kaldir} onPress={logoKaldir}>Logoyu kaldır</Text>
            </View>
          ) : null}
          <Dugme tur="ikincil" yazi={firma.logo ? 'Logoyu değiştir' : 'Logo ekle'} onPress={logoSec} />
          {logoHata ? <Text style={[s.not, { color: renk.hata }]}>{logoHata}</Text> : null}
          {firma.logo && !premium ? <Text style={s.not}>Logo, Premium aktifken tekliflerde görünür.</Text> : null}
        </Bolum>

        <Bolum baslik={'Teklif görünümü' + (premium ? '' : ' (Modern ve Sade: Premium)')}>
          <View style={s.cipler}>
            {Object.keys(BelgeHtml.SABLONLAR).map((k) => (
              <Cip key={k} yazi={BelgeHtml.SABLONLAR[k].ad} secili={(premium ? sablon : 'klasik') === k} onPress={() => sablonSec(k)} />
            ))}
          </View>
        </Bolum>

        <Bolum baslik="Premium">
          <Text style={s.metin}>{premium ? 'Premium aktif. Teşekkürler!' : 'Logo, şablonlar, sınırsız teklif ve müşteri listesi.'}</Text>
          <Dugme tur="ikincil" yazi={premium ? 'Premium ve abonelik' : 'Premium’u incele'} onPress={() => router.push('/premium')} />
        </Bolum>

        <Bolum baslik="Verileriniz">
          <Text style={s.metin}>
            Teklifleriniz ve firma bilgileriniz sadece bu telefonda saklanır; hiçbir sunucuya gönderilmez.
            Uygulamayı silerseniz kayıtlar da silinir.
          </Text>
          <Dugme tur="ikincil" yazi="Gizlilik politikası" onPress={() => Linking.openURL(SITE_ADRESI + 'gizlilik-politikasi/')} />
        </Bolum>

        <Bolum baslik="KDV oranları hakkında">
          <Text style={s.metin}>{Degerler.uyariMetni}</Text>
          <Text style={s.not}>Oranlar son kontrol: {Degerler.sonGuncelleme}. {Degerler.faturaDegilNotu}</Text>
        </Bolum>
        <Text style={[s.not, { textAlign: 'center' }]}>{UYGULAMA_ADI}</Text>
      </ScrollView>
  );
}

const s = StyleSheet.create({
  metin: { fontSize: 15, color: renk.yazi, lineHeight: 22, marginBottom: 12 },
  not: { fontSize: 13, color: renk.soluk, marginTop: 4 },
  logoSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  logo: { width: 120, height: 70, backgroundColor: renk.zemin, borderRadius: 6 },
  kaldir: { color: renk.hata, fontSize: 15, fontWeight: '600', padding: 8 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap' },
});
