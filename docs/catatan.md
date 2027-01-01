# Catatan

## Yang masih harus dijaga

- **Ini saran dari teman, bukan ahli.** Yang dilihat cuma suhu dan kebiasaan. Dia tidak tahu kalian sedang masuk angin.
- **DHT11 bisa meleset sekitar 2 derajat**, sedangkan sarannya menggeser angka 1 derajat. Rasakan sendiri, cocok atau tidak.
- **Cuma untuk aturan suhu**, belum untuk jadwal.
- **AI tetap bisa keliru** memilih usulan atau menulis kalimat yang aneh. Tapi angkanya dari program, dan yang memutuskan kalian.
- **Listrik alat mati, draf dan catatan yang belum disetor hilang.** Aturannya tetap tersimpan.
- **Jangan untuk kompor atau pemanas.**
- **Proyek Apps Script dan bukunya jangan dibagikan.** Yang bisa mengedit proyeknya bisa membaca kunci dan tokennya.

## Sudah dicoba?

| Yang dicoba | Hasilnya |
|---|---|
| Saran datang, dijawab "ya", lalu kipas mengikuti aturan baru | berhasil di papan, dengan server, Telegram, catatan, dan suhu tiruan |
| Draf kedaluwarsa | berhasil di papan, dengan batas yang dipendekkan jadi 12 detik |
| Memasang di server Google asli yang sudah berisi episode 8 | berhasil, "ada saran nggak" dijawab "Belum ada saran" |
| 75 kalimat ke AI asli, masing-masing 5 kali | benar semua di pengujian terakhir. AI tetap bisa salah |
| 4 keadaan ke AI asli dengan catatan tiruan, masing-masing 5 kali | usulannya benar semua, dan tidak ada angka di kalimat AI |
| Saran dari catatan asli | belum dicatat |
| Saran dari kebiasaan 3 hari di alat asli | belum dicatat |
| Tantangan | diuji di laptop, belum di server Google asli |

## Rujukan

- [SpreadsheetApp](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app)
- [RelayAman](https://github.com/hendrieepis/RelayAman)
- [Dokumentasi DeepSeek](https://api-docs.deepseek.com/)

Videonya: [episode 9 seri ESP32 + AI](https://youtu.be/SdH8Mn7PvUg). Ini lanjutan dari [episode 8, kipas yang punya buku catatan](https://hendrieepis.github.io/esp32-buku-catatan/).
