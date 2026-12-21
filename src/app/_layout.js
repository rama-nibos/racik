import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WARNA } from '@/constants/warna';

// Layout utama: mengatur navigasi dan tampilan header semua layar.
export default function LayoutUtama() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: WARNA.latar },
          headerShadowVisible: false,
          headerTintColor: WARNA.teks,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: WARNA.latar },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Racik' }} />
        <Stack.Screen name="resep/[id]" options={{ title: 'Detail Resep' }} />
      </Stack>
    </>
  );
}
