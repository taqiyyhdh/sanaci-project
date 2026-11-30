// Footer katalog (DESIGN.md bagian 4.4): HP bertumpuk, >= 768 px satu baris kiri-kanan
export default function SiteFooter() {
  return (
    <footer className="bg-brand">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-1 px-4 py-6 text-sm md:flex-row md:items-center md:justify-between md:px-8">
        <p className="font-semibold text-accent">Sanaci Project</p>
        <p className="text-on-brand-muted">
          Foto pesanan disimpan sementara 7 hari.
        </p>
      </div>
    </footer>
  );
}
