# Kipasku mulai kasih saran

![Pak RT membacakan buku ronda ke warga](gambar/rapat.png)

Aturan suhu itu selama ini kita yang menebak. Nyala di 30, mati di 28. Sudah pas belum? Tidak ada yang tahu, padahal jawabannya ada di [buku catatan](https://hendrieepis.github.io/esp32-buku-catatan/) kipasnya.

Di sini bukunya dibaca sekali sehari. Kalau ada yang bisa lebih pas, kalian mendapat pesan seperti ini:

> **Bot:** Saran: Dalam 24 jam terakhir kipas menyala sendiri 24 kali. Biar kipas nggak terlalu sering nyala-mati dan kamar tetap nyaman.<br>
> Mau diubah jadi begini?<br>
> \- Nyala mulai 30°C<br>
> \- Mati di 27°C<br>
> Sekarang nyala 30°C, mati 28°C.<br>
> Balas ya atau tidak.

Contoh itu dari pengujian dengan **catatan tiruan**. Kalimat keduanya ditulis AI yang asli.

## Idenya: rapat pagi di pos ronda

Tiap pagi buku ronda dibaca, lalu Pak RT menyampaikan **usulan** ke warga. Usulan, bukan perintah. Warga bilang ya, baru aturannya berubah.

| Tugas | Dikerjakan |
|---|---|
| Membaca buku dan menghitung usulannya | program |
| Memilih satu usulan, menulis satu kalimat manfaatnya | AI |
| Memeriksa lagi batas suhunya | alat |
| Memutuskan | **kalian** |

![Blok diagram: buku dibaca, program menghitung usulan, AI memilih, kalian menjawab ya atau tidak](gambar/alur.svg)

## Yang akan kalian pelajari

- mencari pola di data yang sudah kalian kumpulkan,
- memakai median untuk kebiasaan orang,
- membatasi tugas AI supaya tidak bisa [menukar arti angka](cara-kerja.md#kipas-nyala-32-kali),
- membuat perubahan yang selalu menunggu persetujuan.

!!! note "Kapan tidak perlu?"

    Kalau kalian memakai jadwal jam, bukan aturan suhu, sarannya belum berlaku.

[Mulai dari yang disiapkan](persiapan.md){ .tombol }
