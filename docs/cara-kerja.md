# Cara kerjanya

Alatnya tetap mencatat satu baris tiap 5 menit, seperti di [episode 8](https://hendrieepis.github.io/esp32-buku-catatan/cara-kerja/). Yang baru: bukunya sekarang **dibaca**, bukan cuma ditulis.

## Apa yang dicari di buku?

Cuma tiga hal, dan semuanya dihitung program.

| Yang ditemukan | Syaratnya | Usulannya |
|---|---|---|
| Terlalu sering nyala-mati | menyala sendiri 10 kali atau lebih dalam sehari, dan jarak dua angkanya di bawah 4 derajat | angka mati turun 1 derajat |
| Tidak pernah berhenti | menyala 95% dari waktunya, dan suhu paling dinginnya masih di atas angka mati | angka mati dinaikkan ke suhu yang bisa tercapai |
| Kebiasaan kalian | kalian menyuruh kipas menyala di 3 hari atau lebih dalam seminggu | menyala sendiri di suhu itu |

Dua yang pertama butuh catatan paling sedikit 12 jam dari sehari terakhir. Usulan di luar 15 sampai 45 derajat dibuang.

**Kenapa jarak dua angka penting?** Nyala di 30 dan mati di 29 berarti kipas cukup menurunkan suhu 1 derajat, lalu mati. Sebentar kemudian panas lagi, nyala lagi. Kalau matinya di 27, tiap putarannya lebih panjang.

## Kebiasaan dihitung dengan median

Misalnya kalian menyalakan kipas lima kali, di suhu 29, 29, 30, 29, lalu sekali 40 karena sensornya kena matahari.

| | Hasilnya |
|---|---|
| Rata-rata | (29 + 29 + 30 + 29 + 40) : 5 = **31,4** |
| Median | diurutkan jadi 29, 29, **29**, 30, 40. Yang di tengah **29** |

Satu hari yang aneh tidak ikut mengubah aturan kalian. Di episode 8 kita memilih rata-rata karena angkanya banyak dan alatnya cukup mengingat dua. Di sini angkanya sedikit dan sudah tersimpan di buku, jadi median lebih cocok. [Bandingannya di sini](https://hendrieepis.github.io/esp32-buku-catatan/rata-rata/).

## Kipas nyala 32 kali?

Awalnya AI kami beri kebebasan menulis alasannya sendiri. Waktu diuji dengan catatan tiruan, jawabannya begini:

> Kipas nyala 32 kali dan mati 31 kali, jadi hampir terus menyala.

Kelihatannya meyakinkan. Padahal usulannya **nyala di 32°C, mati di 31°C**. Itu derajat, bukan berapa kali.

[Pemeriksa angka dari episode 8](https://hendrieepis.github.io/esp32-buku-catatan/kode-server/#5-penjaga-angka) pun meloloskannya, karena angka 32 dan 31 memang ada di bahannya. Yang tertukar artinya.

Jadi tugas AI dipersempit:

| Isi pesan | Ditulis |
|---|---|
| "Dalam 24 jam terakhir kipas menyala sendiri 24 kali." | program |
| "Biar kipas nggak terlalu sering nyala-mati dan kamar tetap nyaman." | AI, tanpa angka |
| Aturan yang baru dan yang sekarang | program |

**Pelajarannya:** daripada menambah pemeriksa terus, sering kali lebih aman memperkecil bagian yang boleh ditulis AI.

## Kapan sarannya datang?

- **Sendiri:** sekali sehari, dicek mulai jam 7 pagi. Usulan yang sama tidak diulang sebelum seminggu.
- **Ditanya:** "ada saran nggak?" dijawab kapan saja, walaupun usulannya pernah kalian tolak.
- **Ditahan dulu** kalau masih ada pertanyaan yang belum kalian jawab.

Belum dijawab? Aturan lama tetap jalan. Lewat 12 jam, usulannya dianggap tidak jadi.

Kalau aturannya kalian ganti, catatan sebelum itu tidak dipakai lagi untuk menilai. Aturan baru tidak adil kalau dinilai dari catatan aturan lama.

## Mana yang memakai token?

| Kejadian | Memakai token AI? |
|---|---|
| Mencatat, dan membaca buku tiap pagi | tidak |
| Tidak ada yang perlu disarankan | tidak |
| Ada saran | ya, sekali |
| Bertanya "ada saran nggak?" | ya, sekali untuk memahami, sekali lagi kalau memang ada saran |
| Menjawab "ya" atau "tidak" | tidak |

[Bedah kode servernya](kode-server.md){ .tombol }
