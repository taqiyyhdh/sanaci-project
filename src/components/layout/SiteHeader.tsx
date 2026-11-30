import Image from "next/image";
import Link from "next/link";

// Header katalog (DESIGN.md bagian 4.1): latar hijau tua, garis bawah emas
export default function SiteHeader() {
  return (
    <header className="border-b-2 border-accent bg-brand">
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-4 px-4 md:h-[72px] md:px-8">
        {/* Logo + nama toko dalam satu tautan; alt kosong karena nama sudah tertulis */}
        <Link href="/" className="flex min-h-11 items-center gap-3">
          <Image
            src="/images/logo-sanaci.jpg"
            alt=""
            width={40}
            height={40}
            loading="eager"
            className="size-10 rounded-lg object-cover"
          />
          <span className="font-heading text-lg font-bold tracking-wide text-white">
            SANACI PROJECT
          </span>
        </Link>

        {/* Keterangan kanan hanya di layar >= 768 px */}
        <p className="hidden text-sm text-on-brand-muted md:block">
          Pesanan dikonfirmasi admin lewat WhatsApp
        </p>
      </div>
    </header>
  );
}
