// Lapisan loading layar penuh. Selama tampil, seluruh halaman tidak bisa
// disentuh (PRD bagian 9 langkah 7: "Layar dikunci").

type LoaderProps = {
  message: string;
};

export default function Loader({ message }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background/90 px-4"
    >
      {/* Lingkaran berputar */}
      <div
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-primary"
      />
      <p className="text-center font-medium text-foreground">{message}</p>
    </div>
  );
}
