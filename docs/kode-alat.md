# Bedah kode alat

Alatnya berubah sedikit. Dia cuma memberi tahu server keadaannya, dan menahan usulan sampai kalian menjawab. Bagian lain sama dengan [episode 7](https://hendrieepis.github.io/esp32-buku-catatan/kode-alat/).

| File | Yang baru |
|---|---|
| `include/catatan.h` | menghitung berapa kali kipas dinyalakan orang |
| `include/perintah.h` | menerima kalimat saran dari server |
| `src/main.cpp` | mengirim aturan yang dipakai, dan menahan draf |

## 1. Siapa yang menyalakan?

```cpp
void dinyalakanOrang(unsigned long detik) {
  if (!menyala) buku.olehOrang();  // kebiasaan orangnya ikut dicatat
  nyalakan(detik);
}
```

Dipanggil waktu kalian menyuruh lewat Telegram atau menekan tombol BOOT. Kalau kipasnya sudah menyala, tidak dihitung lagi. Kipas yang menyala karena aturan suhu atau jadwal tidak lewat sini.

## 2. Memberi tahu server

```cpp
  if (!jadwal.jumlah) {  // server perlu tahu aturan sekarang, supaya bisa memberi saran
    JsonArray a = req["aturan"].to<JsonArray>();
    if (aturan.nyala) { a.add(aturan.nyala); a.add(aturan.mati); }
  }
  if (adaDraf()) req["menunggu"] = true;  // masih ada pertanyaan, jangan ditimpa saran
```

Kenapa `menunggu` penting? Bayangkan bot baru bertanya "Jadwalnya begini?", lalu tiba-tiba saran datang. Kalian membalas "ya". Ya untuk yang mana? Jadi selama masih ada pertanyaan, sarannya ditahan.

## 3. Disimpan dulu, belum dipakai

Potongan dari `jalankan`:

```cpp
    case SUHU:
      draf = p;
```

Aturan baru masuk ke `draf`, bukan ke `aturan`. Kipas masih mengikuti yang lama. Baru di sini dia dipakai:

```cpp
      pakaiAturan(menunggu.jadwal, menunggu.suhu);
```

Baris itu ada di bawah `case YA`, jadi cuma jalan kalau kalian menjawab ya. Sebelum sampai ke `draf` pun, `periksa()` sudah menolak aturan di luar 15 sampai 45 derajat.

## 4. Draf bisa kedaluwarsa

```cpp
const uint32_t DRAF_BASI = 12 * 3600;  // detik. Tidak dijawab selama ini berarti tidak jadi
bool adaDraf() { return draf.aksi != TOLAK && umurAlat() - drafSejak < DRAF_BASI; }
```

`12 * 3600` itu 12 jam dalam detik. Tanpa batas ini, "ya" yang kalian ketik tiga hari lagi untuk hal lain bisa menyetujui saran yang sudah kalian lupakan.

## 5. Kejadian nyata: sarannya batal sendiri

Waktu diuji di papan, sarannya datang bersamaan dengan pertanyaan "suhu kamarku berapa?". Suhunya dijawab. Lalu "ya" dibalas untuk sarannya, dan jawabannya:

> Tidak ada aturan yang menunggu jawaban.

Penyebabnya, dulu **setiap** pesan menghapus draf, termasuk pertanyaan soal suhu. Sekarang:

```cpp
  // Bertanya atau menyuruh kipas tidak membatalkan pertanyaan yang belum dijawab
  bool biasa = p.aksi == CEK || p.aksi == LIHAT || p.aksi == NYALA || p.aksi == MATI;
  if (!biasa) draf = Perintah();
```

`==` bertanya "apakah sama?". Kalau pesannya cuma bertanya atau menyuruh kipas, drafnya dibiarkan.

**Pelajarannya:** di laptop semua ujinya lolos, karena pesannya diuji satu per satu. Di alat sungguhan, pesan bisa datang berdekatan. Jadi jangan berhenti di laptop.

[Tes kabel jumper](kabel.md){ .tombol }
