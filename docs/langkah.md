# Langkah demi langkah

Kerjakan berurutan. Tiap langkah ada tanda berhasilnya, jadi kalau macet, kalian tahu macetnya di mana.

Alat episode 7 sudah jalan? Langsung ke [jalan pintas](#jalan-pintas-dari-episode-7).

| Langkah | Hasilnya |
|---|---|
| [1. Ambil programnya](#1-ambil-programnya) | kodenya ada di laptop |
| [2. Pasang sensornya](#2-pasang-sensornya) | alatnya punya indra |
| [3. Buat bot](#3-buat-bot) | alatnya punya kotak surat |
| [4. Buat proyek servernya](#4-buat-proyek-servernya) | kodenya ada di Google |
| [5. Simpan kunci dan token](#5-simpan-kunci-dan-token) | rahasianya di server |
| [6. Cari nomor kalian](#6-cari-nomor-kalian) | cuma kalian yang dituruti |
| [7. Buat kartu](#7-buat-kartu) | alatnya punya kartu |
| [8. Buat buku catatannya](#8-buat-buku-catatannya) | bukunya ada di Google Sheets |
| [9. Terbitkan servernya](#9-terbitkan-servernya) | server punya alamat |
| [10. Isi secrets.h dan upload](#10-isi-secretsh-dan-upload) | alat tahu ke mana bertanya |
| [11. Tunggu baris pertama](#11-tunggu-baris-pertama) | **catatan pertama masuk** |
| [12. Buat aturan suhunya](#12-buat-aturan-suhunya) | ada yang bisa diperbaiki |
| [13. Tanya sarannya](#13-tanya-sarannya) | bot membaca bukunya |
| [14. Biarkan sampai besok](#14-biarkan-sampai-besok) | **sarannya datang sendiri** |

## 1. Ambil programnya

1. Di VS Code, tekan `Ctrl+Shift+P`, ketik `Git: Clone`, lalu tekan Enter.
2. Tempel alamat ini, lalu tekan Enter: `https://github.com/hendrieepis/esp32-kipas-saran.git`
3. Pilih folder tempat menyimpannya, lalu klik **Open**.

**Berhasil kalau** di sisi kiri terlihat folder `include`, `server`, dan `src`.

## 2. Pasang sensornya

1. **Cabut kabel USB** dari papan.
2. Punya multimeter? [Tes dulu ketiga kabelnya](kabel.md#cara-mengetesnya). Dua menit di sini bisa menghemat satu jam mencari kesalahan.
3. Sambungkan tiga kabelnya:

    | Kaki DHT11 | Ke ESP32-C6 |
    |---|---|
    | VCC, atau `+` | 3V3 |
    | GND, atau `-` | GND |
    | DATA, `OUT`, atau `S` | pin 6 |

    ![VCC ke 3V3, GND ke GND, DATA ke pin 6](gambar/pasang.svg)

4. Cocokkan sekali lagi dengan **tulisan di modul kalian**, bukan dengan urutan di gambar. Urutan kakinya bisa berbeda.
5. Baru colok lagi USB-nya.

**Kenapa 3V3, bukan 5V?** Pin ESP32-C6 dibuat untuk 3,3 volt. Kalau modulnya diberi 5V, kaki datanya bisa ikut 5V.

**Berhasil kalau** modulnya tidak panas waktu disentuh. Panas? Cabut segera, kemungkinan VCC dan GND tertukar.

## 3. Buat bot

Bot itu akun Telegram khusus untuk alat. Membuatnya cukup dengan mengobrol.

1. Di Telegram, cari **BotFather** yang bercentang biru, lalu kirim `/newbot`.
2. Kirim nama botnya, bebas. Misalnya `Kipas Kamar`.
3. Kirim username-nya. Harus berakhiran `bot`, dan cuma boleh huruf, angka, dan garis bawah. Misalnya `nama_kalian_bot`.
4. BotFather membalas dengan token, bentuknya seperti ini:

        Done! Congratulations on your new bot.
        Use this token to access the HTTP API:
        1234567890:HURUF-DAN-ANGKA-PANJANG

5. Buka bot kalian lewat link `t.me/...` di balasan itu, lalu tekan **Start**.

**Berhasil kalau** obrolan dengan bot kalian terbuka. Botnya belum menjawab, dan itu wajar.

**Ditolak "Sorry, this username is invalid"?** Biasanya karena tanda hubung. `nama-kalian-bot` ditolak, `nama_kalian_bot` boleh.

**Tokennya rahasia.** Yang memegangnya bisa membaca pesan dan membalas atas nama bot kalian. Telanjur tersebar? Kirim `/revoke` ke BotFather, lalu pakai token yang baru.

## 4. Buat proyek servernya

1. Buka [script.google.com](https://script.google.com/), lalu klik **New project**.

    ![Tombol New project](gambar/01-proyek-baru.png)

2. Klik "Untitled project" dan beri nama, misalnya `esp32-ai-telegram`.
3. Hapus semua isi `Code.gs` sampai kosong.

    ![Code.gs yang sudah dikosongkan](gambar/02-kosongkan.png)

4. Tempel semua isi `server/Kode.gs`, lalu tekan `Ctrl+S`.

**Berhasil kalau** tulisan "Unsaved changes" hilang.

## 5. Simpan kunci dan token

1. Klik **Project Settings**, ikon gerigi di sisi kiri.

    ![Menu Project Settings](gambar/03-project-settings.png)

2. Gulir ke paling bawah, sampai **Script Properties**, lalu klik **Add script property**.
3. Isi dua baris. Nama di kolom **Property** harus persis, dan **Value** tanpa tanda kutip:

    | Property | Value |
    |---|---|
    | `DEEPSEEK_API_KEY` | kunci DeepSeek |
    | `TOKEN_BOT` | token dari BotFather |

    ![Mengisi DEEPSEEK_API_KEY dan TOKEN_BOT, isinya ditutup](gambar/04-rahasia.png)

4. Klik **Save script properties** (5).

**Kenapa tidak ditulis di kode?** Kode sering disalin, dibagikan, atau masuk screenshot. Kalau terpisah, rahasianya tidak ikut.

## 6. Cari nomor kalian

Siapa saja bisa mengirim pesan ke bot kalian. Jadi server perlu tahu nomor Telegram kalian, supaya yang lain diabaikan.

1. Klik ikon `< >` untuk kembali ke kode (1). Buka pilihan fungsi di sebelah **Debug**, lalu pilih **lihatPengirim** (2).

    ![Memilih lihatPengirim](gambar/05-lihat-pengirim.png)

2. Klik **Run**.

    ![Tombol Run](gambar/06-run.png)

3. Google meminta izin, jadi klik **Review permissions**, lalu pilih akun kalian.

    ![Tombol Review permissions](gambar/16-izin-review.png)

4. Muncul "Google hasn't verified this app"? Pastikan email yang tertulis email kalian sendiri. Klik **Advanced**, lalu **Go to esp32-ai-telegram (unsafe)**.

    ![Peringatan aplikasi belum diverifikasi, emailnya ditutup](gambar/17-izin-belum.png)

    **Kenapa muncul?** Karena program ini belum didaftarkan ke Google. Aman, karena yang membuat kalian sendiri. Kalau emailnya milik orang lain, jangan dilanjutkan.

5. Ada dua izin yang diminta: **Connect to an external service** untuk menghubungi Telegram dan DeepSeek, dan izin **Google Sheets** untuk buku catatannya. Ada kotak centangnya? Centang dua-duanya. Lalu klik **Continue**.

6. Sekarang kirim `halo` ke bot kalian. Fungsinya menunggu 20 detik. Terlewat? Klik **Run** lagi, lalu kirim lagi.
7. Nomor kalian muncul di **Execution log**, setelah nama kalian. Salin angkanya.

    ![Nomor pengirim di Execution log, ditutup](gambar/10-nomor.png)

    Di log kalian ada dua baris tambahan di atasnya: nama bot, dan tulisan "Menunggu". Pastikan nama botnya benar.

8. Kembali ke **Project Settings**, tambahkan satu baris lagi: `ID_PEMILIK`, isinya angka tadi. Klik **Save script properties**.

    ![Script Properties dengan ID_PEMILIK](gambar/11-id-pemilik.png)

**Berhasil kalau** di Script Properties sekarang ada tiga baris.

**Muncul `telegram 401`?** Tokennya salah salin. Ambil lagi dari BotFather, lalu perbaiki `TOKEN_BOT`.

## 7. Buat kartu

1. Kembali ke kode, pilih fungsi **buatKartu**, lalu klik **Run**.
2. Salin kode panjang setelah `Kartu untuk kamar-adit:`.

    ![Kartu di Execution log, nomornya ditutup](gambar/12-kartu.png)

**Berhasil kalau** kartunya muncul di **Execution log**.

Kartunya telanjur masuk screenshot? Jalankan `buatKartu` sekali lagi. Yang lama langsung tidak berlaku.

## 8. Buat buku catatannya

Alatnya mencatat suhu tiap 5 menit ke Google Sheets. Bukunya dibuat oleh server, sekali saja.

1. Di kode, buka pilihan fungsi di sebelah **Debug**, lalu pilih **buatBuku**. Letaknya di dekat akhir daftar, jadi gulir ke bawah.
2. Klik **Run**. Diminta izin? Ikuti [cara memberi izin Google Sheets](#izin-google-sheets).
3. Link bukunya muncul di **Execution log**. Buka link itu.

    ![Link buku catatan di Execution log, alamatnya ditutup](gambar/19-buku-jadi.png)

**Berhasil kalau** bukunya terbuka, dan baris pertamanya berisi Waktu, Suhu, Lembap, Kipas nyala, Mulai nyala, dan Oleh orang.

**buatBuku tidak ada di daftar?** Biasanya kodenya belum tersimpan. Tekan `Ctrl+S`, tunggu tulisan "Unsaved changes" hilang, lalu muat ulang halamannya dengan `F5`.

### Izin Google Sheets

1. Klik **Review permissions**, lalu pilih akun kalian.

    ![Tombol Review permissions](gambar/16-izin-review.png)

2. Muncul "Google hasn't verified this app"? Klik **Advanced**. Pastikan emailnya email kalian sendiri, lalu klik **Go to esp32-ai-telegram (unsafe)** (1).

    ![Peringatan aplikasi belum diverifikasi, emailnya ditutup](gambar/17-izin-belum.png)

3. Izinnya tertulis **See, edit, create, and delete all your Google Sheets spreadsheets**. Klik **Continue**.

    ![Izin Google Sheets, foto dan emailnya ditutup](gambar/18-izin-sheets.png)

**Kok "semua spreadsheet"?** Memang begitu bunyi izinnya, dan izinnya memang seluas itu. Kode kita cuma membuka satu buku, yaitu yang dibuat `buatBuku`. Kalian bisa memeriksanya sendiri: cari `SpreadsheetApp` di `Kode.gs`. Karena itu, jangan menempel kode dari orang yang tidak kalian percaya ke proyek ini.

Berubah pikiran? Izinnya bisa dicabut di pengaturan akun Google kalian.

## 9. Terbitkan servernya

1. Klik **Deploy**, lalu **New deployment**.

    ![Menu New deployment](gambar/13-new-deployment.png)

2. Klik gerigi di sebelah **Select type** (1), pilih **Web app** (2).
3. **Execute as** diisi **Me** (3), dan **Who has access** diisi **Anyone** (4). Lalu klik **Deploy** (5).

    ![Pengaturan deployment, emailnya ditutup](gambar/14-deploy.png)

4. Salin **Web app URL** yang berakhiran `/exec`, lalu klik **Done**.

    ![Web app URL, alamatnya ditutup](gambar/15-alamat.png)

**Berhasil kalau** kalian punya alamat yang diawali `https://script.google.com/macros/s/`.

**Kenapa Anyone?** ESP32 tidak bisa login Google. Jadi siapa saja boleh mengetuk, tapi yang tidak punya kartu tidak dibukakan.

**Mau membagikan screenshot?** Tutup juga **Deployment ID**, bukan cuma URL-nya. Isinya sama dengan alamat server kalian.

## 10. Isi secrets.h dan upload

1. Di folder `include`, salin `secrets.example.h` menjadi `secrets.h`.
2. Isi kelimanya, tanda kutipnya jangan dihapus:

        #define WIFI_NAMA "Wi-Fi rumah"
        #define WIFI_SANDI "password-nya"
        #define SERVER_URL "https://script.google.com/macros/s/.../exec"
        #define NAMA_ALAT "kamar-adit"
        #define KARTU "kode panjang dari langkah 7"

3. Simpan, sambungkan papannya, lalu **Upload** dari PlatformIO dan buka **Monitor**.
4. Tidak tinggal di zona WIB? Sebelum upload, ubah satu baris di `src/main.cpp`:

        const char ZONA[] = "WIB-7";  // WITA-8 atau WIT-9, sesuai tempat alatnya

    Tandanya memang minus. Itu cara penulisan zona waktu di ESP32, bukan salah ketik.

    `ZONA` di `Kode.gs` juga perlu diganti: `Asia/Makassar` untuk WITA, `Asia/Jayapura` untuk WIT.

**Berhasil kalau** di monitor muncul `Wi-Fi tersambung. Kirim pesan ke bot kalian.`

`NAMA_ALAT` di sini harus sama dengan yang di `Kode.gs`. Token bot dan nomor Telegram kalian **tidak** diisi di sini.

## 11. Tunggu baris pertama

1. Biarkan alatnya menyala sekitar 5 menit.
2. Buka bukunya. Cocokkan jam di baris yang baru dengan jam di HP.

**Berhasil kalau** ada baris baru, dan di monitor muncul `1 catatan tersimpan.`

**Barisnya ada, tapi suhunya kosong?** Sensornya tidak terbaca. [Tes kabelnya dulu](kabel.md).

**Tidak ada baris sama sekali?** Biasanya karena servernya belum diterbitkan ulang. Kerjakan [New version](#terbitkan-new-version).

## 12. Buat aturan suhunya

Sarannya memperbaiki aturan suhu. Jadi aturannya harus ada dulu. Kirim ke bot:

> kalau kamar lebih dari 30 derajat nyalain, kalau sudah 28 matiin

Bot menjawab dengan aturannya. Balas **ya**.

**Berhasil kalau** bot menjawab "Aturan suhu dipakai."

Belum mau membuat aturan? Boleh. Kalau kalian menyuruh kipasnya menyala di 3 hari berbeda, dia bisa mengusulkan aturan pertama kalian.

## 13. Tanya sarannya

> ada saran nggak?

**Berhasil kalau** jawabannya seperti ini:

> Belum ada saran. Catatannya belum cukup, atau aturannya memang sudah pas.

Itu wajar di hari pertama. Menilai aturan butuh catatan **paling sedikit 12 jam**.

## 14. Biarkan sampai besok

Biarkan alatnya menyala. Mulai jam 7 pagi, bukunya dicek sekali.

- Ada yang bisa lebih pas? Sarannya datang sendiri. Balas **ya** atau **tidak**.
- Tidak ada? Dia diam. Itu bukan rusak.

**Mau melihat contohnya sekarang?** Punya Node.js dan kunci DeepSeek? Jalankan ini di laptop. Catatannya tiruan, jadi tidak menyentuh buku kalian:

```bash
DEEPSEEK_API_KEY=... node uji/uji_saran.mjs
```

## Jalan pintas dari episode 7

Kabel dan sensornya tidak berubah. Buku yang lama tetap dipakai.

**Alatnya:**

1. Kerjakan [langkah 1](#1-ambil-programnya).
2. Salin `include/secrets.h` dari folder episode 7 ke folder `include` yang baru. Isinya sama persis.
3. `ZONA` kalian bukan `WIB-7`? Ganti lagi di `src/main.cpp`.
4. **Upload**. Aturan suhu yang lama tetap tersimpan.

**Servernya:**

1. Buka [isi Kode.gs yang baru](https://github.com/hendrieepis/esp32-kipas-saran/blob/main/server/Kode.gs), lalu salin semuanya.
2. Buka proyek kalian di [script.google.com](https://script.google.com/), hapus isi `Code.gs`, tempel kode tadi, lalu tekan `Ctrl+S`.
3. `NAMA_ALAT` kalian bukan `kamar-adit`, atau tidak tinggal di zona WIB? Ganti lagi di bagian atas kode.
4. Pilih fungsi **buatBuku**, lalu klik **Run**. Bukunya tidak dibuat ulang. Cuma ditambah satu judul kolom: **Oleh orang (kali)**.
5. Terbitkan, seperti di bawah ini.

Catatan episode 7 ikut dihitung, jadi kalian tidak mulai dari nol. Kolom barunya terisi mulai sekarang.

Dari episode 6? Caranya sama. Bedanya, `buatBuku` akan [meminta izin](#izin-google-sheets) dan membuat buku yang baru.

### Terbitkan New version

1. Klik **Deploy**, lalu **Manage deployments**.

    ![Menu Manage deployments](gambar/20-manage.png)

2. Klik ikon pensil di kanan atas. Di **Version** pilih **New version**.

    ![Ikon pensil dan pilihan New version, ID dan alamatnya ditutup](gambar/21-new-version.png)

3. Gulir ke bawah. Pastikan **Who has access** tetap **Anyone**, lalu klik **Deploy**.

    ![Who has access berisi Anyone, emailnya ditutup](gambar/22-anyone.png)

4. Muncul "Deployment successfully updated."? Klik **Done**.

    ![Deployment berhasil diperbarui, ID dan alamatnya ditutup](gambar/23-terbit.png)

**Jangan memakai New deployment.** Alamatnya jadi baru, sedangkan alat kalian masih mengetuk alamat yang lama.

Lanjutkan ke [langkah 13](#13-tanya-sarannya).

Gambar 16 sampai 23 digambar ulang dari layar aslinya supaya tajam. Tampilan di layar kalian bisa sedikit berbeda.
