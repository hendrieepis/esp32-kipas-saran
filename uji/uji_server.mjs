// node uji/uji_server.mjs   (tanpa internet, tanpa kunci)
import assert from "node:assert/strict";
import { berkas, muat } from "./google_tiruan.mjs";

let ai = 0, terkirim = [], antre = [], nomor = 1, rusak = "", balas = { kode: 200, isi: '{"kipas":"nyala","menit":60}' };
const jadi = (kode, isi) => ({ getResponseCode: () => kode, getContentText: () => JSON.stringify(isi) });
let dengar = { kode: 200, teks: "Nyalain kipasnya." }, asr = [], berkasAda = true;
const fetch = (url, o) => {
  if (url.endsWith("/v1/tools/asr")) { asr.push(o.payload.file); return jadi(dengar.kode, { text: dengar.teks, duration_ms: 1000 }); }
  if (url.includes("/file/bot")) return { getResponseCode: () => berkasAda ? 200 : 404, getBlob: () => berkas("OggS " + url.split("/").pop()) };
  const p = JSON.parse(o.payload);
  if (url.endsWith("/getFile")) return jadi(200, { ok: true, result: { file_path: "voice/" + p.file_id } });
  if (url.includes("deepseek")) { ai++; return jadi(balas.kode, { choices: [{ message: { content: balas.isi } }] }); }
  if (rusak === "lempar") throw new Error("Address unavailable: " + url);
  if (rusak) return jadi(409, { ok: false });
  if (url.endsWith("/sendMessage")) { terkirim.push(p); return jadi(200, { ok: true, result: {} }); }
  if (url.endsWith("/getMe")) return jadi(200, { ok: true, result: { username: "uji_bot" } });
  antre = antre.filter((u) => u.update_id >= (p.offset || 0));
  return jadi(200, { ok: true, result: antre });
};
const g = muat({ sifat: { DEEPSEEK_API_KEY: "sk-palsu", TOKEN_BOT: "1:token-palsu" }, fetch });
g.ctx.buatKartu();
const kartu = g.sifat["KARTU_kamar-adit"];
const minta = (x = {}) => g.kirim({ alat: "kamar-adit", kartu, ...x });
const pesan = (text, { dari = 111, umur = 0, type = "private" } = {}) => antre.push({ update_id: nomor++,
  message: { text, date: g.waktu.kini() / 1000 - umur, from: { id: dari, first_name: "Uji" }, chat: { id: dari, type } } });
const cek = (nama, dapat, harap) => { assert.deepEqual(dapat, harap, nama); console.log("lolos:", nama); };
const KOSONG = { kosong: true }, NYALA = { kipas: "nyala", menit: 60 };

pesan("halo"); cek("pemilik belum diisi", minta(), { galat: "pemilik" });
g.ctx.lihatPengirim(); cek("lihatPengirim", [g.log.at(-3), g.log.at(-1)], ["Token ini milik bot @uji_bot", "Uji: 111"]);
g.sifat.ID_PEMILIK = "111";
cek("pesan pemilik", minta(), NYALA);
cek("tidak dijalankan dua kali", minta(), KOSONG);
ai = 0;
pesan("gerah"); cek("kartu salah", minta({ kartu: "ngawur" }), { galat: "kartu" });
cek("tanpa kartu", minta({ kartu: undefined }), { galat: "kartu" });
cek("kartu null, alat tak dikenal", minta({ alat: "x", kartu: null }), { galat: "kartu" });
cek("bukan JSON", g.kirim("halo"), { galat: "bentuk" });
cek("isinya null", g.kirim("null"), { galat: "kartu" });
antre = [];
pesan("nyalain", { dari: 222 }); cek("orang lain diabaikan", minta(), KOSONG);
pesan("nyalain", { type: "group" }); cek("dari grup diabaikan", minta(), KOSONG);
pesan("nyalain", { umur: 125 }); cek("pesan basi dibuang", minta(), KOSONG);
pesan(undefined); cek("stiker diabaikan", minta(), KOSONG);
pesan("a".repeat(201)); cek("kalimat kepanjangan", minta(), { kipas: "tolak" });
cek("semua itu tidak memakai saldo", ai, 0);
pesan("x", { dari: 222 }); pesan("x", { umur: 999 }); pesan("satu"); pesan("dua");
cek("yang sah tetap ketemu", minta(), NYALA); cek("pesan kedua tidak hilang", minta(), NYALA); cek("lalu kosong", minta(), KOSONG);
minta({ balas: "Kipas mati." }); cek("balasan ke pemilik", terkirim, [{ chat_id: "111", text: "Kipas mati." }]);
ai = 0; g.sifat["PAKAI_kamar-adit"] = "tetap 7"; minta({ balas: "Suhu 30,2°C. Kipas kunyalakan." });
cek("kabar otomatis tidak memakai AI atau jatah", [terkirim.at(-1).text, ai, g.sifat["PAKAI_kamar-adit"]], ["Suhu 30,2°C. Kipas kunyalakan.", 0, "tetap 7"]);
delete g.sifat["PAKAI_kamar-adit"];
minta({ balas: "a".repeat(900) }); cek("balasan dipotong", terkirim.at(-1).text.length, 600);
terkirim = []; minta({ kartu: "ngawur", balas: "x" }); cek("kartu salah tidak bisa membalas", terkirim, []);
rusak = "409"; cek("Telegram menolak", minta(), { galat: "server" });
rusak = "lempar"; cek("token tidak bocor lewat galat", minta(), { galat: "server" }); rusak = "";
const coba = () => { pesan("gerah"); return minta(); };
balas.isi = '{"kipas":"cek","x":1}'; cek("cek", coba(), { kipas: "cek" });
balas.isi = '{"kipas":"nyala","menit":60,"puisi":"..."}'; cek("cuma urusan kipas yang keluar", coba(), NYALA);
const isi = [{ hari: [1, 7], mulai: "22:00", selesai: "04:30" }], jadwal = (x) => { balas.isi = JSON.stringify({ kipas: "jadwal", isi: x }); return coba(); };
cek("jadwal", jadwal(isi), { kipas: "jadwal", isi });
cek("isi tambahan tidak ikut keluar", jadwal([{ ...isi[0], puisi: "..." }]), { kipas: "jadwal", isi });
cek("jam aneh dikosongkan", jadwal([{ ...isi[0], mulai: "malam" }]).isi[0].mulai, "");
cek("jadwal tanpa hari", jadwal([{ mulai: "22:00" }]), { kipas: "tolak" });
cek("jadwal kebanyakan", jadwal(Array(7).fill(isi[0])), { kipas: "tolak" });
const aturan = (x) => { balas.isi = JSON.stringify({ kipas: "suhu", ...x }); return coba(); }, suhu = (nyala, mati) => ({ kipas: "suhu", nyala, mati });
cek("suhu dua angka", aturan({ nyala: 30, mati: 27, x: 1 }), suhu(30, 27));
cek("cuma angka nyala", aturan({ nyala: 31, mati: null }), suhu(31, 29));
cek("cuma angka mati", aturan({ nyala: null, mati: 26 }), suhu(28, 26));
cek("tanpa angka", aturan({}), suhu(30, 28));
cek("angka berupa tulisan tidak dipakai", aturan({ nyala: "panas", mati: 27 }), suhu(29, 27));
for (const k of ["lihat", "hapus", "sekali", "gabung"]) { balas.isi = JSON.stringify({ kipas: k }); cek(k, coba(), { kipas: k }); }
ai = 0;
for (const [k, kipas] of [["Ya", "ya"], ["oke.", "ya"], ["Nggak!", "batal"], [" tidak ", "batal"]]) { pesan(k); cek("dijawab " + k, minta(), { kipas }); }
pesan("ya", { dari: 222 }); cek("ya dari orang lain", minta(), KOSONG);
cek("ya dan tidak tanpa AI", ai, 0);
balas.isi = '{"kipas":"ya"}'; cek("AI tidak bisa menyetujui sendiri", coba(), { kipas: "tolak" });
balas.isi = "ngawur"; cek("jawaban AI rusak", coba(), { kipas: "tolak" });
balas.isi = "null"; cek("jawaban AI null", coba(), { kipas: "tolak" });
for (const [kode, galat] of [[401, "kunci"], [402, "saldo"], [429, "sibuk"], [500, "ai"]]) { balas.kode = kode; cek("kode " + kode, coba(), { galat }); }
balas = { kode: 200, isi: '{"kipas":"mati"}' };
// ---- voice note ----
balas.isi = '{"kipas":"nyala","menit":60}';
const suara = (teks, { lama = 3, ...x } = {}) => { dengar.teks = teks; pesan(undefined, x); antre.at(-1).message.voice = { file_id: "rek1", duration: lama }; terkirim = []; asr = []; ai = 0; return minta(); };
const kata = () => terkirim.map((t) => t.text);
cek("suara dijalankan", suara("Nyalain kipasnya."), NYALA);
cek("bilang dulu yang didengar", kata(), ["Aku dengar: Nyalain kipasnya."]);
cek("rekamannya yang dikirim", [asr[0].isi, asr[0].nama], ["OggS rek1", "suara.ogg"]);
for (const t of ["Ya.", "Yeah.", "iya", "Oke!"]) { cek("suara " + t + " tidak menyetujui", suara(t), KOSONG); cek("  disuruh mengetik, tanpa AI", [kata()[0].startsWith("Untuk setuju"), ai], [true, 0]); }
cek("suara Batal", suara("Batal."), { kipas: "batal" });
cek("suara kosong", suara(""), KOSONG); cek("  diberi tahu, tanpa AI", [kata()[0].startsWith("Suaranya tidak"), ai], [true, 0]);
cek("suara kepanjangan", suara("x", { lama: 31 }), KOSONG); cek("  tidak dikirim ke AI", [asr.length, ai], [0, 0]);
cek("tulisan kepanjangan", suara("a".repeat(201)), { kipas: "tolak" }); cek("  tanpa AI", ai, 0);
cek("suara orang lain", suara("nyalain", { dari: 222 }), KOSONG); cek("  tidak dibuka, tidak dibalas", [asr.length, kata()], [0, []]);
cek("suara basi", suara("nyalain", { umur: 125 }), KOSONG);
for (const [kode, galat] of [[400, "ai"], [401, "kunci"], [402, "saldo"], [429, "sibuk"], [503, "sibuk"]]) { dengar.kode = kode; cek("suara, kode " + kode, suara("x"), { galat }); }
dengar.kode = 200; berkasAda = false; cek("rekaman gagal diunduh", suara("x"), { galat: "server" }); berkasAda = true;
minta({ balas: "Jadwalnya begini?\nTiap hari\nBalas ya atau tidak." }); cek("ada tombol ya dan tidak", terkirim.at(-1).reply_markup.keyboard, [["ya", "tidak"]]);
minta({ balas: "Kipas mati." }); cek("balasan biasa tanpa tombol", terkirim.at(-1).reply_markup, undefined);
g.sifat["PAKAI_kamar-adit"] = g.sifat["PAKAI_kamar-adit"].split(" ")[0] + " 50";
cek("suara waktu jatah habis", suara("x"), { galat: "jatah" }); cek("  tidak memakai saldo", [asr.length, ai], [0, 0]);
balas.isi = '{"kipas":"mati"}';
g.sifat["PAKAI_kamar-adit"] = g.sifat["PAKAI_kamar-adit"].split(" ")[0] + " 49";
cek("kalimat ke-50", coba(), { kipas: "mati" });
ai = 0; cek("kalimat ke-51", coba(), { galat: "jatah" }); cek("jatah habis tidak memakai saldo", ai, 0);
g.waktu.kini = () => new Date(Date.now() + 864e5); cek("besok jatahnya kembali", coba(), { kipas: "mati" });
// ---- buku catatan ----
const jamWIB = (t) => Date.parse(t.replace(" ", "T") + ":00+07:00"), kini = (t) => { g.waktu.kini = () => new Date(jamWIB(t)); };
const baris = (t, suhu, detik = 0, kali = 0) => [jamWIB(t) / 1000, suhu, suhu === null ? null : 60, detik, kali];
kini("2026-12-31 07:00"); antre = [];
cek("tanpa buku, catatan ditolak", minta({ catatan: [baris("2026-12-30 20:00", 30)] }), { kosong: true, dicatat: 0 });
balas.isi = '{"kipas":"cerita","rentang":[{"dari":[-1,"18:00"],"sampai":[0,"06:00"]}]}';
cek("tanpa buku, diberi tahu", [coba(), kata().at(-1).startsWith("Buku catatannya belum")], [KOSONG, true]);
g.ctx.buatBuku(); g.ctx.buatBuku(); cek("judul kolom keenam", g.buku.isi[0][5], "Oleh orang (kali)"); cek("buku cuma dibuat sekali", [g.buku.isi.length, g.log.at(-1).startsWith("Bukunya sudah ada")], [1, true]);
cek("buku kosong", [coba(), kata().at(-1)], [KOSONG, "Belum ada catatan suhu untuk waktu itu."]);
const malam = [baris("2026-12-30 17:55", 35), baris("2026-12-30 18:05", 29.5), baris("2026-12-30 21:40", 31.2, 300, 1), baris("2026-12-30 21:45", 31, 300), baris("2026-12-31 01:10", null, 150), baris("2026-12-31 05:10", 26.1)];
cek("catatan diterima", minta({ catatan: malam }), { kosong: true, dicatat: 6 });
cek("dikirim ulang, tidak dobel", [minta({ catatan: malam }).dicatat, g.buku.isi.length], [6, 7]);
cek("menit dan kali", [...g.buku.isi[3]].slice(1), [31.2, 60, 5, 1, 0]);
cek("tidak terbaca dikosongkan", [...g.buku.isi[5]].slice(1), ["", "", 2.5, 0, 0]);
cek("daftar kosong", minta({ catatan: [] }), { kosong: true, dicatat: 0 });
minta({ kartu: "ngawur", catatan: [baris("2026-12-31 05:15", 99)] }); cek("kartu salah tidak bisa mencatat", g.buku.isi.length, 7);
g.buku.rusak = true; cek("buku rusak, alat disuruh menyimpan dulu", minta({ catatan: [baris("2026-12-31 05:15", 26)] }), { kosong: true, dicatat: 0 }); g.buku.rusak = false;
const RENTANG = balas.isi, tanya = (jawaban, isi = RENTANG) => { let n = 0; bahan = ""; balas = { kode: 200, get isi() { return n++ ? jawaban : isi; } }; terkirim = []; ai = 0; const h = coba(); balas = { kode: 200, isi: RENTANG }; return [h, kata()[0]]; };
var bahan;
cek("AI bercerita, angkanya benar", tanya("Paling panas 31,2°C jam 21.40, kipasnya nyala 1 kali."), [KOSONG, "Paling panas 31,2°C jam 21.40, kipasnya nyala 1 kali."]);
cek("  dua kali memakai AI", ai, 2);
const PENDEK = "Rabu jam 18.00 sampai Kamis jam 06.00:\n- Paling panas 31,2°C, Rabu jam 21.40\n- Paling dingin 26,1°C, Kamis jam 05.10\n- Rata-rata 29,5°C, lembap 60%\n- Kipas mulai menyala 1 kali, total 13 menit\n- Catatannya cuma ada 25 menit dari 12 jam";
cek("AI mengarang angka, diganti hitungan", tanya("Paling panas 33°C."), [KOSONG, PENDEK]);
cek("AI diam, diganti hitungan", tanya(""), [KOSONG, PENDEK]);
cek("di luar rentang tidak dihitung", PENDEK.includes("35"), false);
const rentang = (x) => tanya("", JSON.stringify({ kipas: "cerita", rentang: x }));
cek("dua rentang dibandingkan", rentang([{ dari: [-1, "18:00"], sampai: [-1, "23:00"] }, { dari: [0, "00:00"], sampai: [0, "06:00"] }])[1].split("\n").at(-1), "Rata-rata Rabu jam 18.00 sampai Rabu jam 23.00 lebih panas 4,5°C daripada Kamis jam 00.00 sampai Kamis jam 06.00");
cek("satu rentang kosong", rentang([{ dari: [-1, "18:00"], sampai: [0, "06:00"] }, { dari: [-3, "18:00"], sampai: [-2, "06:00"] }])[1].split("\n").at(-1), "Sebagian waktu yang ditanyakan belum ada catatannya.");
cek("belum terjadi, berarti yang kemarin", rentang([{ dari: [0, "18:00"], sampai: [1, "06:00"] }])[1], PENDEK);
cek("nama hari", rentang([{ dari: ["Rabu", "18:00"], sampai: ["Kamis", "06:00"] }])[1], PENDEK);
cek("lama nyala", [0, 0.3, 1, 59.7, 60, 135.4].map((m) => g.ctx.lama(m)), ["0 menit", "kurang dari 1 menit", "1 menit", "1 jam", "1 jam", "2 jam 15 menit"]);
const cari = (a, b) => [...g.ctx.cariWaktu({ dari: a, sampai: b })].map((t) => new Date(t + 252e5).toISOString().slice(0, 16).replace("T", " "));
cek("hari Selasa", cari(["Selasa", "00:00"], ["Selasa", "23:59"]), ["2026-12-29 00:00", "2026-12-29 23:59"]);
cek("Jumat, lewat pergantian minggu", cari(["Jumat", "18:00"], ["Sabtu", "06:00"]), ["2026-12-25 18:00", "2026-12-26 06:00"]);
cek("hari ini dipotong sampai sekarang", cari([0, "00:00"], [0, "23:59"]), ["2026-12-31 00:00", "2026-12-31 07:00"]);
for (const [n, r] of [["hari terlalu jauh", [{ dari: [-30, "18:00"], sampai: [0, "06:00"] }]], ["jam aneh", [{ dari: [-1, "malam"], sampai: [0, "06:00"] }]], ["tanpa rentang", []], ["bukan daftar", "semalam"], ["isi null", [null]], ["hari tak dikenal", [{ dari: ["Kliwon", "18:00"], sampai: [0, "06:00"] }]]]) {
  balas = { kode: 200, isi: JSON.stringify({ kipas: "cerita", rentang: r }) }; cek(n, coba(), { kipas: "tolak" });
}
kini("2027-01-01 00:30"); cek("lewat tengah malam dan ganti tahun", cari([-1, "18:00"], [0, "06:00"]), ["2026-12-31 18:00", "2027-01-01 00:30"]);
g.buku.isi.length = 1; for (let i = 0; i < 3000; i++) g.buku.isi.push([new Date(jamWIB("2027-01-01 00:30") - (3000 - i) * 3e5), 25 + (i % 100) / 10, 60, 5, 0]);
const minggu = rentang([{ dari: [-7, "00:00"], sampai: [0, "23:59"] }])[1]; cek("seminggu, buku tebal", [minggu.includes("Paling panas 34,9°C"), minggu.length < 600], [true, true]);

// ---- saran ----
kini("2026-12-31 06:50"); antre = []; for (const k of ["ATURAN", "SARAN_HARI", "SARAN_PERNAH", "PAKAI_kamar-adit"]) delete g.sifat[k];
// f(jam ke-, baris ke-) -> [suhu, menit, kali, orang], mundur dari waktu sekarang
const isiBuku = (jam, f) => { g.buku.isi.length = 1; const n = jam * 12, t = Number(g.waktu.kini()); for (let i = 0; i < n; i++) { const [s, m, k, o] = f(i / 12, i); g.buku.isi.push([new Date(t - (n - 1 - i) * 3e5), s, 60, m, k, o]); } };
const SERING = (_, i) => [29 + (i % 12) / 10, i % 12 < 5 ? 5 : 0, i % 12 ? 0 : 1, 0], A = [30, 28];
const jawab = (o) => { balas = { kode: 200, isi: typeof o === "string" ? o : JSON.stringify(o) }; ai = 0; terkirim = []; }, sar = (x) => x.saran ? [x.nyala, x.mati, x.saran] : x;
const lupa = () => { delete g.sifat.SARAN_HARI; delete g.sifat.SARAN_PERNAH; };
isiBuku(24, SERING); jawab({ pilih: 1, guna: "Biar tidurnya tidak terganggu bunyi klik." });
cek("belum jam 7, belum ada saran", [minta({ aturan: A }), ai], [KOSONG, 0]);
kini("2026-12-31 07:01"); isiBuku(24, SERING);
cek("yang dipakai jadwal, tidak ada saran", [minta(), ai], [KOSONG, 0]);
cek("masih ada pertanyaan, saran menunggu", [minta({ aturan: A, menunggu: true }), ai, g.sifat.SARAN_HARI], [KOSONG, 0, undefined]);
cek("terlalu sering: angka mati diturunkan", [sar(minta({ aturan: A })), ai], [[30, 27, "Dalam 24 jam terakhir kipas menyala sendiri 24 kali. Biar tidurnya tidak terganggu bunyi klik."], 1]);
cek("sehari cuma sekali", [minta({ aturan: A }), ai], [KOSONG, 1]);
kini("2027-01-01 07:01"); isiBuku(24, SERING); ai = 0; cek("besoknya tidak mengulang usulan yang sama", [minta({ aturan: A }), ai], [KOSONG, 0]);
kini("2027-01-08 07:02"); isiBuku(24, SERING); cek("seminggu kemudian boleh lagi", minta({ aturan: A }).mati, 27);
const cadangan = "Dalam 24 jam terakhir kipas menyala sendiri 24 kali. Kalau matinya lebih dingin sedikit, kipasnya tidak terlalu sering nyala-mati.";
for (const [n, o] of [["AI menulis angka", { pilih: 1, guna: "Hemat 50 persen." }], ["AI memilih nomor aneh", { pilih: 9, guna: "Bagus." }], ["AI menjawab ngawur", "halo"], ["AI menjawab null", "null"], ["kalimat kepanjangan", { pilih: 1, guna: "a".repeat(111) }], ["kalimat bukan tulisan", { pilih: 1, guna: 5 }]]) { lupa(); jawab(o); cek(n + ", dipakai kalimat program", sar(minta({ aturan: A })), [30, 27, cadangan]); }
lupa(); jawab({ pilih: 1, guna: "x", nyala: 99, mati: 1 }); cek("AI tidak bisa mengubah angka aturannya", sar(minta({ aturan: A })), [30, 27, "Dalam 24 jam terakhir kipas menyala sendiri 24 kali. X."]);
lupa(); balas = { kode: 402, isi: "" }; cek("saldo habis, sarannya tetap ada", sar(minta({ aturan: A }))[2], cadangan);
lupa(); jawab({ pilih: 1, guna: "x" }); g.sifat["PAKAI_kamar-adit"] = "2027-01-08 50"; cek("jatah habis, tanpa AI", [sar(minta({ aturan: A }))[2], ai], [cadangan, 0]); delete g.sifat["PAKAI_kamar-adit"];
lupa(); g.buku.rusak = true; cek("buku rusak, kipas tetap bisa disuruh", minta({ aturan: A }), KOSONG); g.buku.rusak = false;
const usul = (a, f, jam = 24) => { isiBuku(jam, f); return [...g.ctx.cariUsulan(g.ctx.bacaBuku(), a)].map((u) => u.nyala + "/" + u.mati); };
g.sifat.ATURAN = "x 0";
cek("jarak sudah lebar, tidak diusulkan", usul([30, 26], SERING), []);
cek("catatan kurang dari 12 jam", usul(A, SERING, 11), []);
cek("sudah pas, diam", usul([30, 27], (j) => [j < 8 ? 30 : 27, j < 8 ? 5 : 0, j === 0 ? 1 : 0, 0]), []);
cek("tidak pernah berhenti", usul([30, 27], () => [30.2, 5, 0, 0]), ["32/31"]);
cek("tidak pernah berhenti, masih di bawah angka nyala", usul([31, 27], (_, i) => [28.4 + (i % 9) / 10, 5, 0, 0]), ["31/29"]);
const ORANG = (_, i) => [i % 288 === 100 ? 29.1 : 27, 0, i % 288 === 100 ? 1 : 0, i % 288 === 100 ? 1 : 0];
cek("kebiasaan tiga hari, belum punya aturan", usul([], ORANG, 72), ["29/27"]);
cek("kebiasaan dua hari belum cukup", usul([], ORANG, 48), []);
cek("kebiasaan, sudah ada aturan yang lebih panas", usul([31, 28], ORANG, 72), ["29/27"]);
cek("kebiasaan, aturannya sudah lebih rendah", usul([28, 26], ORANG, 72), []);
cek("satu hari aneh tidak ikut menarik", usul([], (_, i) => { const x = i % 288 === 100; return [x ? (i < 288 ? 40 : 29) : 27, 0, +x, +x]; }, 120), ["29/27"]);
cek("dinyalakan orang tidak dihitung sering menyala sendiri", usul(A, (_, i) => [29.5, 0, i % 12 ? 0 : 1, i % 12 ? 0 : 1]), []);
cek("saran di luar batas aman dibuang", usul([17, 15], SERING), []);
isiBuku(24, SERING); g.sifat.ATURAN = "31/28 5"; g.ctx.ingatAturan(A); cek("aturan baru diganti, catatan lama tidak dipakai", [...g.ctx.cariUsulan(g.ctx.bacaBuku(), A)].length, 0);
g.sifat.ATURAN = "30/28 0"; g.sifat.SARAN_HARI = "2027-01-08";
const minta2 = (a, alasan) => { let n = 0; terkirim = []; pesan("ada saran nggak?"); balas = { kode: 200, get isi() { return n++ ? alasan : '{"kipas":"saran"}'; } }; return minta(a); };
cek("saran diminta", sar(minta2({ aturan: A, menunggu: true }, '{"pilih":1,"guna":"Biar tenang."}')), [30, 27, "Dalam 24 jam terakhir kipas menyala sendiri 24 kali. Biar tenang."]);
cek("diminta lagi, tetap dijawab", minta2({ aturan: A }, "x").mati, 27);
cek("diminta, tapi memakai jadwal", [minta2({}, "x"), kata()[0].startsWith("Saranku cuma")], [KOSONG, true]);
cek("diminta, tapi sudah pas", [minta2({ aturan: [30, 26] }, "x"), kata()[0].startsWith("Belum ada saran")], [KOSONG, true]);

balas = { kode: 200, isi: '{"kipas":"mati"}' };
g.ctx.cabutKartu(); cek("kartu dicabut", coba(), { galat: "kartu" });
