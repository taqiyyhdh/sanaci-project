import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

// Font judul (DESIGN.md bagian 2): Poppins 600, 700 untuk nama toko dan judul hero
const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["600", "700"],
  subsets: ["latin"],
});

// Font isi (DESIGN.md bagian 2): Inter 400, 500, 600 untuk tombol utama dan eyebrow
const inter = Inter({
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "[NAMA TOKO]",
  description: "Desain tumbler dan mug dengan foto Anda sendiri.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Navbar global: nama toko di kiri */}
        <header className="border-b border-line bg-white">
          <nav className="mx-auto flex max-w-5xl items-center px-4">
            <Link
              href="/"
              className="flex min-h-11 items-center font-heading text-lg text-foreground"
            >
              [NAMA TOKO]
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
