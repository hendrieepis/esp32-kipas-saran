# Bedah kode server

Semuanya ada di `server/Kode.gs`. Halaman ini membahas yang **baru**: sarannya. Mencatat dan bercerita sudah dibedah di [episode 7](https://hendrieepis.github.io/esp32-buku-catatan/kode-server/).

## 1. Sekali sehari saja

Potongan dari `saranHarian`:

```js
  if (!aturan || !rahasia("BUKU") || jamnya < JAM_SARAN || jamnya >= 21 || simpan.getProperty("SARAN_HARI") === hari) return null;
  simpan.setProperty("SARAN_HARI", hari);  // dicatat dulu, supaya kalau gagal tidak diulang terus
```

Tanda `||` dibaca "atau". Satu saja yang benar, langsung selesai: aturannya jadwal, bukunya belum ada, belum jam 7, sudah malam, atau hari ini sudah.

**Kenapa dicatat dulu, baru dikerjakan?** Alat menghubungi server terus-menerus. Kalau pekerjaannya gagal di tengah dan belum dicatat, dia mengulang tiap kali, dan token kalian ikut habis.

## 2. Usulan pertama: terlalu sering nyala-mati

```js
    const sendiri = r.kali - sehari.reduce((n, b) => n + b.orang, 0);
    if (sendiri >= 10 && nyala - mati < 4)
```

- `r.kali` berapa kali kipas mulai menyala dalam sehari.
- Dikurangi yang dinyalakan **orang**. Kalau kalian sendiri yang bolak-balik menyuruhnya, itu bukan salah aturannya.
- `&&` dibaca "dan": dua-duanya harus benar.

Isi usulannya, dipotong supaya kelihatan intinya:

```js
usulan.push({ nyala, mati: mati - 1, sebab: ..., guna: ... });
```

- `sebab` kalimat **fakta**, dirangkai program dari hasil hitungan.
- `guna` kalimat **cadangan**, dipakai kalau kalimat dari AI ditolak.

## 3. Median untuk kebiasaan

```js
function tengah(angka) {  // median, supaya satu hari yang aneh tidak ikut menarik
  const urut = angka.slice().sort((a, b) => a - b), n = urut.length >> 1;
  return urut.length % 2 ? urut[n] : (urut[n - 1] + urut[n]) / 2;
}
```

- `slice()` menyalin dulu, supaya urutan aslinya tidak berubah.
- `>> 1` membagi dua dan membuang sisanya. Dari 5 angka, `n` jadi 2, yaitu angka ketiga, karena hitungannya mulai dari 0.
- Banyaknya genap? Yang di tengah ada dua, jadi diambil tengah-tengahnya.

Harinya dihitung dengan `Set`, kumpulan yang tidak menerima isi kembar:

```js
  const hari = new Set(orang.map((b) => tanggal(b.waktu))).size;
```

Menyuruh kipas lima kali di hari yang sama tetap dihitung **satu** hari. Kebiasaan baru disebut kebiasaan kalau berulang.

## 4. AI memilih, lalu diperiksa

```js
    const j = JSON.parse(teks), u = usulan[j.pilih - 1];
```

AI cuma menyebut **nomor**. Aturannya diambil dari daftar kita, jadi AI tidak punya jalan untuk mengarang angka suhu.

Syarat supaya kalimatnya dipakai, dipotong bagian awalnya:

```js
j.guna.length <= 110 && !/\d/.test(j.guna)
```

`\d` artinya angka apa saja, dan `!` artinya tidak. Jadi: tidak kepanjangan, dan tidak ada satu angka pun.

Nomornya ngawur, kalimatnya kepanjangan, atau AI-nya tidak menjawab? Sarannya tetap terkirim dengan usulan pertama dan kalimat dari program.

## 5. Yang dikirim ke alat

```js
  return { kipas: "suhu", nyala: pilihan.nyala, mati: pilihan.mati, saran: pilihan.sebab + " " + guna };
```

Bentuknya sama persis dengan waktu kalian membuat aturan sendiri, cuma ditambah `saran`. Karena itu dia lewat jalan yang sama: diperiksa alat, lalu ditanyakan ke kalian. Tidak ada jalan pintas khusus untuk AI.

## Mengubah server

Setelah mengubah `Kode.gs`: **Deploy**, **Manage deployments**, ikon pensil, **New version**, lalu **Deploy**.

Sebelum itu, uji dulu di laptop. Perlu Node.js, tapi tidak perlu internet atau kunci:

```bash
node uji/uji_server.mjs
```

[Lanjut ke kode alatnya](kode-alat.md){ .tombol }
