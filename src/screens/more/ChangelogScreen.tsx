import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { NeoCard } from '../../components/common/NeoCard';

type ChangelogEntry = {
  version: string;
  changes: string[];
};

// Full release history, newest first. The top entry is the current version.
const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.7.1',
    changes: [
      'Geser transaksi di daftar: geser ke KIRI untuk langsung Edit, geser ke KANAN untuk Hapus (tetap ada konfirmasi sebelum terhapus) — tidak perlu membuka detail dulu. Ketuk transaksi seperti biasa untuk melihat detail.',
      'Kolom pencarian kategori di form catat transaksi: ketik nama kategori untuk menyaring daftarnya, tidak perlu scroll panjang lagi.',
      'Perbaikan tampilan: tombol tambah kategori kini berupa tombol bulat "+" dan nama kategori terpilih tidak lagi tertimpa tulisan lain saat bagian kategori tertutup.',
    ],
  },
  {
    version: '1.7.0',
    changes: [
      'Perbaikan: halaman Detail Transaksi kini langsung menampilkan nominal TERBARU setelah transaksi diedit — sebelumnya angka lama yang tetap tampil sampai halaman dibuka ulang.',
      'Perbaikan: nominal transaksi kini selalu dibulatkan ke rupiah penuh saat disimpan, jadi tidak ada lagi selisih Rp 1 karena sisa pecahan angka.',
      'Bagian Kategori di form catat transaksi kini bisa dibuka-tutup seperti Sugesti Catatan, dan bawaan awalnya TERTUTUP — nama kategori yang terpilih tetap terlihat di judul bagiannya.',
      'Sugesti Catatan kini bawaan awalnya juga TERTUTUP, jadi form catat transaksi lebih pendek dan tidak perlu scroll panjang.',
      'Pencarian di tab Transaksi kini mencari ke SEMUA periode selama kamu mengetik (tidak lagi terbatas minggu ini), jadi transaksi lama pun mudah ditemukan.',
    ],
  },
  {
    version: '1.6.0',
    changes: [
      'Tekan lama sugesti keterangan untuk MENGEDIT atau MENGHAPUS sugesti itu — keterangan salah ketik kini bisa dibetulkan atau dibuang.',
      'Pulihkan Backup: file Full Backup JSON SUFIKER+ kini bisa dimasukkan kembali lewat menu Ekspor Data. Isi backup juga dilengkapi (transaksi berulang, target tabungan, pintasan, & sugesti catatan ikut ter-backup).',
      'Pengingat catat keuangan bisa diatur sendiri di Pengaturan: tentukan jam pengingat dan berapa kali sehari (1–3 kali). Pengaturan tersimpan dan tidak lagi kembali ke bawaan pukul 20:00 setiap aplikasi dibuka.',
    ],
  },
  {
    version: '1.5.3',
    changes: [
      'Sugesti keterangan kini bisa dibuka-tutup: ketuk judul "Sugesti Catatan" untuk melipat atau membuka daftar sugesti sesuai kebutuhan.',
    ],
  },
  {
    version: '1.5.2',
    changes: [
      'Sugesti keterangan yang sama kini digabung menjadi satu — tidak ada lagi sugesti dobel karena beda huruf besar/kecil atau spasi.',
      'Sugesti keterangan kini tampil menurun ke bawah: semua sugesti langsung terlihat tanpa perlu scroll ke samping.',
    ],
  },
  {
    version: '1.5.1',
    changes: [
      'Changelog / Riwayat Versi kini tersedia di menu Lainnya — lihat versi SUFIKER+ saat ini dan semua pembaruan dari versi awal.',
      'Sugesti keterangan transaksi kini tersimpan PERMANEN: semua keterangan yang pernah disimpan tetap muncul sebagai sugesti dan tidak lagi tergantikan oleh keterangan baru.',
    ],
  },
  {
    version: '1.5.0',
    changes: [
      'Upgrade Expo SDK 58 (dari SDK 57) untuk kompatibilitas Expo Go terbaru.',
      'Splash screen baru dengan nama aplikasi & kreator.',
      'Sugesti catatan dinamis saat menambah transaksi.',
      'Grafik donat interaktif — ketuk irisan untuk melihat detail kategori di tengah grafik.',
      'Pemilih kategori berbentuk dropdown dengan pencarian.',
      'Filter rentang tanggal kustom dengan kalender interaktif dan preset cepat.',
      'Performa startup lebih cepat dan perbaikan stabilitas database.',
    ],
  },
  {
    version: '1.4.0',
    changes: [
      'Toggle grafik pemasukan / pengeluaran.',
      'Layar Analitik & Tren khusus.',
      'Target Tabungan (Savings Goals) dengan kalkulator.',
      'Skor kesehatan finansial.',
      'Tambah transaksi cepat 1 ketuk.',
      'Opsi sembunyikan saldo.',
      'Audit kontras mode gelap menyeluruh.',
    ],
  },
  {
    version: '1.3.0',
    changes: [
      'Kalkulator universal di semua kolom nominal.',
      'Transaksi harian tampil ringkas dalam 1 kartu.',
      'Bilah filter didesain ulang.',
      'Akses Pengaturan lewat ikon roda gigi di bagian atas.',
    ],
  },
  {
    version: '1.2.0',
    changes: [
      'Kategori dideduplikasi.',
      '250+ ikon kategori.',
      'Layar utama reaktif mengikuti data terbaru.',
      'Pengelompokan transaksi per periode dengan total bersih.',
    ],
  },
  {
    version: '1.1.0',
    changes: [
      'Money+ iOS Finance Tracker dengan desain Neo-Brutalism.',
    ],
  },
  {
    version: '1.0.0',
    changes: [
      'Rilis perdana SUFIKER+ (Sugarzy Finance Tracker).',
    ],
  },
];

export const ChangelogScreen: React.FC = () => {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation<any>();
  const currentVersion = Constants.expoConfig?.version ?? CHANGELOG[0].version;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {language === 'id' ? 'CHANGELOG' : 'CHANGELOG'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Current version banner */}
        <NeoCard backgroundColor={theme.colors.cardSecondary} style={styles.currentCard}>
          <View style={styles.currentBadge}>
            <Ionicons name="rocket" size={22} color="#121212" />
          </View>
          <Text style={[styles.currentTitle, { color: theme.colors.text }]}>
            SUFIKER+ v{currentVersion}
          </Text>
          <Text style={[styles.currentSub, { color: theme.colors.textMuted }]}>
            {language === 'id'
              ? 'Versi yang sedang kamu pakai saat ini'
              : 'The version you are currently running'}
          </Text>
        </NeoCard>

        {CHANGELOG.map((entry, idx) => (
          <NeoCard key={entry.version} style={styles.versionCard}>
            <View style={styles.versionHeader}>
              <View
                style={[
                  styles.versionChip,
                  {
                    backgroundColor: idx === 0 ? theme.colors.primary : theme.colors.cardSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text style={styles.versionChipText}>v{entry.version}</Text>
              </View>
              {idx === 0 && (
                <Text style={[styles.latestLabel, { color: theme.colors.textMuted }]}>
                  {language === 'id' ? 'TERBARU' : 'LATEST'}
                </Text>
              )}
            </View>
            {entry.changes.map((change, i) => (
              <View key={i} style={styles.changeRow}>
                <Text style={[styles.bullet, { color: theme.colors.textMuted }]}>•</Text>
                <Text style={[styles.changeText, { color: theme.colors.text }]}>{change}</Text>
              </View>
            ))}
          </NeoCard>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  currentCard: {
    alignItems: 'center',
    padding: 18,
    marginBottom: 14,
  },
  currentBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#FFE600',
    borderWidth: 2,
    borderColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  currentTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  currentSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  versionCard: {
    padding: 14,
    marginBottom: 10,
  },
  versionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  versionChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  versionChipText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#121212',
  },
  latestLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginLeft: 8,
  },
  changeRow: {
    flexDirection: 'row',
    marginTop: 3,
  },
  bullet: {
    fontSize: 12,
    fontWeight: '700',
    marginRight: 6,
    lineHeight: 17,
  },
  changeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
});
