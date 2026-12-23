window.FASPKRT_CONFIG = {
  appName: "FASPKRT 2027",
  version: "1.0.0",
  editor: "NUR ARIFIN",
  region: "Kecamatan Simpang Kanan, Rokan Hilir",
  // Isi URL Web App Google Apps Script (/exec) jika ingin sinkronisasi online
  appsScriptUrl: "",
  offlineFallback: "file:///android_asset/index.html",
  modules: [
    { code: "BL", name: "Blok Identitas & Lokasi" },
    { code: "BLP", name: "Blok Keterangan Perumahan" },
    { code: "HP", name: "Halaman Pengeluaran" },
    { code: "HRP", name: "Halaman Rekap Pengeluaran" },
    { code: "S", name: "Keterangan Sosial Ekonomi" },
    { code: "HK", name: "Halaman Konsumsi" },
    { code: "LK", name: "Lembar Kendali Lapangan" }
  ],
  respondents: [
    { id: "RT-001", name: "Responden 01 - Bukit Damar", sls: "SLS 001" },
    { id: "RT-002", name: "Responden 02 - Simpang Kanan", sls: "SLS 002" },
    { id: "RT-003", name: "Responden 03 - Kota Parit", sls: "SLS 003" }
  ],
  commodities: [
    { name: "Beras Medium (kg)", defaultPrice: 14500 },
    { name: "Minyak Goreng Kemasan (L)", defaultPrice: 18000 },
    { name: "Gula Pasir (kg)", defaultPrice: 17500 },
    { name: "Telur Ayam Ras (kg)", defaultPrice: 28000 },
    { name: "Cabai Merah (kg)", defaultPrice: 45000 },
    { name: "Gas LPG 3 kg (tabung)", defaultPrice: 22000 }
  ]
};
