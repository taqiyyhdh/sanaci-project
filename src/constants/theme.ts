// Warna untuk kanvas Fabric.js dan scene 3D (CLAUDE.md: satu file konstanta tema).
// Komponen Tailwind TIDAK memakai file ini; mereka memakai token di globals.css.

export const CANVAS_THEME = {
  // Latar kanvas = latar file cetak. Tetap putih, tidak mengikuti palet situs.
  background: "#ffffff",
  // Garis seleksi, tepi pegangan sudut, dan lingkaran pegangan putar
  // (sama dengan token primary)
  selection: "#2C6443",
  // Isi pegangan sudut dan ikon panah di pegangan putar
  handleFill: "#ffffff",
  // Garis bantu tengah saat foto digeser (Langkah 21, DESIGN.md 5.7).
  // Sama dengan token accent-strong; beda dari garis seleksi hijau.
  guide: "#8A6A2F",
  // Blok teks yang dipilih saat mengetik langsung di kanvas (Langkah 25):
  // primary transparan. Kursor dan garis tepi mode ketik memakai selection.
  textSelection: "rgba(44, 100, 67, 0.25)",
} as const;

// Teks pelanggan di kanvas (Fase Studio bagian 2, DESIGN.md bagian 1).
// Warna teks ikut dicetak, jadi bebas dari palet situs.
// Palet 10 warna (Langkah 27), urutan sesuai tampilan di panel Teks;
// name dipakai untuk label aksesibilitas "Warna {name}".
const TEXT_PALETTE = [
  { name: "Hitam", value: "#1A1A1A" },
  { name: "Putih", value: "#FFFFFF" },
  { name: "Hijau tua", value: "#0A341B" },
  { name: "Emas", value: "#C9A86A" },
  { name: "Merah", value: "#C62828" },
  { name: "Merah muda", value: "#D81B60" },
  { name: "Oranye", value: "#EF6C00" },
  { name: "Kuning", value: "#F9A825" },
  { name: "Biru", value: "#1565C0" },
  { name: "Ungu", value: "#6A1B9A" },
] as const;

export const TEXT_THEME = {
  palette: TEXT_PALETTE,
  defaultFill: TEXT_PALETTE[0].value, // teks baru: Hitam
  // Garis tepi huruf (Langkah 28). Saat dinyalakan: Putih, ketebalan Sedang.
  // Ketebalan = rasio x ukuran huruf (fontSize), jadi ikut membesar dan
  // mengecil bersama teks. Garis digambar di belakang huruf, sehingga yang
  // terlihat kira-kira separuhnya.
  outline: {
    defaultColor: TEXT_PALETTE[1].value,
    defaultWidth: "medium",
    widthRatios: { thin: 0.03, medium: 0.06, thick: 0.1 },
  },
} as const;

// Warna scene 3D (Viewer3D)
export const SCENE_THEME = {
  body: "#ffffff", // badan gelas
  handle: "#ffffff", // gagang mug, sama dengan badan
  lid: "#ffffff", // tutup tumbler, sama dengan badan
  lidRing: "#1A1A1A", // cincin gelap antara badan dan tutup tumbler
  lidTop: "#2B2B2B", // lingkaran gelap di atas tutup tumbler
  // Tutup ulir hitam botol aluminium (Langkah 34), plastik sama dengan cincin
  cap: "#1A1A1A",
  // Tumbler stainless (Langkah 35): kerah, tutup, dan pegangan baja
  // mengilap; seal karet abu; piringan bambu warna kayu polos
  steel: "#CDD2D7", // revisi: lebih terang agar lebih perak (semula #B8BEC4)
  seal: "#8E979C",
  bamboo: "#D8B98A",
  // Bayangan di bidang (Langkah 22, DESIGN.md bagian 1); kepekatannya
  // diatur lewat opasitas di Viewer3D, bukan lewat warna
  shadow: "#000000",
  // Meja krem pasir tempat gelas berdiri (Langkah 22). Sengaja lebih tua
  // dari krem muda (semula #EDE8D8): cahaya scene membuat meja tampak lebih
  // terang, dan krem muda hampir menyatu dengan gelas putih
  table: "#D6C8AA",
} as const;

// Ilustrasi tumbler + mug di hero katalog (HeroArt.tsx, dari design/hero-produk.svg).
// Hanya warna KHUSUS ilustrasi; warna yang sudah ada di token dipanggil
// lewat variabel CSS (var(--color-brand), dst.). Gradasi hanya boleh di sini.
export const HERO_ART_THEME = {
  // Badan gelas (gradasi krem kiri ke kanan)
  bodyEdgeLeft: "#CFC9B4",
  bodyHighlight: "#FBF9F2",
  bodyMid: "#F1EDE0",
  bodyEdgeRight: "#C8C1A9", // juga dasar gelas dan tepi luar gagang mug
  mugRim: "#E7E2D3", // bibir mug
  mugInside: "#B9B29A", // bagian dalam mug
  handleInner: "#F3EFE3", // sisi dalam gagang mug
  // Tutup tumbler (gradasi emas)
  lidEdgeLeft: "#B9975A",
  lidHighlight: "#E2C893",
  lidEdgeRight: "#A9884C",
  lidTop: "#E9D3A2",
  // Foto di tumbler
  photoSky: "#DCE8D4",
  hillLight: "#4A8560", // juga daun terang
  shadow: "#000000", // bayangan di lantai
} as const;

// Gambar preview 3D empat sudut yang dikirim ke admin (canvasExport), bertema
// Sanaci. File cetak TIDAK memakai ini (latarnya tetap putih).
export const PREVIEW_THEME = {
  cellBackground: "#A9C4A0", // latar tiap kotak sudut (sama dengan token line-strong; lebih gelap agar gelas putih kontras)
  divider: "#F6F7EC", // garis antarkotak (sama dengan token background, krem)
  labelBackground: "#0A341B", // pil label sudut (sama dengan token brand)
  labelText: "#C9A86A", // teks pil label (sama dengan token accent)
  stripBackground: "#0A341B", // strip bawah (brand)
  stripTitle: "#C9A86A", // "Sanaci Project" di strip (accent)
  stripText: "#D3E0C8", // "· {nama produk}" di strip (on-brand-muted)
} as const;
