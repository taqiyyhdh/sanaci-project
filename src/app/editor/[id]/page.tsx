import EditorLayout from "@/components/editor/EditorLayout";
import { getProduct } from "@/constants/products";

// Kotak placeholder sementara; diganti komponen asli di Langkah 5-10.
const placeholderClass =
  "flex items-center justify-center rounded-xl border border-dashed border-line bg-white text-muted";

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

      <EditorLayout
        canvas={
          // Rasio sama dengan kanvas produk (PRD bagian 4)
          <div
            className={placeholderClass}
            style={{
              aspectRatio: `${product.canvasWidth} / ${product.canvasHeight}`,
            }}
          >
            Kanvas 2D
          </div>
        }
        viewer={
          <div className={`${placeholderClass} aspect-square`}>Preview 3D</div>
        }
        gallery={
          // Galeri 5 slot thumbnail (isi di Langkah 5)
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className={`${placeholderClass} aspect-square`} />
            ))}
          </div>
        }
        form={<div className={`${placeholderClass} h-32`}>Form pesanan</div>}
        submit={
          // Nonaktif dulu; logika kirim dibuat di Langkah 10
          <button
            type="button"
            disabled
            className="min-h-11 w-full rounded-lg bg-primary px-4 font-medium text-white enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Kirim ke WA
          </button>
        }
      />
    </main>
  );
}
