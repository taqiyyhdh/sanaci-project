import type { Metadata } from "next";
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
  title: "Sanaci Project",
  description: "Desain tumbler dan mug dengan foto Anda sendiri.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      {/* Header dipasang per halaman: SiteHeader (katalog) atau StudioHeader (studio) */}
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
