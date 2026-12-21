import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import KartuResep from '@/components/KartuResep';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import TombolFilter from '@/components/TombolFilter';
import { WARNA } from '@/constants/warna';
import { ambilDaftarResep } from '@/lib/api';
import { muatTersimpan, simpanTersimpan } from '@/lib/tersimpan';

const PILIHAN_KESULITAN = ['Semua', 'Easy', 'Medium'];

export default function Beranda() {
  const router = useRouter();
  const [daftarResep, setDaftarResep] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [menyegarkan, setMenyegarkan] = useState(false);
  const [pesanError, setPesanError] = useState('');
  const [tersimpan, setTersimpan] = useState([]);
  const [kataKunci, setKataKunci] = useState('');
  const [hanyaTersimpan, setHanyaTersimpan] = useState(false);
  const [kesulitanAktif, setKesulitanAktif] = useState('Semua');

  async function muatResep() {
    setMemuat(true);
    setPesanError('');
    try {
      const data = await ambilDaftarResep();
      setDaftarResep(data);
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setMemuat(false);
    }
  }

  async function segarkan() {
    setMenyegarkan(true);
    try {
      const data = await ambilDaftarResep();
      setDaftarResep(data);
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setMenyegarkan(false);
    }
  }

  async function muatDaftarTersimpan() {
    const data = await muatTersimpan();
    setTersimpan(data);
  }

  useEffect(() => {
    muatResep();
    muatDaftarTersimpan();
  }, []);

  // Menyinkronkan status bookmark saat kembali dari halaman detail.
  useFocusEffect(
    useCallback(() => {
      muatDaftarTersimpan();
    }, [])
  );

  function ubahTersimpan(id) {
    let daftarBaru;
    if (tersimpan.includes(id)) {
      daftarBaru = tersimpan.filter((idResep) => idResep !== id);
    } else {
      daftarBaru = [...tersimpan, id];
    }
    setTersimpan(daftarBaru);
    simpanTersimpan(daftarBaru);
  }

  if (memuat) {
    return <LayarMemuat />;
  }

  if (pesanError) {
    return <LayarError pesan={pesanError} onCobaLagi={muatResep} />;
  }

  const kata = kataKunci.toLowerCase();
  const resepTampil = daftarResep.filter((resep) => {
    const cocokKata =
      resep.name.toLowerCase().includes(kata) ||
      resep.cuisine.toLowerCase().includes(kata);
    const cocokTersimpan = !hanyaTersimpan || tersimpan.includes(resep.id);
    const cocokKesulitan =
      kesulitanAktif === 'Semua' || resep.difficulty === kesulitanAktif;
    return cocokKata && cocokTersimpan && cocokKesulitan;
  });

  return (
    <View style={styles.layar}>
      <View style={styles.kepala}>
        <Text style={styles.sapaan}>Halo, mau masak apa hari ini? 🍳</Text>
        <Text style={styles.judul}>Temukan resep pilihanmu</Text>

        <View style={styles.kotakCari}>
          <Ionicons name="search" size={20} color={WARNA.teksRedup} />
          <TextInput
            style={styles.inputCari}
            placeholder="Cari nama resep atau asal masakan..."
            placeholderTextColor={WARNA.teksRedup}
            value={kataKunci}
            onChangeText={setKataKunci}
          />
          {kataKunci !== '' && (
            <Pressable onPress={() => setKataKunci('')} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color={WARNA.teksRedup} />
            </Pressable>
          )}
        </View>

        <View style={styles.barisFilter}>
          <TombolFilter
            label="Semua"
            ikon="restaurant-outline"
            aktif={!hanyaTersimpan}
            onTekan={() => setHanyaTersimpan(false)}
          />
          <TombolFilter
            label={`Tersimpan (${tersimpan.length})`}
            ikon="bookmark"
            aktif={hanyaTersimpan}
            onTekan={() => setHanyaTersimpan(true)}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.barisKesulitan}
        >
          {PILIHAN_KESULITAN.map((tingkat) => (
            <Pressable
              key={tingkat}
              style={[
                styles.chipKesulitan,
                kesulitanAktif === tingkat && styles.chipKesulitanAktif,
              ]}
              onPress={() => setKesulitanAktif(tingkat)}
            >
              <Text
                style={[
                  styles.teksChip,
                  kesulitanAktif === tingkat && styles.teksChipAktif,
                ]}
              >
                {tingkat === 'Semua' ? 'Semua Level' : tingkat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.jumlah}>{resepTampil.length} resep ditemukan</Text>
      </View>

      <FlatList
        data={resepTampil}
        keyExtractor={(resep) => resep.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.barisKolom}
        contentContainerStyle={styles.isiDaftar}
        refreshing={menyegarkan}
        onRefresh={segarkan}
        renderItem={({ item }) => (
          <KartuResep
            resep={item}
            tersimpan={tersimpan.includes(item.id)}
            onTekan={() => router.push(`/resep/${item.id}`)}
            onTekanSimpan={() => ubahTersimpan(item.id)}
          />
        )}
        ListEmptyComponent={
          hanyaTersimpan && tersimpan.length === 0 ? (
            <View style={styles.kosong}>
              <Ionicons name="bookmark-outline" size={56} color={WARNA.garis} />
              <Text style={styles.judulKosong}>Belum ada resep tersimpan</Text>
              <Text style={styles.teksKosong}>
                Tekan ikon simpan pada resep untuk menyimpannya di sini.
              </Text>
            </View>
          ) : (
            <View style={styles.kosong}>
              <Ionicons name="search-outline" size={56} color={WARNA.garis} />
              <Text style={styles.judulKosong}>Resep tidak ditemukan</Text>
              <Text style={styles.teksKosong}>
                Coba kata kunci lain, misalnya "pasta" atau "Italian".
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layar: {
    flex: 1,
  },
  kepala: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sapaan: {
    fontSize: 14,
    color: WARNA.teksRedup,
  },
  judul: {
    fontSize: 22,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 4,
    marginBottom: 16,
  },
  kotakCari: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: WARNA.kartu,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARNA.garis,
    paddingHorizontal: 12,
  },
  inputCari: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: WARNA.teks,
  },
  barisFilter: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  barisKesulitan: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  chipKesulitan: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: WARNA.kartu,
    borderWidth: 1,
    borderColor: WARNA.garis,
  },
  chipKesulitanAktif: {
    backgroundColor: WARNA.utamaMuda,
    borderColor: WARNA.utama,
  },
  teksChip: {
    fontSize: 12,
    fontWeight: '600',
    color: WARNA.teksRedup,
  },
  teksChipAktif: {
    color: WARNA.utama,
  },
  jumlah: {
    fontSize: 13,
    color: WARNA.teksRedup,
    marginTop: 12,
    marginBottom: 12,
  },
  isiDaftar: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  barisKolom: {
    justifyContent: 'space-between',
  },
  kosong: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 32,
  },
  judulKosong: {
    fontSize: 16,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 12,
  },
  teksKosong: {
    fontSize: 14,
    color: WARNA.teksRedup,
    textAlign: 'center',
    marginTop: 4,
  },
});
