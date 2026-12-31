// Bertanya ke DeepSeek memakai buku catatan tiruan 8 hari.
// DEEPSEEK_API_KEY=... node uji/uji_cerita.mjs ["satu pertanyaan"]
import { fetchAsli, muat } from "./google_tiruan.mjs";
const terkirim = [], bahan = [];
const fetch = (url, o) => {
  if (url.includes("telegram")) { terkirim.push(JSON.parse(o.payload).text); return { getResponseCode: () => 200, getContentText: () => '{"ok":true,"result":{}}' }; }
  const r = fetchAsli(url, o); bahan.push(JSON.parse(r.getContentText()).choices?.[0].message.content); return r;
};
const g = muat({ sifat: { DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY, TOKEN_BOT: "x", ID_PEMILIK: "1" }, fetch });
g.ctx.buatBuku();
const kini = Date.now(); let nyala = false;
for (let t = kini - 8 * 864e5; t < kini; t += 3e5) {
  const d = new Date(t + 7 * 36e5), jam = d.getUTCHours() + d.getUTCMinutes() / 60, hari = Math.floor((t + 7 * 36e5) / 864e5);
  const suhu = Math.round((28 + 3 * Math.cos((jam - 15) / 24 * 2 * Math.PI) + Math.sin(hari * 2) + 0.2 * Math.sin(t)) * 10) / 10;
  const tadi = nyala; nyala = suhu >= 30 || (nyala && suhu > 28.5);
  g.buku.isi.push([new Date(t), suhu, 60, nyala ? 5 : 0, nyala && !tadi ? 1 : 0]);
}
const TANYA = process.argv[2] ? [process.argv[2]] : ["semalam kamarku panas nggak?", "kemarin kipasnya nyala berapa lama?", "semalam mulai adem jam berapa?",
  "seminggu ini hari apa yang paling panas?", "semalam lebih panas mana sama malam sebelumnya?", "kemarin siang apa bener sampai 40 derajat?", "kemarin kelembapannya berapa?"];
for (const t of TANYA) {
  terkirim.length = bahan.length = 0; const h = g.ctx.pahami(t);
  console.log("\nTANYA", t, "\n  ", bahan[0].replace(/\s+/g, " "), h.kipas ? "-> " + h.kipas : ""); if (terkirim.length) console.log(bahan[1]?.trim() === terkirim[0] ? "AI:" : "DIGANTI (" + bahan[1] + "):", terkirim[0]);
}
