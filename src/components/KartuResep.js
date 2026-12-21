import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARNA } from '@/constants/warna';

// Menentukan warna label berdasarkan tingkat kesulitan resep.
export function warnaKesulitan(difficulty) {
  if (difficulty === 'Easy') {
    return { latar: '#DCFCE7', teks: '#15803D' };
  }
  if (difficulty === 'Medium') {
    return { latar: '#FEF3C7', teks: '#B45309' };
  }
  return { latar: '#FEE2E2', teks: '#B91C1C' };
}

export default function KartuResep({
  resep,
  tersimpan,
  onTekan,
  onTekanSimpan,
}) {
  const totalWaktu = resep.prepTimeMinutes + resep.cookTimeMinutes;
  const warnaBadge = warnaKesulitan(resep.difficulty);

  return (
    <Pressable style={styles.kartu} onPress={onTekan}>
      <View style={styles.wadahGambar}>
        <Image
          source={{ uri: resep.image }}
          style={styles.gambar}
          resizeMode="cover"
        />
        <Pressable
          style={styles.tombolSimpan}
          onPress={onTekanSimpan}
          hitSlop={8}
        >
          <Ionicons
            name={tersimpan ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={tersimpan ? WARNA.utama : WARNA.teksRedup}
          />
        </Pressable>
        <View
          style={[styles.labelKesulitan, { backgroundColor: warnaBadge.latar }]}
        >
          <Text style={[styles.teksKesulitan, { color: warnaBadge.teks }]}>
            {resep.difficulty}
          </Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.asal} numberOfLines={1}>
          {resep.cuisine}
        </Text>
        <Text style={styles.nama} numberOfLines={2}>
          {resep.name}
        </Text>
        <View style={styles.baris}>
          <View style={styles.ikonTeks}>
            <Ionicons name="time-outline" size={13} color={WARNA.teksRedup} />
            <Text style={styles.teksInfo}>{totalWaktu} menit</Text>
          </View>
          <View style={styles.ikonTeks}>
            <Ionicons name="star" size={13} color={WARNA.bintang} />
            <Text style={styles.teksInfo}>{resep.rating.toFixed(1)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kartu: {
    width: '48%',
    backgroundColor: WARNA.kartu,
    borderRadius: 16,
    marginBottom: 16,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
  },
  wadahGambar: {
    position: 'relative',
    backgroundColor: WARNA.latarGambar,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  gambar: {
    width: '100%',
    aspectRatio: 1,
  },
  tombolSimpan: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: WARNA.kartu,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.14)',
  },
  labelKesulitan: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  teksKesulitan: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  info: {
    padding: 12,
    gap: 4,
  },
  asal: {
    fontSize: 11,
    fontWeight: 'bold',
    color: WARNA.utama,
    textTransform: 'uppercase',
  },
  nama: {
    fontSize: 14,
    fontWeight: '600',
    color: WARNA.teks,
    lineHeight: 18,
    minHeight: 36,
  },
  baris: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  ikonTeks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  teksInfo: {
    fontSize: 12,
    color: WARNA.teksRedup,
  },
});
