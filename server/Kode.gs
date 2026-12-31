// Tempel di script.google.com. Rahasianya TIDAK ditulis di sini, tapi di
// Project Settings, Script Properties:
//   DEEPSEEK_API_KEY  kunci AI
//   TOKEN_BOT         dari BotFather
//   ID_PEMILIK        nomor kalian, dari lihatPengirim
// Lalu jalankan buatBuku sekali, untuk membuat buku catatannya di Google Sheets.
const NAMA_ALAT = "kamar-adit";    // dipakai buatKartu dan cabutKartu
const JATAH_HARIAN = 50;           // kalimat per alat per hari
const LAMA_TUNGGU = 20;            // detik, menunggu pesan baru
const UMUR_PESAN = 120;            // detik, lebih tua dari ini dibuang
const ZONA = "Asia/Jakarta";       // WITA: Asia/Makassar, WIT: Asia/Jayapura
const JARAK_CATAT = 5;             // menit per baris catatan, sama dengan di alat
const JAM_SARAN = 7;               // saran harian dicari sekali, mulai jam ini. 24 berarti tidak pernah
const LAMA_SUARA = 30;             // detik, voice note yang lebih panjang ditolak

const ATURAN = `Kamu mengatur satu kipas di kamar. Terjemahkan kalimat pengguna menjadi satu JSON.

Sekarang juga:
{"kipas":"nyala","menit":60} menit 1 sampai 480, 60 kalau lamanya tidak disebut. Gerah, panas, atau sumuk berarti nyala.
{"kipas":"mati"} termasuk kalau sudah dingin, orangnya pergi, atau "kalau masih nyala, matikan".
{"kipas":"cek"} kalau cuma bertanya keadaan kipas atau kamar, misalnya masih nyala, sisa berapa lama, atau suhunya berapa.

Jadwal yang berulang (tiap, setiap, hari kerja, akhir pekan, atau nama hari):
{"kipas":"jadwal","isi":[{"hari":[1,2,3,4,5,6,7],"mulai":"22:00","selesai":"04:30"}]}
- hari: 1 Senin, 2 Selasa, 3 Rabu, 4 Kamis, 5 Jumat, 6 Sabtu, 7 Minggu. Yang dipakai hari waktu kipas MULAI menyala.
- Malam Minggu berarti Sabtu malam, jadi 6. Malam Senin berarti Minggu malam, jadi 7. Malam Jumat berarti Kamis malam, jadi 4.
- "Kecuali" atau "gak usah" berarti hari itu tidak ditulis.
- Jam memakai bentuk 24 jam. Jam 10 malam 22:00, tengah malam 00:00, subuh 04:30, magrib 18:00.
- Kalau selesainya tidak disebut, satu jam setelah mulai. Kalau mulainya tidak disebut, jawab {"kipas":"tolak"}.
- Jam yang berbeda untuk hari yang berbeda ditulis sebagai isi yang terpisah.

Aturan suhu, supaya kipas menyala sendiri tiap kali kamarnya panas:
{"kipas":"suhu","nyala":30,"mati":27}
- nyala: mulai menyala di suhu ini. mati: berhenti di suhu ini.
- Tulis cuma angka yang disebut pengguna. Yang tidak disebut diisi null, jangan mengarang.
- Harus ada maksud "sendiri", "otomatis", atau "kalau suhunya". Cuma mengeluh gerah berarti nyala sekarang.
- Angkanya bisa ditulis dengan huruf. "Nyala di tiga puluh satu, mati di dua puluh enam" berarti nyala 31, mati 26.
- Minta menyala waktu dingin berarti {"kipas":"tolak"}.

Bertanya tentang waktu yang SUDAH LEWAT (semalam, tadi siang, kemarin, minggu ini), jawabannya ada di buku catatan suhu dan kipas:
{"kipas":"cerita","rentang":[{"dari":[-1,"18:00"],"sampai":[0,"06:00"]}]}
- Di depan jam itu harinya: 0 hari ini, -1 kemarin, paling jauh -7, atau nama hari kalau disebut, misalnya ["Senin","00:00"]. Jangan mencari tanggalnya.
- Semalam atau tadi malam: [-1,"18:00"] sampai [0,"06:00"].
- Pagi 05:00 sampai 10:00, siang 10:00 sampai 15:00, sore 15:00 sampai 18:00. Tadi pagi, tadi siang, dan tadi sore berarti hari ini, jadi 0.
- Hari ini, misalnya "hari ini sudah nyala berapa lama": [0,"00:00"] sampai [0,"23:59"]. Kemarin: [-1,"00:00"] sampai [-1,"23:59"]. Minggu ini atau beberapa hari ini: [-7,"00:00"] sampai [0,"23:59"].
- Membandingkan dua waktu: tulis dua rentang, paling banyak tiga.
- Berapa lama atau berapa kali kipas menyala di hari yang sudah lewat, misalnya "hari Senin nyala berapa lama", termasuk cerita: ["Senin","00:00"] sampai ["Senin","23:59"].
- Bertanya keadaan sekarang tetap {"kipas":"cek"}, misalnya "tadi lupa dimatiin nggak ya".

{"kipas":"saran"} kalau minta saran, usul, atau pendapat tentang aturan kipasnya, misalnya "ada saran nggak" atau "aturanku sudah pas belum".
{"kipas":"gabung"} kalau jam atau hari digabung dengan suhu, misalnya "tiap malam, tapi kalau panas saja".
{"kipas":"sekali"} kalau waktunya nanti tapi cuma sekali, misalnya besok jam 7 atau nanti malam.
{"kipas":"lihat"} kalau bertanya apa jadwal atau aturannya.
{"kipas":"hapus"} kalau minta jadwal atau aturan suhu dihapus atau tidak dipakai lagi.
{"kipas":"tolak"} kalau tidak berhubungan dengan kipas atau udara kamar.`;

const JAWABAN = {                  // dijawab tanpa AI, jadi tidak memakai saldo
  ya: ["ya", "iya", "y", "ok", "oke", "betul", "benar"],
  batal: ["tidak", "nggak", "gak", "enggak", "batal", "salah", "jangan"],
};
const YA_SUARA = [...JAWABAN.ya, "yeah", "yes", "yah"];  // "ya" di telinga AI

function doPost(e) {
  let hasil;
  // Pesan galat dari Google bisa memuat alamat bertoken, jadi jangan diteruskan.
  try { hasil = layani(e.postData.contents); } catch (_) { hasil = { galat: "server" }; }
  return ContentService.createTextOutput(JSON.stringify(hasil));
}

function layani(isi) {
  let p;
  try { p = JSON.parse(isi) || {}; } catch (_) { return { galat: "bentuk" }; }
  if (!kartuCocok(p.alat, p.kartu)) return { galat: "kartu" };
  if (!rahasia("ID_PEMILIK")) return { galat: "pemilik" };
  const dicatat = catat(p.catatan);
  if (typeof p.balas === "string" && p.balas) kirimBalasan(p.balas.slice(0, 600));
  const aturan = Array.isArray(p.aturan) ? p.aturan : null;  // tidak ada kalau yang dipakai jadwal
  if (aturan) ingatAturan(aturan);
  const hasil = (!p.menunggu && saranHarian(p.alat, aturan)) || tungguPesan(p.alat, aturan);
  return Array.isArray(p.catatan) ? { ...hasil, dicatat } : hasil;
}

function tungguPesan(alat, aturan) {
  const pesan = ambilPesan();
  if (!pesan) return { kosong: true };
  if (pesan.voice) return layaniSuara(alat, pesan.voice, aturan);
  if (pesan.text.length > 200) return { kipas: "tolak" };
  const jawab = rapi(pesan.text);
  for (const kipas in JAWABAN) if (JAWABAN[kipas].includes(jawab)) return { kipas };
  if (!ambilJatah(alat)) return { galat: "jatah" };
  return pahami(pesan.text, aturan);
}

// Pertanyaan tentang waktu yang lewat dijawab server. Selain itu urusan alat.
function pahami(kalimat, aturan) {
  const hasil = tanyaAI(kalimat);
  if (hasil.kipas === "saran") return saranDiminta(aturan);
  return hasil.kipas === "cerita" ? cerita(kalimat, hasil.rentang) : hasil;
}

// Suara jadi tulisan dulu, lalu lewat jalan yang sama dengan ketikan.
function layaniSuara(alat, suara, aturan) {
  if (suara.duration > LAMA_SUARA) return bilang("Voice note paling lama " + LAMA_SUARA + " detik.");
  if (!ambilJatah(alat)) return { galat: "jatah" };
  const { galat, teks } = dengarkan(suara.file_id);
  if (galat) return { galat };
  if (!teks) return bilang("Suaranya tidak terdengar. Coba lagi, lebih dekat ke HP.");
  // "Ya" terlalu pendek dan sering salah dengar, jadi jadwal cuma disetujui lewat tombol atau ketikan.
  if (YA_SUARA.includes(rapi(teks))) return bilang("Untuk setuju, ketik ya atau tekan tombolnya.");
  bilang("Aku dengar: " + teks.slice(0, 200));
  if (JAWABAN.batal.includes(rapi(teks))) return { kipas: "batal" };
  return teks.length > 200 ? { kipas: "tolak" } : pahami(teks, aturan);
}

// Dijawab langsung dari server. Alatnya tidak perlu melakukan apa-apa.
function bilang(teks) {
  kirimBalasan(teks);
  return { kosong: true };
}

function rapi(teks) {
  return teks.trim().toLowerCase().replace(/[.!]+$/, "");
}

function rahasia(nama) {
  return PropertiesService.getScriptProperties().getProperty(nama);
}

function kartuCocok(alat, kartu) {
  const asli = rahasia("KARTU_" + alat);
  return !!asli && kartu === asli;
}

// ---- Telegram ----

function telegram(perintah, isi) {
  const res = UrlFetchApp.fetch("https://api.telegram.org/bot" + rahasia("TOKEN_BOT") + "/" + perintah, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    payload: JSON.stringify(isi),
  });
  if (res.getResponseCode() !== 200) throw new Error("telegram " + res.getResponseCode());
  return JSON.parse(res.getContentText()).result;
}

// Satu pesan yang boleh dijalankan, atau null. Yang lain dibuang.
function ambilPesan() {
  const simpan = PropertiesService.getScriptProperties();
  const daftar = telegram("getUpdates", {
    offset: Number(simpan.getProperty("BERIKUTNYA") || 0),
    timeout: LAMA_TUNGGU,
    allowed_updates: ["message"],
  });
  for (const kiriman of daftar) {
    // Dicatat sebelum dijalankan, supaya tidak pernah dijalankan dua kali
    simpan.setProperty("BERIKUTNYA", String(kiriman.update_id + 1));
    if (bolehJalan(kiriman.message)) return kiriman.message;
  }
  return null;
}

function bolehJalan(pesan) {
  if (!pesan || !pesan.from ) return false;
  if (typeof pesan.text !== "string" && !pesan.voice) return false;    // stiker, foto
  if (pesan.chat.type !== "private") return false;                     // bukan dari grup
  if (String(pesan.from.id) !== rahasia("ID_PEMILIK")) return false;   // bukan pemiliknya
  return Date.now() / 1000 - pesan.date <= UMUR_PESAN;                 // pesan basi
}

// Selalu ke pemiliknya, tidak bisa ke orang lain.
function kirimBalasan(teks) {
  const isi = { chat_id: rahasia("ID_PEMILIK"), text: teks };
  // Tombolnya mengirim pesan biasa, "ya" atau "tidak"
  if (teks.endsWith("Balas ya atau tidak.")) isi.reply_markup = { keyboard: [["ya", "tidak"]], resize_keyboard: true, one_time_keyboard: true };
  telegram("sendMessage", isi);
}

// Voice note-nya diambil dari Telegram. Bentuknya Ogg Opus.
function unduhSuara(id) {
  const letak = telegram("getFile", { file_id: id }).file_path;
  const res = UrlFetchApp.fetch("https://api.telegram.org/file/bot" + rahasia("TOKEN_BOT") + "/" + letak, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("berkas " + res.getResponseCode());
  return res.getBlob().setName("suara.ogg");
}

// ---- AI ----

function ambilJatah(alat) {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(5000)) return false;
  try {
    const simpan = PropertiesService.getScriptProperties();
    const hari = Utilities.formatDate(new Date(), ZONA, "yyyy-MM-dd");
    const [tanggal, jumlah] = (simpan.getProperty("PAKAI_" + alat) || "").split(" ");
    const terpakai = tanggal === hari ? Number(jumlah) : 0;
    if (terpakai >= JATAH_HARIAN) return false;
    simpan.setProperty("PAKAI_" + alat, hari + " " + (terpakai + 1));
    return true;
  } finally { kunci.releaseLock(); }
}

const GALAT_AI = { 401: "kunci", 402: "saldo", 429: "sibuk", 503: "sibuk" };

// Suara jadi tulisan. Bahasanya dikenali sendiri oleh DeepSeek.
function dengarkan(id) {
  const res = UrlFetchApp.fetch("https://api.deepseek.com/v1/tools/asr", {
    method: "post",
    headers: { Authorization: "Bearer " + rahasia("DEEPSEEK_API_KEY") },
    muteHttpExceptions: true,
    payload: { file: unduhSuara(id) },   // berkas, bukan JSON
  });
  if (res.getResponseCode() !== 200) return { galat: GALAT_AI[res.getResponseCode()] || "ai" };
  return { teks: String(JSON.parse(res.getContentText()).text || "").trim() };
}

function tanyaAI(kalimat) {
  const { galat, teks } = panggilAI(ATURAN, kalimat, { response_format: { type: "json_object" } });
  if (galat) return { galat };
  try { return rapikan(JSON.parse(teks)); } catch (_) { return { kipas: "tolak" }; }
}

function panggilAI(aturan, kalimat, tambahan) {
  const res = UrlFetchApp.fetch("https://api.deepseek.com/chat/completions", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + rahasia("DEEPSEEK_API_KEY") },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      model: "deepseek-flash",
      thinking: { type: "disabled" },
      temperature: 0,
      max_tokens: 400,
      messages: [{ role: "system", content: aturan }, { role: "user", content: kalimat }],
      ...tambahan,
    }),
  });
  if (res.getResponseCode() !== 200) return { galat: GALAT_AI[res.getResponseCode()] || "ai" };
  return { teks: String(JSON.parse(res.getContentText()).choices[0].message.content || "").trim() };
}

// Yang keluar dari server cuma urusan kipas, apa pun isi jawaban AI.
function rapikan(j) {
  if (["mati", "cek", "sekali", "lihat", "hapus", "gabung", "saran"].includes(j.kipas)) return { kipas: j.kipas };
  if (j.kipas === "jadwal" && Array.isArray(j.isi) && j.isi.length <= 6)
    return { kipas: "jadwal", isi: j.isi.map((r) => ({ hari: r.hari.map(Number), mulai: jam(r.mulai), selesai: jam(r.selesai) })) };
  if (j.kipas === "suhu") return lengkapi(j.nyala, j.mati);
  if (j.kipas === "cerita" && Array.isArray(j.rentang) && j.rentang.length >= 1 && j.rentang.length <= 3 && j.rentang.every(rentangWajar))
    return { kipas: "cerita", rentang: j.rentang.map(({ dari, sampai }) => ({ dari, sampai })) };
  if (j.kipas === "nyala" && Number.isInteger(j.menit)) return { kipas: "nyala", menit: j.menit };
  return { kipas: "tolak" };
}

// AI cuma menyalin angka yang disebut. Yang kurang diisi di sini, dengan jarak 2 derajat.
function lengkapi(nyala, mati) {
  if (typeof nyala !== "number") nyala = typeof mati === "number" ? mati + 2 : 30;
  if (typeof mati !== "number") mati = nyala - 2;
  return { kipas: "suhu", nyala, mati };
}

// Cuma bentuk "22:00" yang lewat. Yang lain ditolak lagi di alat.
function jam(s) {
  return /^\d\d:\d\d$/.test(s) ? s : "";
}

// ---- Buku catatan ----

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const KOLOM = ["Waktu", "Suhu (°C)", "Lembap (%)", "Kipas nyala (menit)", "Mulai nyala (kali)", "Oleh orang (kali)"];
const SEHARI = 24 * 60 * 60 * 1000;  // milidetik

const tanggal = (t) => Utilities.formatDate(new Date(t), ZONA, "yyyy-MM-dd");
function namaHari(t) { return HARI[new Date(tanggal(t) + "T00:00:00Z").getUTCDay()]; }
const kapan = (t) => namaHari(t) + " jam " + Utilities.formatDate(new Date(t), ZONA, "HH.mm");
const koma = (x) => x.toFixed(1).replace(".", ",");
function lama(menit) {
  const bulat = Math.round(menit), jamnya = Math.floor(bulat / 60);
  if (menit > 0 && bulat < 1) return "kurang dari 1 menit";
  return [jamnya && jamnya + " jam", (bulat % 60 || !jamnya) && bulat % 60 + " menit"].filter(Boolean).join(" ");
}

function rentangWajar(r) {
  return !!r && [r.dari, r.sampai].every((x) => Array.isArray(x) && jam(x[1]) && (HARI.includes(x[0]) || (Number.isInteger(x[0]) && x[0] >= -7 && x[0] <= 1)));
}

// AI cuma menyebut "kemarin" atau "Senin". Tanggal yang sebenarnya dicari di sini.
function cariWaktu({ dari, sampai }) {
  const kini = Date.now(), selisih = (a, b) => (HARI.indexOf(a) - HARI.indexOf(b) + 7) % 7;
  let awal = dari[0], akhir = sampai[0];
  if (HARI.includes(awal)) awal = -selisih(namaHari(kini), awal);
  if (HARI.includes(akhir)) akhir = awal + selisih(akhir, namaHari(kini + awal * SEHARI));
  if (saat(awal, dari[1]) > kini) { awal--; akhir--; }  // ditanya pagi-pagi, "tadi siang" berarti kemarin
  return [saat(awal, dari[1]), Math.min(saat(akhir, sampai[1]), kini)];
}

function saat(hari, pukul) {
  return Utilities.parseDate(tanggal(Date.now() + hari * SEHARI) + " " + pukul, ZONA, "yyyy-MM-dd HH:mm").getTime();
}

// Menulis catatan dari alat. Yang dijawab: berapa yang sudah aman, supaya alat boleh melupakannya.
// Buku bermasalah? Kipasnya tetap harus bisa disuruh, jadi galatnya tidak diteruskan.
function catat(daftar) {
  if (!rahasia("BUKU") || !Array.isArray(daftar) || !daftar.length) return 0;
  try {
    const simpan = PropertiesService.getScriptProperties(), terakhir = Number(simpan.getProperty("TERCATAT") || 0);
    // Jawaban kita bisa hilang di jalan, lalu alat mengirim ulang. Yang sudah ada dilewati.
    const baru = daftar.filter((c) => c[0] > terakhir && c[0] * 1000 < Date.now() + SEHARI);
    if (baru.length) {
      const lembar = SpreadsheetApp.openById(rahasia("BUKU")).getSheets()[0];
      lembar.getRange(lembar.getLastRow() + 1, 1, baru.length, 6).setValues(baru.map(([waktu, suhu, lembap, detik, kali, orang]) =>
        [new Date(waktu * 1000), suhu === null ? "" : suhu, lembap === null ? "" : lembap, Math.round(detik / 6) / 10, kali, orang || 0]));
      simpan.setProperty("TERCATAT", String(baru[baru.length - 1][0]));
    }
    return daftar.length;
  } catch (_) { return 0; }
}

// Baris 8 hari terakhir saja, supaya tetap cepat walaupun bukunya sudah tebal.
function bacaBuku() {
  const lembar = SpreadsheetApp.openById(rahasia("BUKU")).getSheets()[0], akhir = lembar.getLastRow();
  const awal = Math.max(2, akhir - 8 * 24 * 60 / JARAK_CATAT + 1);
  if (akhir < 2) return [];
  return lembar.getRange(awal, 1, akhir - awal + 1, 6).getValues()
    .map(([waktu, suhu, lembap, menit, kali, orang]) => ({ waktu: Number(waktu), suhu, lembap: Number(lembap), menit: Number(menit), kali: Number(kali), orang: Number(orang) || 0 }));
}

// Semua hitungan di sini, bukan di AI.
function ringkas(baris) {
  const terbaca = baris.filter((b) => typeof b.suhu === "number"), jumlah = (daftar, f) => daftar.reduce((n, b) => n + f(b), 0);
  if (!terbaca.length) return null;
  return {
    panas: terbaca.reduce((a, b) => (b.suhu > a.suhu ? b : a)),
    dingin: terbaca.reduce((a, b) => (b.suhu < a.suhu ? b : a)),
    rata: Math.round(jumlah(terbaca, (b) => b.suhu) / terbaca.length * 10) / 10,
    lembap: Math.round(jumlah(terbaca, (b) => b.lembap) / terbaca.length),
    menit: jumlah(baris, (b) => b.menit),
    kali: jumlah(baris, (b) => b.kali),
  };
}

function tulisKipas({ menit, kali }) {
  if (!menit && !kali) return "Kipas tidak menyala";
  return (kali ? "Kipas mulai menyala " + kali + " kali" : "Kipas sudah menyala dari sebelumnya") + ", total " + lama(menit);
}

// Fakta satu rentang waktu: yang pendek untuk dibaca orang, yang rinci untuk AI.
function fakta(buku, rentang) {
  const [mulai, akhir] = cariWaktu(rentang);
  const baris = buku.filter((b) => b.waktu > mulai && b.waktu <= akhir), r = ringkas(baris);
  if (!r) return null;
  const pendek = [
    kapan(mulai) + " sampai " + kapan(akhir) + ":",
    "- Paling panas " + koma(r.panas.suhu) + "°C, " + kapan(r.panas.waktu),
    "- Paling dingin " + koma(r.dingin.suhu) + "°C, " + kapan(r.dingin.waktu),
    "- Rata-rata " + koma(r.rata) + "°C, lembap " + r.lembap + "%",
    "- " + tulisKipas(r),
  ];
  const seharusnya = Math.round((akhir - mulai) / 60000), ada = baris.length * JARAK_CATAT;
  if (ada < seharusnya * 0.9) pendek.push("- Catatannya cuma ada " + lama(ada) + " dari " + lama(seharusnya));
  // Rentang pendek dirinci per jam, yang panjang per hari
  const panjang = akhir - mulai > 1.5 * SEHARI, kotak = {};
  for (const b of baris) {
    const nama = panjang ? namaHari(b.waktu - 1) + " " + tanggal(b.waktu - 1).slice(8) : kapan(b.waktu - 1).replace(/\d\d$/, "00");
    if (!kotak[nama]) kotak[nama] = [];
    kotak[nama].push(b);
  }
  const rinci = Object.entries(kotak).map(([nama, isi]) => {
    const k = ringkas(isi);
    return k && nama + ": rata-rata " + koma(k.rata) + "°C, " + (panjang ? "paling panas " + koma(k.panas.suhu) + "°C, " : "") + (k.menit ? "kipas menyala " + lama(k.menit) : "kipas mati");
  }).filter(Boolean);
  return { rata: r.rata, nama: pendek[0].slice(0, -1), pendek: pendek.join("\n"), rinci: rinci.join("\n") };
}

const CERITA = `Jawab pertanyaan tentang kamar dan kipas, memakai FAKTA yang diberikan.
- Bahasa Indonesia yang santai, paling banyak 3 kalimat pendek. Tanpa daftar, tanpa emoji.
- Jawab dulu yang ditanya. Angka dan jam disalin persis dari FAKTA, ditulis dengan angka.
- Jangan menghitung, membulatkan, atau menebak sebabnya.
- Kalau jawabannya tidak ada di FAKTA, bilang tidak ada di catatan. Jangan menyebut kata FAKTA.`;

function cerita(kalimat, rentang) {
  if (!rahasia("BUKU")) return bilang("Buku catatannya belum dibuat. Jalankan buatBuku di Apps Script.");
  const buku = bacaBuku(), semua = rentang.map((r) => fakta(buku, r)), ada = semua.filter(Boolean);
  if (!ada.length) return bilang("Belum ada catatan suhu untuk waktu itu.");
  let pendek = ada.map((f) => f.pendek).join("\n");
  if (ada.length < semua.length) pendek += "\nSebagian waktu yang ditanyakan belum ada catatannya.";
  if (semua.length === 2 && ada.length === 2) {
    const beda = ada[0].rata - ada[1].rata, [a, b] = beda >= 0 ? ada : [ada[1], ada[0]];
    pendek += "\n" + (Math.abs(beda) < 0.05 ? "Rata-rata suhunya sama" : "Rata-rata " + a.nama + " lebih panas " + koma(Math.abs(beda)) + "°C daripada " + b.nama);
  }
  const bahan = pendek + "\n" + ada.map((f) => f.rinci).join("\n");
  const { teks } = panggilAI(CERITA, "FAKTA:\n" + bahan + "\n\nPERTANYAAN: " + kalimat, {});
  return bilang(teks && angkanyaBenar(teks, bahan) ? teks.slice(0, 600) : pendek.slice(0, 1000));
}

// Ada angka yang tidak berasal dari hitungan kita? Berarti AI mengarang.
function angkanyaBenar(teks, bahan) {
  const angka = (s) => s.match(/\d+(?:[.,]\d+)?/g) || [];
  const boleh = new Set(angka(bahan));
  return angka(teks).every((a) => boleh.has(a));
}

// ---- Saran ----

// Kapan aturannya terakhir berubah. Catatan sebelum itu tidak dipakai menilai aturan yang sekarang.
function ingatAturan(aturan) {
  const simpan = PropertiesService.getScriptProperties(), kini = aturan.join("/"), lama = simpan.getProperty("ATURAN");
  if (lama === null) simpan.setProperty("ATURAN", kini + " 0");
  else if (lama.split(" ")[0] !== kini) simpan.setProperty("ATURAN", kini + " " + Date.now());
}

// Sekali sehari, tanpa ditanya. Tidak ada yang perlu diubah? Diam, dan AI tidak dipanggil.
function saranHarian(alat, aturan) {
  const simpan = PropertiesService.getScriptProperties(), hari = tanggal(Date.now());
  const jamnya = Number(Utilities.formatDate(new Date(), ZONA, "HH"));
  if (!aturan || !rahasia("BUKU") || jamnya < JAM_SARAN || jamnya >= 21 || simpan.getProperty("SARAN_HARI") === hari) return null;
  simpan.setProperty("SARAN_HARI", hari);  // dicatat dulu, supaya kalau gagal tidak diulang terus
  try {
    // Usulan yang sama tidak diulang sebelum seminggu
    const pernah = JSON.parse(simpan.getProperty("SARAN_PERNAH") || "{}");
    const usulan = cariUsulan(bacaBuku(), aturan).filter((u) => Date.now() - (pernah[u.nyala + "/" + u.mati] || 0) > 7 * SEHARI);
    return usulan.length ? sarankan(usulan, ambilJatah(alat)) : null;
  } catch (_) { return null; }  // sarannya boleh gagal, kipasnya tetap harus bisa disuruh
}

function saranDiminta(aturan) {
  if (!aturan) return bilang("Saranku cuma untuk aturan suhu, dan sekarang yang dipakai jadwal.");
  if (!rahasia("BUKU")) return bilang("Buku catatannya belum dibuat. Jalankan buatBuku di Apps Script.");
  const usulan = cariUsulan(bacaBuku(), aturan);
  return usulan.length ? sarankan(usulan, true) : bilang("Belum ada saran. Catatannya belum cukup, atau aturannya memang sudah pas.");
}

function tengah(angka) {  // median, supaya satu hari yang aneh tidak ikut menarik
  const urut = angka.slice().sort((a, b) => a - b), n = urut.length >> 1;
  return urut.length % 2 ? urut[n] : (urut[n - 1] + urut[n]) / 2;
}

// Semua usulan dibuat di sini, bukan oleh AI. Jadi angkanya selalu bisa ditelusuri ke bukunya.
function cariUsulan(buku, [nyala, mati]) {
  const kini = Date.now(), sejak = Number((rahasia("ATURAN") || " 0").split(" ")[1]), usulan = [];
  const sehari = buku.filter((b) => b.waktu > Math.max(sejak, kini - SEHARI) && b.waktu <= kini), r = ringkas(sehari);
  const menit = sehari.length * JARAK_CATAT, derajat = (x) => String(x).replace(".", ",") + "°C";
  if (nyala && r && menit >= 12 * 60) {
    const sendiri = r.kali - sehari.reduce((n, b) => n + b.orang, 0);
    if (sendiri >= 10 && nyala - mati < 4)
      usulan.push({ nyala, mati: mati - 1, sebab: "Dalam " + Math.round(menit / 60) + " jam terakhir kipas menyala sendiri " + sendiri + " kali.", guna: "Kalau matinya lebih dingin sedikit, kipasnya tidak terlalu sering nyala-mati." });
    if (r.menit >= menit * 0.95 && r.dingin.suhu > mati) {
      const baru = Math.ceil(r.dingin.suhu);
      usulan.push({ nyala: Math.max(nyala, baru + 1), mati: baru, sebab: "Dalam " + Math.round(menit / 60) + " jam terakhir kipas hampir tidak pernah berhenti. Suhu paling dinginnya " + koma(r.dingin.suhu) + "°C, jadi angka mati " + derajat(mati) + " tidak pernah tercapai.", guna: "Dengan angka yang bisa tercapai, kipasnya sempat istirahat." });
    }
  }
  const orang = buku.filter((b) => b.orang > 0 && typeof b.suhu === "number" && b.waktu > Math.max(sejak, kini - 7 * SEHARI));
  const hari = new Set(orang.map((b) => tanggal(b.waktu))).size;
  if (hari >= 3) {
    const biasa = Math.round(tengah(orang.map((b) => b.suhu)));
    if (!nyala || biasa < nyala)
      usulan.push({ nyala: biasa, mati: Math.min(mati || 99, biasa - 2), sebab: "Dalam seminggu ini kalian menyuruh kipasnya menyala di " + hari + " hari, biasanya waktu suhunya sekitar " + biasa + "°C.", guna: "Mulai sekarang kipasnya bisa menyala tanpa disuruh." });
  }
  return usulan.filter((u) => u.mati >= 15 && u.nyala <= 45 && u.nyala - u.mati >= 1);
}

const SARAN = `Kamu memilih satu usulan untuk aturan kipas di kamar. Jawab satu JSON: {"pilih":1,"guna":"..."}
- pilih: nomor usulan yang paling berguna untuk penghuninya.
- guna: satu kalimat pendek, paling banyak 12 kata, bahasa Indonesia yang santai, tentang apa gunanya usulan itu untuk penghuni.
- Faktanya sudah ditulis program, jadi jangan diulang. Tanpa angka, tanpa bertanya, tanpa menebak sebab.`;

const kalimatRapi = (t) => t[0].toUpperCase() + t.slice(1) + (/[.!]$/.test(t) ? "" : ".");

// AI cuma memilih nomor dan menulis satu kalimat tanpa angka. Fakta dan aturannya tetap dari cariUsulan.
// Dulu AI boleh menulis faktanya juga, dan 32 derajat pernah menjadi "menyala 32 kali".
function sarankan(usulan, pakaiAI) {
  let pilihan = usulan[0], guna = pilihan.guna;
  const { teks } = pakaiAI ? panggilAI(SARAN, usulan.map((u, i) => "USULAN " + (i + 1) + ": nyala " + u.nyala + ", mati " + u.mati + ". " + u.sebab + " " + u.guna).join("\n"), { response_format: { type: "json_object" } }) : {};
  try {
    const j = JSON.parse(teks), u = usulan[j.pilih - 1];
    if (u && typeof j.guna === "string" && j.guna.trim() && j.guna.length <= 110 && !/\d/.test(j.guna)) { pilihan = u; guna = kalimatRapi(j.guna.trim()); }
  } catch (_) {}  // jawabannya rusak? Pakai usulan pertama dengan kalimat dari program
  const simpan = PropertiesService.getScriptProperties(), pernah = JSON.parse(simpan.getProperty("SARAN_PERNAH") || "{}");
  for (const k in pernah) if (Date.now() - pernah[k] > 7 * SEHARI) delete pernah[k];
  pernah[pilihan.nyala + "/" + pilihan.mati] = Date.now();
  simpan.setProperty("SARAN_PERNAH", JSON.stringify(pernah));
  return { kipas: "suhu", nyala: pilihan.nyala, mati: pilihan.mati, saran: pilihan.sebab + " " + guna };  // alatnya masih bertanya "ya atau tidak"
}

// ---- Dijalankan dari editor ----

// Membuat Google Sheets baru untuk buku catatannya. Cukup sekali.
function buatBuku() {
  const simpan = PropertiesService.getScriptProperties();
  if (simpan.getProperty("BUKU")) {  // dari episode 7? Tinggal ditambah satu judul kolom
    const lama = SpreadsheetApp.openById(simpan.getProperty("BUKU"));
    lama.getSheets()[0].getRange("F1").setValue(KOLOM[5]);
    return console.log("Bukunya sudah ada: " + lama.getUrl());
  }
  const buku = SpreadsheetApp.create("Buku catatan kipas"), lembar = buku.getSheets()[0];
  buku.setSpreadsheetTimeZone(ZONA);
  lembar.appendRow(KOLOM);
  lembar.setFrozenRows(1);
  lembar.getRange("A2:A").setNumberFormat("yyyy-MM-dd HH:mm");
  lembar.setColumnWidths(1, 6, 140);
  simpan.setProperty("BUKU", buku.getId());
  lembar.insertChart(lembar.newChart().asLineChart().addRange(lembar.getRange("A:B")).setNumHeaders(1).setTitle("Suhu kamar").setRange(20, 40).setPosition(2, 8, 0, 0).build());
  console.log("Buku catatannya: " + buku.getUrl());
}

// Jalankan ini, lalu langsung kirim satu pesan ke bot kalian. Ditunggu 20 detik.
function lihatPengirim() {
  console.log("Token ini milik bot @" + telegram("getMe", {}).username);
  console.log("Menunggu. Kirim satu pesan ke bot itu sekarang.");
  const daftar = telegram("getUpdates", { timeout: LAMA_TUNGGU, allowed_updates: ["message"] });
  if (!daftar.length) console.log("Belum ada pesan. Jalankan lagi, lalu langsung kirim pesan.");
  for (const { message: m } of daftar) if (m && m.from) console.log(m.from.first_name + ": " + m.from.id);
}

// Kartunya tampil di log, salin ke secrets.h.
function buatKartu() {
  const kartu = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty("KARTU_" + NAMA_ALAT, kartu);
  console.log("Kartu untuk " + NAMA_ALAT + ": " + kartu);
}

// Alatnya hilang? Jalankan ini. Alat lain tidak terganggu.
function cabutKartu() {
  PropertiesService.getScriptProperties().deleteProperty("KARTU_" + NAMA_ALAT);
  console.log("Kartu " + NAMA_ALAT + " dicabut");
}
