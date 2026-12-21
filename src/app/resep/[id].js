import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { warnaKesulitan } from '@/components/KartuResep';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import { WARNA } from '@/constants/warna';
import { ambilDetailResep, ambilResepSerupa } from '@/lib/api';
import { muatTersimpan, simpanTersimpan } from '@/lib/tersimpan';

export default function DetailResep() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const idNumerik = Number(id);

  const [resep, setResep] = useState(null);
  const [resepSerupa, setResepSerupa] = useState([]);
  const [tersimpan, setTersimpan] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState('');

  async function muatDetail() {
    setMemuat(true);
    setPesanError('');
    try {
      const [data, daftarId] = await Promise.all([
        ambilDetailResep(id),
        muatTersimpan(),
      ]);
      setResep(data);
      setTersimpan(daftarId);

      if (data.tags && data.tags.length > 0) {
        try {
          const serupa = await ambilResepSerupa(data.tags[0]);
          setResepSerupa(serupa.filter((item) => item.id !== data.id));
        } catch {
          setResepSerupa([]);
        }
      } else {
        setResepSerupa([]);
      }
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatDetail();
  }, [id]);

  function ubahTersimpan() {
    let daftarBaru;
    if (tersimpan.includes(idNumerik)) {
      daftarBaru = tersimpan.filter((idResep) => idResep !== idNumerik);
    } else {
      daftarBaru = [...tersimpan, idNumerik];
    }
    setTersimpan(daftarBaru);
    simpanTersimpan(daftarBaru);
  }

  if (memuat) {
    return <LayarMemuat />;
  }

  if (pesanError) {
    return <LayarError pesan={pesanError} onCobaLagi={muatDetail} />;
  }

  const sudahTersimpan = tersimpan.includes(idNumerik);
  const warnaBadge = warnaKesulitan(resep.difficulty);

  return (
    <ScrollView style={styles.layar} contentContainerStyle={styles.isi}>
      <View style={styles.wadahGambar}>
        <Image
          source={{ uri: resep.image }}
          style={styles.gambar}
          resizeMode="cover"
        />
      </View>

      <View style={styles.panel}>
        <View style={styles.barisLabel}>
          <Text style={styles.asal}>{resep.cuisine}</Text>
          <View
            style={[
              styles.labelKesulitan,
              { backgroundColor: warnaBadge.latar },
            ]}
          >
            <Text style={[styles.teksKesulitan, { color: warnaBadge.teks }]}>
              {resep.difficulty}
            </Text>
          </View>
        </View>

        <Text style={styles.nama}>{resep.name}</Text>

        <View style={styles.baris}>
          <Ionicons name="star" size={16} color={WARNA.bintang} />
          <Text style={styles.teksRating}>{resep.rating.toFixed(1)}</Text>
          <Text style={styles.teksRedup}>
            • {resep.reviewCount} ulasan
          </Text>
        </View>

        <Pressable
          style={[
            styles.tombolSimpan,
            sudahTersimpan && styles.tombolSimpanAktif,
          ]}
          onPress={ubahTersimpan}
        >
          <Ionicons
            name={sudahTersimpan ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={sudahTersimpan ? '#FFFFFF' : WARNA.utama}
          />
          <Text
            style={[
              styles.teksTombolSimpan,
              sudahTersimpan && styles.teksTombolSimpanAktif,
            ]}
          >
            {sudahTersimpan ? 'Tersimpan di Favorit' : 'Simpan Resep'}
          </Text>
        </Pressable>

        <View style={styles.kotakRingkasan}>
          <KartuInfo
            ikon="time-outline"
            label="Waktu"
            nilai={`${resep.prepTimeMinutes + resep.cookTimeMinutes} mnt`}
          />
          <KartuInfo
            ikon="people-outline"
            label="Porsi"
            nilai={`${resep.servings} orang`}
          />
          <KartuInfo
            ikon="flame-outline"
            label="Kalori"
            nilai={`${resep.caloriesPerServing} kkal`}
          />
        </View>

        <Text style={styles.subjudul}>Bahan-bahan</Text>
        {resep.ingredients.map((bahan, indeks) => (
          <View key={indeks} style={styles.barisBahan}>
            <View style={styles.titikBahan} />
            <Text style={styles.teksBahan}>{bahan}</Text>
          </View>
        ))}

        <Text style={styles.subjudul}>Langkah Memasak</Text>
        {resep.instructions.map((langkah, indeks) => (
          <View key={indeks} style={styles.barisLangkah}>
            <View style={styles.nomorLangkah}>
              <Text style={styles.teksNomor}>{indeks + 1}</Text>
            </View>
            <Text style={styles.teksLangkah}>{langkah}</Text>
          </View>
        ))}

        {resepSerupa.length > 0 && (
          <>
            <Text style={styles.subjudul}>
              Resep Serupa (#{resep.tags[0]})
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daftarSerupa}
            >
              {resepSerupa.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.kartuSerupa}
                  onPress={() => router.push(`/resep/${item.id}`)}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.gambarSerupa}
                    resizeMode="cover"
                  />
                  <Text style={styles.namaSerupa} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.asalSerupa}>{item.cuisine}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
      </View>
    </ScrollView>
  );
}

// Komponen kecil untuk satu kotak ringkasan informasi resep.
function KartuInfo({ ikon, label, nilai }) {
  return (
    <View style={styles.itemInfo}>
      <Ionicons name={ikon} size={20} color={WARNA.utama} />
      <Text style={styles.nilaiInfo}>{nilai}</Text>
      <Text style={styles.labelInfo}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layar: {
    backgroundColor: WARNA.kartu,
  },
  isi: {
    paddingBottom: 32,
  },
  wadahGambar: {
    backgroundColor: WARNA.latarGambar,
  },
  gambar: {
    width: '100%',
    height: 280,
  },
  panel: {
    backgroundColor: WARNA.kartu,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    padding: 24,
    gap: 10,
  },
  barisLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  asal: {
    backgroundColor: WARNA.utamaMuda,
    color: WARNA.utama,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  labelKesulitan: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  teksKesulitan: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  nama: {
    fontSize: 22,
    fontWeight: 'bold',
    color: WARNA.teks,
  },
  baris: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  teksRating: {
    fontSize: 14,
    fontWeight: 'bold',
    color: WARNA.teks,
  },
  teksRedup: {
    fontSize: 14,
    color: WARNA.teksRedup,
  },
  tombolSimpan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: WARNA.utama,
    backgroundColor: WARNA.utamaMuda,
    marginTop: 4,
  },
  tombolSimpanAktif: {
    backgroundColor: WARNA.utama,
  },
  teksTombolSimpan: {
    fontSize: 14,
    fontWeight: 'bold',
    color: WARNA.utama,
  },
  teksTombolSimpanAktif: {
    color: '#FFFFFF',
  },
  kotakRingkasan: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
  },
  itemInfo: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: WARNA.latar,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 2,
  },
  nilaiInfo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: WARNA.teks,
  },
  labelInfo: {
    fontSize: 12,
    color: WARNA.teksRedup,
  },
  subjudul: {
    fontSize: 16,
    fontWeight: 'bold',
    color: WARNA.teks,
    marginTop: 12,
  },
  barisBahan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  titikBahan: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: WARNA.utama,
  },
  teksBahan: {
    flex: 1,
    fontSize: 14,
    color: WARNA.teks,
    lineHeight: 20,
  },
  barisLangkah: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 4,
  },
  nomorLangkah: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: WARNA.utamaMuda,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  teksNomor: {
    fontSize: 12,
    fontWeight: 'bold',
    color: WARNA.utama,
  },
  teksLangkah: {
    flex: 1,
    fontSize: 14,
    color: WARNA.teks,
    lineHeight: 21,
  },
  daftarSerupa: {
    gap: 12,
    paddingTop: 4,
  },
  kartuSerupa: {
    width: 150,
    backgroundColor: WARNA.latar,
    borderRadius: 14,
    overflow: 'hidden',
  },
  gambarSerupa: {
    width: '100%',
    height: 100,
  },
  namaSerupa: {
    fontSize: 13,
    fontWeight: '600',
    color: WARNA.teks,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  asalSerupa: {
    fontSize: 11,
    color: WARNA.utama,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingTop: 2,
    paddingBottom: 10,
  },
});
