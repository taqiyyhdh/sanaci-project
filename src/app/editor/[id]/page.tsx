import Link from "next/link";
import EditorWorkspace from "@/components/editor/EditorWorkspace";
import StudioHeader from "@/components/editor/StudioHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { getProduct } from "@/constants/products";

export default async function EditorPage({
  params,
}: PageProps<"/editor/[id]">) {
  const { id } = await params; // Next 16: params berupa Promise
  const product = getProduct(id);

  // Produk tidak dikenal: pakai header dan footer katalog (DESIGN.md bagian 5.1)
  if (!product) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center md:px-8">
          <p className="text-lg text-foreground">Produk tidak ditemukan.</p>
          <Link
            href="/"
            className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-6 font-semibold text-white hover:bg-primary-hover"
          >
            Kembali ke katalog
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  // Studio: tanpa footer; nama produk tampil di header (h1)
  return (
    <>
      <StudioHeader productName={product.name} />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 lg:px-8">
        <EditorWorkspace product={product} />
      </main>
    </>
  );
}
