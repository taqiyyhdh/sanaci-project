import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/constants/products";

// Format Rupiah, misalnya 85000 -> "Rp 85.000"
const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      {/* Foto katalog: public/images/{id}.jpg */}
      <div className="relative aspect-square">
        <Image
          src={`/images/${product.id}.jpg`}
          alt={product.name}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="font-heading text-lg">{product.name}</h2>
        <p className="text-muted">{rupiah.format(product.price)}</p>

        <Link
          href={`/editor/${product.id}`}
          className="mt-auto flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 font-medium text-white hover:bg-primary-hover"
        >
          Desain Sekarang
        </Link>
      </div>
    </article>
  );
}
