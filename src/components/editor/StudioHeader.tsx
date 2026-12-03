import Image from "next/image";
import Link from "next/link";

type StudioHeaderProps = {
  productName: string;
};

// Header studio (DESIGN.md bagian 5.1). Batas desktop/HP = 1024 px (lg), sama dengan tata letak studio.
export default function StudioHeader({ productName }: StudioHeaderProps) {
  return (
    <header className="border-b-2 border-accent bg-brand">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 lg:h-[72px] lg:gap-4 lg:px-8">
        {/* Tombol kembali dibuat dua karena aria-label hanya dibutuhkan versi ikon (HP) */}
        <Link
          href="/"
          aria-label="Kembali ke katalog"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-accent text-white lg:hidden"
        >
          {/* Ikon panah kiri bergaris */}
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <Link
          href="/"
          className="hidden min-h-11 shrink-0 items-center rounded-lg border border-accent px-4 font-semibold text-white lg:flex"
        >
          ← Katalog
        </Link>

        {/* Eyebrow + nama produk; min-w-0 agar truncate bekerja di HP sempit */}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-accent">
            STUDIO
          </p>
          <h1 className="truncate font-heading text-base font-semibold text-white lg:text-lg">
            {productName}
          </h1>
        </div>

        {/* Desktop: logo + nama toko, tautan ke katalog */}
        <Link href="/" className="hidden min-h-11 items-center gap-3 lg:flex">
          <Image
            src="/images/logo-sanaci.jpg"
            alt=""
            width={40}
            height={40}
            loading="eager"
            className="size-10 rounded-lg object-cover"
          />
          {/* Nama toko dengan font script, sama dengan header katalog (Langkah 36) */}
          <span className="font-script text-[26px] leading-none whitespace-nowrap text-white">
            Sanaci Project
          </span>
        </Link>

        {/* HP: logo kecil saja, bukan tautan */}
        <Image
          src="/images/logo-sanaci.jpg"
          alt="Sanaci Project"
          width={40}
          height={40}
          loading="eager"
          className="size-10 shrink-0 rounded-lg object-cover lg:hidden"
        />
      </div>
    </header>
  );
}
