# Tantangan

Dari yang paling mudah. Semuanya di `server/Kode.gs`, jadi jangan lupa [New version](langkah.md#terbitkan-new-version).

## 1. Ganti jamnya

Buat sarannya datang setelah Magrib, atau matikan saran hariannya sama sekali.

<details markdown="1">
<summary>Lihat jawabannya</summary>

```js
const JAM_SARAN = 18;
```

Isi `24` kalau tidak mau ada saran harian. Bertanya "ada saran nggak?" tetap bisa.

Kenapa tidak bisa jam 22? Karena ada `jamnya >= 21` di `saranHarian`, supaya kalian tidak dibangunkan.

</details>

## 2. Lebih peka

Sekarang disebut "terlalu sering" kalau menyala sendiri 10 kali sehari. Buat jadi 6 kali.

<details markdown="1">
<summary>Lihat jawabannya</summary>

Di `cariUsulan`:

```js
    if (sendiri >= 6 && nyala - mati < 4)
```

Makin kecil angkanya, makin cerewet kipasnya. Batasnya memang selera.

</details>

## 3. Jawaban yang lebih jelas

"Catatannya belum cukup, atau aturannya memang sudah pas." Yang mana? Buat botnya menyebut sudah berapa jam catatannya.

Petunjuk: satu baris mewakili `JARAK_CATAT` menit.

<details markdown="1">
<summary>Lihat jawabannya</summary>

Di `saranDiminta`, ganti baris `return` yang terakhir:

```js
  if (usulan.length) return sarankan(usulan, true);
  const jam = Math.floor(bacaBuku().filter((b) => b.waktu > Date.now() - SEHARI).length * JARAK_CATAT / 60);
  return bilang(jam < 12 ? "Catatannya baru " + jam + " jam, perlu 12 jam." : "Belum ada saran. Aturannya kelihatan sudah pas.");
```

</details>

**Yang masih kurang:** kalau aturannya baru diganti, catatan sebelum itu tidak dihitung. Jadi botnya bisa bilang "sudah pas" padahal sedang mulai dari awal. Bisa kalian perbaiki? Lihat `sejak` di `cariUsulan`.
