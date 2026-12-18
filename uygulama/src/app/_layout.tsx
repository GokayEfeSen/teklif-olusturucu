import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { renk } from '../bilesenler';
import { depoHazirla } from '../depo';
import { PremiumSaglayici } from '../premium';

export default function Duzen() {
  const [hazir, setHazir] = useState(false);

  // Kayıtlı teklifler ve firma bilgisi telefondan okunmadan ekranlar açılmasın
  useEffect(() => {
    depoHazirla().finally(() => setHazir(true));
  }, []);

  if (!hazir) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={renk.ana} />
      </View>
    );
  }

  return (
    <PremiumSaglayici>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: renk.ana,
          headerTitleStyle: { color: renk.yazi },
          contentStyle: { backgroundColor: renk.zemin },
          headerBackTitle: 'Geri',
          // iPhone'da içerik başlık çubuğunun altında kalmasın
          headerTransparent: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Teklifler' }} />
        <Stack.Screen name="teklif" options={{ title: 'Teklif' }} />
        <Stack.Screen name="onizleme" options={{ title: 'Teklif hazır' }} />
        <Stack.Screen name="ayarlar" options={{ title: 'Firma ve ayarlar' }} />
        <Stack.Screen name="premium" options={{ title: 'Premium' }} />
        <Stack.Screen name="musteriler" options={{ title: 'Müşteriler' }} />
      </Stack>
    </PremiumSaglayici>
  );
}
