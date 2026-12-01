import { useId } from "react";
import { HERO_ART_THEME as C } from "@/constants/theme";

// Hiasan hero katalog (DESIGN.md bagian 4). Keduanya dekorasi: aria-hidden.
//
// Warna yang sudah ada di token dipanggil lewat variabel CSS di `style`
// (var() di atribut SVG biasa tidak didukung semua browser). Warna khusus
// ilustrasi diambil dari HERO_ART_THEME di theme.ts, jadi tidak ada hex di sini.

const BRAND = "var(--color-brand)";
const PRIMARY = "var(--color-primary)";
const ACCENT = "var(--color-accent)";
const SURFACE = "var(--color-surface)";

/**
 * Ilustrasi tumbler berfoto + mug berlogo (dari design/hero-produk.svg).
 * SVG ditulis inline (bukan <img>) karena gambar logo di dalam SVG tidak
 * dimuat jika SVG dipasang lewat <img>.
 */
export function HeroIllustration({ className }: { className?: string }) {
  // Id unik agar gradien/clipPath tidak bentrok jika ilustrasi tampil dua kali.
  // Karakter selain huruf/angka dibuang supaya aman dipakai di url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `hero-${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 380"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={id("cyl")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.bodyEdgeLeft} />
          <stop offset="0.28" stopColor={C.bodyHighlight} />
          <stop offset="0.55" stopColor={C.bodyMid} />
          <stop offset="1" stopColor={C.bodyEdgeRight} />
        </linearGradient>
        <linearGradient id={id("shd")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: BRAND, stopOpacity: 0.28 }} />
          <stop offset="0.3" style={{ stopColor: SURFACE, stopOpacity: 0.18 }} />
          <stop offset="0.6" style={{ stopColor: SURFACE, stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: BRAND, stopOpacity: 0.32 }} />
        </linearGradient>
        <linearGradient id={id("lid")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.lidEdgeLeft} />
          <stop offset="0.35" stopColor={C.lidHighlight} />
          <stop offset="1" stopColor={C.lidEdgeRight} />
        </linearGradient>
        <clipPath id={id("ph1")}>
          <path d="M80 122 Q130 130 180 122 V252 Q130 260 80 252 Z" />
        </clipPath>
        <filter id={id("blur")}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Bayangan di lantai */}
      <ellipse cx="130" cy="336" rx="74" ry="11" fill={C.shadow} opacity="0.3" filter={url("blur")} />
      <ellipse cx="296" cy="336" rx="90" ry="11" fill={C.shadow} opacity="0.3" filter={url("blur")} />

      {/* Lingkar putar (bagian belakang) */}
      <path
        d="M52 185 A78 16 0 0 1 208 185"
        fill="none"
        style={{ stroke: ACCENT }}
        strokeWidth="1.6"
        strokeDasharray="5 6"
        opacity="0.55"
      />

      {/* Tumbler: badan, dasar, tutup */}
      <rect x="70" y="50" width="120" height="282" rx="12" fill={url("cyl")} />
      <ellipse cx="130" cy="330" rx="60" ry="9" fill={C.bodyEdgeRight} />
      <rect x="74" y="18" width="112" height="38" rx="10" fill={url("lid")} />
      <ellipse cx="130" cy="20" rx="54" ry="7" fill={C.lidTop} />

      {/* Foto di tumbler */}
      <g clipPath={url("ph1")}>
        <rect x="70" y="118" width="120" height="146" fill={C.photoSky} />
        <circle cx="152" cy="150" r="13" style={{ fill: ACCENT }} />
        <path d="M70 230 Q100 186 130 214 Q155 194 190 222 V264 H70 Z" fill={C.hillLight} />
        <path d="M70 246 Q110 214 150 240 Q170 230 190 238 V264 H70 Z" style={{ fill: PRIMARY }} />
        <rect x="70" y="118" width="120" height="146" fill={url("shd")} />
      </g>
      <path d="M80 122 Q130 130 180 122" fill="none" style={{ stroke: SURFACE }} strokeWidth="1" opacity="0.6" />

      {/* Lingkar putar (bagian depan) dan kepala panah */}
      <path
        d="M52 185 A78 16 0 0 0 208 185"
        fill="none"
        style={{ stroke: ACCENT }}
        strokeWidth="1.8"
        strokeDasharray="5 6"
      />
      <path
        d="M200 180 L210 186 L199 191"
        fill="none"
        style={{ stroke: ACCENT }}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Mug: gagang, badan, bibir, dasar */}
      <path d="M356 222 C 404 222, 404 300, 356 300" fill="none" stroke={C.bodyEdgeRight} strokeWidth="18" strokeLinecap="round" />
      <path d="M356 222 C 398 222, 398 300, 356 300" fill="none" stroke={C.handleInner} strokeWidth="10" strokeLinecap="round" />
      <rect x="222" y="196" width="148" height="136" rx="14" fill={url("cyl")} />
      <ellipse cx="296" cy="198" rx="74" ry="12" fill={C.mugRim} />
      <ellipse cx="296" cy="200" rx="64" ry="8" fill={C.mugInside} />
      <ellipse cx="296" cy="330" rx="72" ry="9" fill={C.bodyEdgeRight} />

      {/* Logo di mug */}
      <image
        href="/images/logo-sanaci-hijau.png"
        x="248"
        y="221"
        width="70"
        height="76"
        preserveAspectRatio="xMidYMid meet"
      />

      {/* Daun */}
      <path d="M58 336 C 30 318, 26 290, 34 276 C 52 290, 62 312, 58 336 Z" style={{ fill: PRIMARY }} />
      <path d="M66 338 C 54 314, 64 292, 76 286 C 82 304, 78 324, 66 338 Z" fill={C.hillLight} />
      <path d="M384 338 C 404 322, 420 314, 418 296 C 398 302, 386 318, 384 338 Z" fill={C.hillLight} />
      <path d="M376 338 C 380 320, 372 304, 362 298 C 358 316, 364 330, 376 338 Z" style={{ fill: PRIMARY }} />
    </svg>
  );
}

/**
 * Simbol logo bergaris (dari design/hero-simbol.svg) untuk latar hero.
 * Warna garis = currentColor, jadi diatur dengan kelas (misalnya text-accent);
 * kecerahan diatur dengan opacity di pemanggil.
 */
export function HeroSymbol({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-170 -170 340 340"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g
        transform="rotate(45)"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 -64 H-52 V40 H-12" />
        <path d="M-14 -22 H52 V82 H12" />
        <path d="M-48 -108 H-104 V66 H-74" />
        <path d="M48 126 H104 V-48 H74" />
      </g>
    </svg>
  );
}
