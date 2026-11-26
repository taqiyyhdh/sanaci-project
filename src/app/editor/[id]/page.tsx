import EditorWorkspace from "@/components/editor/EditorWorkspace";
import { getProduct } from "@/constants/products";

export default async function EditorPage({
  params,
}: PageProps<"/editor/[id]">) {
  const { id } = await params; // Next 16: params berupa Promise
  const product = getProduct(id);

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <p className="text-error">Produk tidak ditemukan.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <h1 className="mb-6 font-heading text-2xl">{product.name}</h1>
      <EditorWorkspace product={product} />
    </main>
  );
}
