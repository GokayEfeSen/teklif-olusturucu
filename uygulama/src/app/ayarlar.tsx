/*
 * Firma bilgileri: bir kez girilir, her teklife kendiliğinden yazılır. Yazdıkça kaydedilir.
 */
import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { Alan, Bolum, Dugme, renk } from '../bilesenler';
import { depoAl } from '../depo';
import { Degerler, SITE_ADRESI, UYGULAMA_ADI, type Firma } from '../ortak';

export default function Ayarlar() {
  const [firma, setFirma] = useState<Firma>(() => depoAl().firmaOku());

  function degistir(alan: keyof Firma, deger: string) {
    const yeni = { ...firma, [alan]: deger };
    setFirma(yeni);
    depoAl().firmaKaydet(yeni);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Bolum baslik="Firma bilgileri">
          <Alan etiket="Firma adı / unvan" value={firma.ad || ''} onChangeText={(v) => degistir('ad', v)} placeholder="Ör. Usta Ali Tadilat" />
          <Alan etiket="Telefon" value={firma.tel || ''} onChangeText={(v) => degistir('tel', v)} keyboardType="phone-pad" />
          <Alan etiket="E-posta" value={firma.eposta || ''} onChangeText={(v) => degistir('eposta', v)} keyboardType="email-address" autoCapitalize="none" />
          <Alan etiket="Adres" value={firma.adres || ''} onChangeText={(v) => degistir('adres', v)} multiline />
          <Alan etiket="Vergi dairesi (isteğe bağlı)" value={firma.vd || ''} onChangeText={(v) => degistir('vd', v)} />
          <Alan etiket="Vergi no / TC kimlik no (isteğe bağlı)" value={firma.vn || ''} onChangeText={(v) => degistir('vn', v)} keyboardType="number-pad" />
          <Text style={s.not}>Yazdıklarınız kendiliğinden kaydedilir.</Text>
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
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  metin: { fontSize: 15, color: renk.yazi, lineHeight: 22, marginBottom: 12 },
  not: { fontSize: 13, color: renk.soluk, marginTop: 4 },
});
