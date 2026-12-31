// Meminta saran ke DeepSeek dengan buku catatan tiruan, tiap keadaan 5 kali.
// DEEPSEEK_API_KEY=... node uji/uji_saran.mjs
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { muat } from "./google_tiruan.mjs";
const HARI = 288;  // baris sehari
const sering = (i) => [29 + (i % 12) / 10, 60, i % 12 < 5 ? 5 : 0, i % 12 ? 0 : 1, 0];
const orang = (i) => { const x = i % HARI === 100; return [x ? 29.1 : 27, 60, 0, +x, +x]; };
const KEADAAN = {  // [aturan, berapa hari, isi baris, usulan yang boleh]
  "terlalu sering": [[30, 28], 1, sering, ["30/27"]],
  "tidak pernah berhenti": [[30, 27], 1, () => [30.2, 60, 5, 0, 0], ["32/31"]],
  "kebiasaan, belum punya aturan": [[], 4, orang, ["29/27"]],
  "dua usulan sekaligus": [[31, 29], 4, (i) => (orang(i)[4] ? orang(i) : [30 + (i % 12) / 10, 60, i % 12 < 5 ? 5 : 0, i % 12 ? 0 : 1, 0]), ["31/28", "29/27"]],
};
if (process.argv[2]) {
  const [aturan, hari, isi] = KEADAAN[process.argv[2]];
  const g = muat({ sifat: { DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY } }), n = hari * HARI, kini = Date.now();
  g.ctx.buatBuku();
  for (let i = 0; i < n; i++) g.buku.isi.push([new Date(kini - (n - 1 - i) * 3e5), ...isi(i)]);
  const usulan = g.ctx.cariUsulan(g.ctx.bacaBuku(), aturan), h = g.ctx.sarankan(usulan, true);
  console.log(JSON.stringify({ aturan: h.nyala + "/" + h.mati, saran: h.saran, dariAI: !usulan.some((u) => h.saran.endsWith(u.guna)) }));
} else {
  const jalankan = promisify(execFile), antre = Object.keys(KEADAAN).flatMap((k) => Array(5).fill(k)), hasil = {};
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let k; (k = antre.pop()); ) (hasil[k] ??= []).push(JSON.parse((await jalankan(process.execPath, [process.argv[1], k])).stdout));
  }));
  let salah = 0;
  for (const [k, h] of Object.entries(hasil)) {
    salah += h.filter((x) => !KEADAAN[k][3].includes(x.aturan)).length;
    console.log(`\n${k}: ${[...new Set(h.map((x) => x.aturan))].join(", ")} | kalimat AI dipakai ${h.filter((x) => x.dariAI).length} dari 5`);
    for (const s of new Set(h.map((x) => x.saran))) console.log("  ", s);
  }
  console.log("\nsalah=" + salah); process.exit(salah ? 1 : 0);
}
