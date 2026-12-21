import AsyncStorage from '@react-native-async-storage/async-storage';

// Nama "laci" tempat daftar id resep tersimpan disimpan di HP.
const KUNCI_TERSIMPAN = 'resep-tersimpan';

// Membaca daftar id resep tersimpan. Jika belum ada, hasilnya [].
export async function muatTersimpan() {
  const teks = await AsyncStorage.getItem(KUNCI_TERSIMPAN);
  if (teks === null) {
    return [];
  }
  return JSON.parse(teks);
}

// Menyimpan daftar id resep tersimpan ke penyimpanan HP.
export async function simpanTersimpan(daftarId) {
  await AsyncStorage.setItem(KUNCI_TERSIMPAN, JSON.stringify(daftarId));
}
