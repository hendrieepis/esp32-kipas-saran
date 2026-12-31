// Menjalankan server/Kode.gs di laptop, dengan layanan Google tiruan.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { randomUUID } from "node:crypto";

export function muat({ sifat = {}, fetch = fetchAsli } = {}) {
  const S = {
    getProperty: (k) => sifat[k] ?? null,
    setProperty: (k, v) => { sifat[k] = String(v); },
    deleteProperty: (k) => { delete sifat[k]; },
  };
  const log = [];
  const waktu = { kini: () => new Date() };
  // Google Sheets secukupnya. isi: baris-barisnya, termasuk judul.
  const isi = [], diam = new Proxy({}, { get: () => () => diam });
  const sekotak = { setNumberFormat() {} };
  const lembar = {
    getLastRow: () => isi.length, appendRow: (b) => isi.push(b), setFrozenRows() {}, setColumnWidths() {}, newChart: () => diam, insertChart() {},
    getRange: (b, k, n) => typeof b === "string" ? { ...sekotak, setValue: (v) => { if (b === "F1") isi[0][5] = v; } } : {
      setValues: (v) => v.forEach((x, i) => { isi[b - 1 + i] = x; }),
      getValues: () => { if (b < 1 || n < 1 || b - 1 + n > isi.length) throw new Error("di luar lembar"); return isi.slice(b - 1, b - 1 + n); },
    },
  };
  const buku = { isi, rusak: false, getSheets: () => [lembar], getId: () => "buku-1", getUrl: () => "https://docs.google.com/tiruan", setSpreadsheetTimeZone() {} };
  const ctx = vm.createContext({
    console: { log: (t) => log.push(t) },
    PropertiesService: { getScriptProperties: () => S },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      getUuid: randomUUID,
      formatDate: (d, tz, pola) => {
        const [tgl, pukul] = new Date(Number(d)).toLocaleString("sv-SE", { timeZone: tz }).split(" "), [y, b, h] = tgl.split("-"), [j, m] = pukul.split(":");
        return pola.replace("yyyy", y).replace("MM", b).replace("dd", h).replace("HH", j).replace("mm", m);
      },
      parseDate: (t) => new Date(t.replace(" ", "T") + ":00+07:00"),  // cuma WIB
    },
    SpreadsheetApp: { create: () => buku, openById: (id) => { if (id !== "buku-1" || buku.rusak) throw new Error("tidak ada"); return buku; } },
    kini: () => Number(waktu.kini()),
    ContentService: { createTextOutput: (t) => t },
    UrlFetchApp: { fetch },
  });
  vm.runInContext("{ const D = Date; Date = class extends D { constructor(...a) { a.length ? super(...a) : super(kini()); } static now() { return kini(); } }; }", ctx);
  vm.runInContext(readFileSync(new URL("../server/Kode.gs", import.meta.url), "utf8"), ctx);
  return { ctx, sifat, waktu, log, buku, kirim: (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === "string" ? o : JSON.stringify(o) } })) };
}

// Blob milik Google, secukupnya.
export const berkas = (isi, nama = "berkas") => ({ isi, nama, setName(n) { this.nama = n; return this; } });

// Alamat dan kunci lewat stdin, supaya tidak terlihat di daftar proses.
// TELEGRAM_URL bisa diisi alamat Telegram tiruan.
export function fetchAsli(url, o = {}) {
  const tujuan = url.replace("https://api.telegram.org", process.env.TELEGRAM_URL || "https://api.telegram.org");
  let cfg = `url = "${tujuan}"\n`;
  if (o.contentType) cfg += `header = "Content-Type: ${o.contentType}"\n`;
  if (o.headers?.Authorization) cfg += `header = "Authorization: ${o.headers.Authorization}"\n`;
  const arg = ["-s", "-m", "40", "-K", "-", "-w", "\n%{http_code}"];
  let map;
  if (typeof o.payload === "string") arg.push("--data-binary", o.payload);
  else if (o.payload) {  // berkas, dikirim sebagai multipart seperti UrlFetchApp
    map = mkdtempSync(join(tmpdir(), "suara-"));
    for (const [k, b] of Object.entries(o.payload)) { writeFileSync(join(map, b.nama), b.isi); arg.push("-F", `${k}=@${join(map, b.nama)}`); }
  }
  try {
    const out = execFileSync("curl", arg, { input: cfg, maxBuffer: 2e7 }), i = out.lastIndexOf("\n");
    const isi = out.subarray(0, i);
    return { getResponseCode: () => Number(out.subarray(i + 1)), getContentText: () => isi.toString(), getBlob: () => berkas(isi) };
  } finally { if (map) rmSync(map, { recursive: true }); }
}
