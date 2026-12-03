import Image from "next/image";
import Link from "next/link";
import { buildWhatsAppUrl, getAdminNumber } from "@/utils/whatsappGenerator";

// Pesan awal saat pelanggan menekan "Chat admin" (PRD bagian 7, Langkah 36)
const ADMIN_CHAT_MESSAGE = "Halo Admin Sanaci Project, saya ingin bertanya.";

// Header katalog (DESIGN.md bagian 4.1): latar hijau tua, garis bawah emas.
// Sejak Langkah 36: nama toko dengan font script, dan tombol ke WhatsApp
// admin di kanan (desktop: kalimat + tombol "Chat admin", HP: tombol ikon).
export default function SiteHeader() {
  // Nomor admin dari NEXT_PUBLIC_ADMIN_WA_NUMBER; tanpa nomor, tombol disembunyikan
  const adminNumber = getAdminNumber();
  const chatUrl = adminNumber ? buildWhatsAppUrl(adminNumber, ADMIN_CHAT_MESSAGE) : null;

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
          <span className="font-script text-2xl leading-none whitespace-nowrap text-white md:text-[26px]">
            Sanaci Project
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Keterangan hanya di layar >= 768 px */}
          <p className="hidden text-sm text-on-brand-muted md:block">
            Pesanan dikonfirmasi admin lewat WhatsApp
          </p>
          {chatUrl && (
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat admin lewat WhatsApp"
              className="flex size-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-accent font-semibold text-white hover:bg-brand-raised md:w-auto md:px-4"
            >
              <ChatIcon />
              {/* Teks hanya di layar >= 768 px; di HP cukup ikon (aria-label di atas) */}
              <span aria-hidden="true" className="hidden md:inline">
                Chat admin
              </span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

// Ikon gelembung chat bergaris (SVG inline, tanpa library ikon; bukan logo
// WhatsApp resmi). Warna mengikuti teks tombol.
function ChatIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.2A8 8 0 1 1 20 11.5Z" />
      <path d="M9 10h6" />
      <path d="M9 13.5h4" />
    </svg>
  );
}
