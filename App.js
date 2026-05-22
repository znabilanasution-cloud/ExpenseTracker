import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

// ── Data awal contoh transaksi ──────────────────────────────────
const DATA_AWAL = [
  { id: '1', ket: 'Uang Saku',  nominal: 100000, tipe: 'masuk'  },
  { id: '2', ket: 'Beli dimsum', nominal: 10000,  tipe: 'keluar' },
];

// ── Helper format Rupiah ────────────────────────────────────────
const formatRupiah = (angka) =>
  'Rp ' +
  Math.abs(angka)
    .toLocaleString('id-ID', { minimumFractionDigits: 0 });

// ══════════════════════════════════════════════════════════════════
//  KOMPONEN UTAMA
// ══════════════════════════════════════════════════════════════════
export default function App() {
  const [transaksi, setTransaksi] = useState(DATA_AWAL);
  const [deskripsi, setDeskripsi] = useState('');
  const [nominal,   setNominal]   = useState('');
  let nextId = transaksi.length + 1;

  // ── Hitung total saldo ──────────────────────────────────────
  const totalSaldo = transaksi.reduce((acc, t) => {
    return t.tipe === 'masuk' ? acc + t.nominal : acc - t.nominal;
  }, 0);

  // ── Tambah transaksi baru ───────────────────────────────────
  const tambahTransaksi = (tipe) => {
    if (!deskripsi.trim()) {
      Alert.alert('Peringatan', 'Deskripsi tidak boleh kosong!');
      return;
    }
    const nominalAngka = parseFloat(nominal);
    if (!nominal || isNaN(nominalAngka) || nominalAngka <= 0) {
      Alert.alert('Peringatan', 'Masukkan nominal yang valid!');
      return;
    }

    const transaksiBarু = {
      id: String(nextId++),
      ket: deskripsi.trim(),
      nominal: Math.round(nominalAngka),
      tipe,
    };

    setTransaksi((prev) => [transaksiBarু, ...prev]);
    setDeskripsi('');
    setNominal('');
  };

  // ── Render tiap item di FlatList ────────────────────────────
  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      <View
        style={[
          styles.itemIcon,
          item.tipe === 'masuk' ? styles.iconMasuk : styles.iconKeluar,
        ]}
      >
        <Text style={styles.iconText}>
          {item.tipe === 'masuk' ? '↓' : '↑'}
        </Text>
      </View>

      <View style={styles.itemInfo}>
        <Text style={styles.itemKet} numberOfLines={1}>
          {item.ket}
        </Text>
        <Text style={styles.itemTipe}>
          {item.tipe === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}
        </Text>
      </View>

      {/* Nominal: HIJAU untuk masuk, MERAH untuk keluar */}
      <Text
        style={[
          styles.itemNominal,
          item.tipe === 'masuk'
            ? styles.nominalMasuk   // HIJAU
            : styles.nominalKeluar, // MERAH
        ]}
      >
        {item.tipe === 'masuk' ? '+' : '-'} {formatRupiah(item.nominal)}
      </Text>
    </View>
  );

  // ── UI ──────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F0" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={transaksi}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}

          // ── Header: Saldo + Form Input ──────────────────────
          ListHeaderComponent={
            <View>
              {/* SALDO */}
              <View style={styles.saldoCard}>
                <Text style={styles.saldoLabel}>Saldo Saat Ini</Text>
                <Text
                  style={[
                    styles.saldoNominal,
                    totalSaldo > 0
                      ? styles.saldoPositif
                      : totalSaldo < 0
                      ? styles.saldoNegatif
                      : styles.saldoNol,
                  ]}
                >
                  {totalSaldo < 0 ? '-' : ''}{formatRupiah(totalSaldo)}
                </Text>
              </View>

              {/* FORM INPUT */}
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Tambah Transaksi</Text>

                <Text style={styles.inputLabel}>Deskripsi</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: Beli Makan, Uang Bulanan"
                  placeholderTextColor="#AAAAAA"
                  value={deskripsi}
                  onChangeText={setDeskripsi}
                  maxLength={60}
                />

                <Text style={styles.inputLabel}>Nominal (Rp)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: 50000"
                  placeholderTextColor="#AAAAAA"
                  value={nominal}
                  onChangeText={setNominal}
                  keyboardType="numeric"
                />

                {/* 2 TOMBOL */}
                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnMasuk]}
                    onPress={() => tambahTransaksi('masuk')}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.btnMasukText}>↓  Pemasukan</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnKeluar]}
                    onPress={() => tambahTransaksi('keluar')}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.btnKeluarText}>↑  Pengeluaran</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* JUDUL RIWAYAT */}
              <View style={styles.riwayatHeader}>
                <Text style={styles.riwayatTitle}>Riwayat Transaksi</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {transaksi.length} transaksi
                  </Text>
                </View>
              </View>
            </View>
          }

          // ── Empty state ─────────────────────────────────────
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                Belum ada transaksi.{'\n'}Yuk mulai catat!
              </Text>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════════
//  STYLES
// ══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },

  // List
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },

  // ── Saldo Card ──────────────────────────────────────────────
  saldoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#E0E0D8',
  },
  saldoLabel: {
    fontSize: 12,
    color: '#999999',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  saldoNominal: {
    fontSize: 34,
    fontWeight: '600',
  },
  saldoPositif: { color: '#2E7D32' },   // hijau gelap
  saldoNegatif: { color: '#C62828' },   // merah gelap
  saldoNol:     { color: '#333333' },

  // ── Form Card ───────────────────────────────────────────────
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 0.5,
    borderColor: '#E0E0D8',
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F5F5F0',
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#DDDDDD',
    padding: 10,
    fontSize: 14,
    color: '#222222',
    marginBottom: 10,
  },

  // Tombol
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 0.5,
  },
  btnMasuk: {
    backgroundColor: '#E8F5E9',
    borderColor: '#A5D6A7',
  },
  btnKeluar: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FFCDD2',
  },
  btnMasukText: {
    color: '#2E7D32',
    fontWeight: '600',
    fontSize: 13,
  },
  btnKeluarText: {
    color: '#C62828',
    fontWeight: '600',
    fontSize: 13,
  },

  // ── Riwayat Header ──────────────────────────────────────────
  riwayatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  riwayatTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
  },
  badge: {
    backgroundColor: '#EFEFEA',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 0.5,
    borderColor: '#E0E0D8',
  },
  badgeText: {
    fontSize: 11,
    color: '#888888',
  },

  // ── Item Transaksi ──────────────────────────────────────────
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#E0E0D8',
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconMasuk:  { backgroundColor: '#E8F5E9' },
  iconKeluar: { backgroundColor: '#FFEBEE' },
  iconText: {
    fontSize: 18,
    fontWeight: '600',
  },
  itemInfo: {
    flex: 1,
  },
  itemKet: {
    fontSize: 14,
    fontWeight: '500',
    color: '#222222',
  },
  itemTipe: {
    fontSize: 11,
    color: '#AAAAAA',
    marginTop: 2,
  },
  itemNominal: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Warna nominal — HIJAU & MERAH (requirement utama)
  nominalMasuk:  { color: '#2E7D32' }, // HIJAU
  nominalKeluar: { color: '#C62828' }, // MERAH

  // ── Empty State ─────────────────────────────────────────────
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: '#BBBBBB',
    textAlign: 'center',
    lineHeight: 22,
  },
});