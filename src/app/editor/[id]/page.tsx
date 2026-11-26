import { getProduct } from "@/constants/products";

// Halaman editor minimal (Langkah 3): hanya memeriksa id produk.
// Layout editor (kanvas 2D, preview 3D, galeri) dibuat di Langkah 4.
export default async function EditorPage({
  params,
}: PageProps<"/editor/[id]">) {
  const { id } = await params; // Next 16: params berupa Promise
  const product = getProduct(id);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      {product ? (
        <h1 className="font-heading text-2xl">{product.name}</h1>
      ) : (
        <p className="text-error">Produk tidak ditemukan.</p>
      )}
    </main>
  );
}
