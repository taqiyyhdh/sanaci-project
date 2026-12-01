import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/constants/products";
import { formatRupiah } from "@/utils/whatsappGenerator";

type ProductCardProps = {
  product: Product;
  /** true untuk foto yang langsung terlihat (dua kartu pertama), agar tidak ditunda */
  eager?: boolean;
};

// Keterangan area cetak dari data produk, tanpa menambah field baru
function printDescription(product: Product): string {
  return product.hasHandle
    ? `Cetak ${product.printArcDeg} derajat, bebas gagang`
    : `Cetak keliling ${product.printArcDeg} derajat`;
}

// Kartu produk katalog (DESIGN.md bagian 4.3)
export default function ProductCard({ product, eager = false }: ProductCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
      {/* Foto katalog: public/images/{id}.jpg */}
      <div className="relative aspect-square bg-soft">
        <Image
          src={`/images/${product.id}.jpg`}
          alt={product.name}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 768px) 280px, 50vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3 md:p-4">
        <h3 className="font-heading text-[13px] font-semibold md:text-base">{product.name}</h3>
        {/* Keterangan disembunyikan di HP */}
        <p className="hidden text-xs text-muted md:block">
          {printDescription(product)}
        </p>
        <p className="text-[13px] font-semibold text-accent-strong md:text-base">
          {formatRupiah(product.price)}
        </p>

        {/* mt-auto: tombol menempel di dasar kartu walau nama produk beda panjang */}
        <div className="mt-auto pt-2 md:pt-3">
          <Link
            href={`/editor/${product.id}`}
            className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-[13px] font-semibold text-white hover:bg-primary-hover md:text-sm"
          >
            <span className="md:hidden">Desain</span>
            <span className="hidden md:inline">Desain Sekarang</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
