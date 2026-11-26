// Konfigurasi produk statis dan ukuran kanvas (PRD bagian 4).

export type Product = {
  readonly id: string;
  readonly name: string;
  readonly price: number; // rupiah
  readonly radius: number; // satuan scene 3D
  readonly height: number; // satuan scene 3D
  readonly hasHandle: boolean;
  readonly printArcDeg: number; // sudut area cetak, derajat
  readonly canvasWidth: number; // px
  readonly canvasHeight: number; // px, dihitung dengan calcCanvasHeight
};

/**
 * Tinggi kanvas 2D agar rasionya sama dengan area cetak di permukaan gelas:
 * canvasHeight = canvasWidth x tinggi / (radius x sudutCetak dalam radian).
 * Lebar area cetak = panjang busur (radius x sudut). Jika rasio berbeda,
 * foto akan melar saat dibungkus ke gelas 3D.
 */
export function calcCanvasHeight(
  canvasWidth: number,
  height: number,
  radius: number,
  printArcDeg: number,
): number {
  const printArcRad = (printArcDeg * Math.PI) / 180;
  return Math.round((canvasWidth * height) / (radius * printArcRad));
}

/**
 * Melengkapi data produk dengan canvasHeight yang dihitung dari ukurannya
 * sendiri. Jadi cukup ganti radius/height/printArcDeg, tinggi kanvas ikut.
 * `const T` menjaga nilai literal (misalnya id 'tumbler-sakura').
 */
function defineProduct<const T extends Omit<Product, 'canvasHeight'>>(
  product: T,
): T & { readonly canvasHeight: number } {
  return {
    ...product,
    canvasHeight: calcCanvasHeight(
      product.canvasWidth,
      product.height,
      product.radius,
      product.printArcDeg,
    ),
  };
}

export const PRODUCT_LIST = {
  'tumbler-sakura': defineProduct({
    id: 'tumbler-sakura',
    name: 'Tumbler Sakura 500ml',
    price: 85000, // contoh; isi harga asli UMKM
    radius: 1, // ganti dengan ukuran asli
    height: 3, // ganti dengan ukuran asli
    hasHandle: false,
    printArcDeg: 360, // dicetak keliling penuh
    canvasWidth: 2200, // canvasHeight hasil hitung = 1050
  }),
  'mug-keramik': defineProduct({
    id: 'mug-keramik',
    name: 'Mug Keramik Standar',
    price: 45000, // contoh; isi harga asli UMKM
    radius: 1.2, // ganti dengan ukuran asli
    height: 2, // ganti dengan ukuran asli
    hasHandle: true, // gagang dari torusGeometry
    printArcDeg: 270, // celah 90 derajat untuk gagang
    canvasWidth: 2000, // canvasHeight hasil hitung = 707
  }),
} satisfies Record<string, Product>;

export type ProductId = keyof typeof PRODUCT_LIST;

/** Cari produk berdasarkan id dari URL; undefined jika tidak dikenal. */
export function getProduct(id: string): Product | undefined {
  // Object.hasOwn mencegah id seperti "toString" dianggap produk
  return Object.hasOwn(PRODUCT_LIST, id)
    ? PRODUCT_LIST[id as ProductId]
    : undefined;
}
