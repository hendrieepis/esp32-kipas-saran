# Kipas yang memberi saran: ESP32-C6 + Google Sheets + Telegram + AI

![Pak RT membacakan buku ronda ke warga](docs/gambar/rapat.png)

Sekali sehari, mulai jam 7 pagi, server membaca buku catatan kipas. Kalau aturan suhunya bisa lebih pas, dia mengirim usulan ke Telegram. Program yang menghitung, AI yang memilih, dan **kalian yang memutuskan** dengan "ya" atau "tidak".

**Tutorial lengkap: https://hendrieepis.github.io/esp32-kipas-saran/**

![Blok diagram cara kerja](docs/gambar/alur.svg)

## Cara singkat

1. **Sudah punya [episode 7](https://github.com/hendrieepis/esp32-buku-catatan)?** Kabelnya tetap. Salin `include/secrets.h` yang lama, upload program ini, ganti isi `Code.gs` dengan `server/Kode.gs`, jalankan `buatBuku` sekali lagi, lalu terbitkan **New version**. [Rinciannya](https://hendrieepis.github.io/esp32-kipas-saran/langkah/#jalan-pintas-dari-episode-7).
2. **Baru mulai di sini?** Ikuti [langkah demi langkah](https://hendrieepis.github.io/esp32-kipas-saran/langkah/).

Tidak ada yang perlu diubah? Dia diam, dan token AI tidak terpakai.

**Jangan dipakai untuk kompor atau pemanas.**

## Uji di laptop

```bash
node uji/uji_server.mjs                              # tanpa internet, tanpa kunci
DEEPSEEK_API_KEY=... node uji/uji_kalimat.mjs        # tiap kalimat 5 kali
DEEPSEEK_API_KEY=... node uji/uji_saran.mjs          # saran dari catatan tiruan
```

Video: [episode 8 seri ESP32 + AI](https://youtu.be/EmFRVJ7HwFs). Lanjutan dari [esp32-buku-catatan](https://github.com/hendrieepis/esp32-buku-catatan). Lisensi: [MIT](LICENSE).
