# Kalau ada masalah

Buka **Monitor** di PlatformIO dulu. Hampir semua jawabannya ada di sana.

## Sarannya

| Yang terjadi | Artinya, dan yang dilakukan |
|---|---|
| "Belum ada saran. Catatannya belum cukup, atau aturannya memang sudah pas." | wajar di hari pertama. Butuh catatan 12 jam, dan dihitung lagi dari awal tiap kali aturannya diganti |
| Pagi-pagi tidak ada pesan apa-apa | tidak ada yang perlu diubah, atau usulan yang sama sudah dikirim dalam seminggu ini. Tanya saja "ada saran nggak?" |
| "Saranku cuma untuk aturan suhu, dan sekarang yang dipakai jadwal." | buat aturan suhu dulu. Jadwalnya jadi diganti |
| "Buku catatannya belum dibuat. Jalankan buatBuku di Apps Script." | kerjakan [langkah 8](langkah.md#8-buat-buku-catatannya) |
| "Tidak ada aturan yang menunggu jawaban." | sarannya sudah lewat 12 jam, atau alatnya sempat mati. Tanya lagi "ada saran nggak?" |
| "Maaf, tidak paham." untuk "ada saran nggak?" | servernya masih versi lama. [Terbitkan New version](langkah.md#terbitkan-new-version) |
| Kolom "Oleh orang (kali)" kosong terus | program alatnya masih yang lama. Upload yang baru |
| Kolomnya terisi tapi tidak ada judulnya | jalankan `buatBuku` sekali lagi |
| Kalimatnya kaku dan sama terus | kalimat AI ditolak pemeriksa, atau jatah hariannya habis. Angkanya tetap benar |

## Bukunya

| Yang terjadi | Yang dilakukan |
|---|---|
| `buatBuku` tidak ada di daftar fungsi | tekan `Ctrl+S`, tunggu "Unsaved changes" hilang, lalu muat ulang halamannya dengan `F5` |
| Tidak ada baris sama sekali | jalankan `buatBuku`, lalu [terbitkan New version](langkah.md#terbitkan-new-version). Tunggu 5 menit lebih |
| Baris cuma muncul kadang-kadang | lihat monitor. Ada `Interrupt wdt timeout`? Programnya masih memakai library sensor yang lama. Upload yang terbaru |
| Barisnya ada, suhunya kosong | sensornya tidak terbaca. [Tes kabelnya dulu](kabel.md) |
| Jamnya salah beberapa jam | `ZONA` di `Kode.gs` tidak sesuai. Buku yang sudah jadi: buka **File**, **Settings**, lalu ganti **Time zone** |
| Muncul banyak baris sekaligus | wajar, itu catatan yang ditahan waktu internet mati |
| Ada jam yang bolong | listrik alatnya mati, atau internet mati lebih dari sehari |
| Suhunya sama terus | bisa jadi memang begitu. Jepit sensornya dengan jari, lalu tanya suhunya lewat bot |
| Bukunya telanjur dihapus | di **Script Properties**, hapus baris `BUKU`, lalu jalankan `buatBuku` lagi |
| Judul kolomnya berubah | tidak apa-apa, tulis lagi. Yang dibaca server isinya, bukan judulnya |

**Jangan mengubah urutan kolom atau menambah lembar di depan.** Server menulis ke lembar pertama, enam kolom pertama.

Masalah cerita semalam? Lihat [episode 7](https://hendrieepis.github.io/esp32-buku-catatan/masalah/#ceritanya).

## Sensornya

| Yang terjadi | Yang dilakukan |
|---|---|
| "Sensor suhu tidak terbaca." | [tes kabelnya dulu](kabel.md), baru periksa yang lain |
| Modulnya panas waktu disentuh | cabut USB segera. VCC dan GND kemungkinan tertukar |
| Suhunya beda dengan termometer lain | DHT11 bisa meleset sekitar 2 derajat |

## Bot-nya diam saja

| Di monitor | Yang dilakukan |
|---|---|
| `Wi-Fi terputus.`, atau tidak ada tulisan Wi-Fi | cek `WIFI_NAMA` dan `WIFI_SANDI`. Harus Wi-Fi 2,4 GHz |
| `Server tidak menjawab` | cek internet, dan pastikan `SERVER_URL` berakhiran `/exec`. **Who has access** harus **Anyone** |
| `{"galat":"kartu"}` | `KARTU` harus yang terakhir dibuat, dan `NAMA_ALAT` di `secrets.h` harus sama dengan di `Kode.gs` |
| `{"galat":"pemilik"}` | `ID_PEMILIK` belum diisi |
| `{"galat":"server"}` | biasanya `TOKEN_BOT` salah, atau dua alat memakai satu bot |

Masalah aturan suhu? Lihat [episode 6](https://hendrieepis.github.io/esp32-kipas-suhu/masalah/). Voice note? [Episode 5](https://hendrieepis.github.io/esp32-voice-note/masalah/). Jadwal? [Episode 4](https://hendrieepis.github.io/esp32-jadwal-kalimat/masalah/). Kabel USB atau upload? [Episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/masalah/).
