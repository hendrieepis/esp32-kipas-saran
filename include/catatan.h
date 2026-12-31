// Buku catatan: apa yang terjadi selama 5 menit, diringkas jadi satu baris.
// Tidak menyentuh sensor atau pin, jadi bisa diuji di laptop.
#pragma once
#include <ArduinoJson.h>
#include <math.h>

struct Catatan {
  uint32_t detik = 0;               // kapan ditutup, dihitung sejak alat menyala
  float suhu = NAN, lembap = NAN;   // rata-rata. NAN kalau sensornya tidak terbaca
  uint16_t nyala = 0;               // berapa detik kipas menyala
  uint8_t kali = 0;                 // berapa kali kipas mulai menyala
  uint8_t orang = 0;                // dari itu, berapa kali yang menyalakan orang
};

class Pencatat {
 public:
  // Rata-rata tidak perlu menyimpan semua angka. Cukup jumlahnya dan banyaknya.
  void bacaan(float suhu, float lembap) {
    jumlahSuhu += suhu;
    jumlahLembap += lembap;
    banyak++;
  }
  void lewat(uint32_t milidetik, bool menyala) { if (menyala) nyala += milidetik; }
  void mulaiNyala() { if (kali < 255) kali++; }
  void olehOrang() { if (orang < 255) orang++; }

  // Menutup satu baris, lalu mulai dengan halaman kosong.
  Catatan tutup(uint32_t detik) {
    Catatan c;
    c.detik = detik;
    if (banyak) {
      c.suhu = jumlahSuhu / banyak;
      c.lembap = jumlahLembap / banyak;
    }
    c.nyala = (nyala + 500) / 1000;
    c.kali = kali;
    c.orang = orang;
    *this = Pencatat();
    return c;
  }

 private:
  float jumlahSuhu = 0, jumlahLembap = 0;
  int banyak = 0;
  uint32_t nyala = 0;
  uint8_t kali = 0, orang = 0;
};

// [waktu, suhu, lembap, detik nyala, berapa kali, berapa kali oleh orang]. Tidak terbaca ditulis null.
inline void tulisCatatan(JsonArray daftar, const Catatan &c, uint32_t waktu) {
  JsonArray b = daftar.add<JsonArray>();
  b.add(waktu);
  if (isnan(c.suhu)) { b.add(nullptr); b.add(nullptr); }
  else { b.add(round(c.suhu * 10.0) / 10.0); b.add(round(c.lembap)); }
  b.add(c.nyala);
  b.add(c.kali);
  b.add(c.orang);
}
