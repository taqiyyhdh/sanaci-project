"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import type { PositionLabel } from "@/constants/printLayout";
import { NUDGE_SHIFT_MULTIPLIER, useFabric } from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";
import PositionMenu from "./PositionMenu";
import {
  BringFrontIcon,
  DeleteIcon,
  DuplicateIcon,
  FillIcon,
  FitIcon,
  FlipIcon,
  PositionIcon,
  ReplaceIcon,
  SendBackIcon,
  UndoIcon,
} from "./ToolbarIcons";

// Kanvas 2D Fabric.js (Langkah 6). Hanya berjalan di browser:
// dimuat lewat dynamic(..., { ssr: false }) di EditorWorkspace.

export type Canvas2DApi = {
  // cascadeIndex: urutan saat beberapa foto diunggah sekaligus (berjenjang)
  addImage: (url: string, cascadeIndex?: number) => Promise<void>;
  removeImagesBySrc: (url: string) => void; // foto dihapus dari galeri
  exportPrint: () => Promise<Blob>; // file cetak resolusi penuh (PNG)
  exportThumbnail: () => string; // data URL kecil untuk ringkasan di drawer
  replaceSelected: (url: string) => Promise<void>; // ganti foto terpilih (Langkah 20)
};

type Canvas2DProps = {
  width: number; // canvasWidth produk
  height: number; // canvasHeight produk
  printArcDeg: number; // sudut area cetak, untuk keterangan di bawah kanvas
  onReady: (api: Canvas2DApi) => void;
  // Jumlah foto di kanvas berubah (untuk mengaktifkan tombol kirim)
  onObjectCountChange: (count: number) => void;
  textureBridge: TextureBridge; // penyalur gambar kanvas ke 3D
  // Label posisi di bawah kanvas, dihitung di EditorWorkspace dengan
  // getPositionLabels (printLayout.ts dimuat di bundle halaman, bukan
  // di bundle three.js)
  positionLabels: PositionLabel[];
  // Mode ganti foto (Langkah 20). State-nya di EditorWorkspace karena
  // galeri juga memakainya.
  isReplacing: boolean;
  onReplaceModeChange: (active: boolean) => void;
};

// Tombol ikon toolbar (DESIGN.md bagian 5.4). Nama tombol ada di aria-label
// (dibacakan pembaca layar) dan tampil sebagai keterangan saat hover atau
// fokus keyboard, hanya di layar >= 1024 px. "Hapus" bergaya galat.
type ToolButtonProps = {
  label: string; // teks PRD bagian 7
  onClick: () => void;
  disabled: boolean;
  danger?: boolean;
  // Tombol pembuka menu (Posisi): aria-expanded + gaya aktif saat terbuka
  expanded?: boolean;
  controls?: string; // id menu yang dibuka
  // Tombol mode (Ganti foto): aria-pressed + gaya aktif saat mode menyala
  pressed?: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  children: ReactNode; // ikon
};

function ToolButton({
  label,
  onClick,
  disabled,
  danger,
  expanded,
  controls,
  pressed,
  buttonRef,
  children,
}: ToolButtonProps) {
  const isActive = expanded === true || pressed === true;
  const color = danger
    ? "border-error-soft bg-surface text-error enabled:hover:border-error"
    : isActive
      ? "border-primary bg-soft text-primary" // aktif (DESIGN.md 5.4)
      : "border-line bg-surface text-foreground enabled:hover:border-primary";
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      aria-haspopup={expanded === undefined ? undefined : "menu"}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex h-11 items-center justify-center rounded-lg border disabled:cursor-not-allowed lg:w-11 ${color}`}
    >
      {/* opacity hanya pada ikon, supaya keterangan tetap jelas saat tombol nonaktif */}
      <span className="group-disabled:opacity-50">{children}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-1/2 z-10 mt-1.5 hidden -translate-x-1/2 rounded-md bg-brand px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none lg:block"
      >
        {label}
      </span>
    </button>
  );
}

// Label posisi di bawah kanvas (DESIGN.md 5.2): tanda ▲ tepat di posisi
// sisi gelas, teks di bawahnya. Tepi kiri rata kiri, tepi kanan rata kanan,
// sisanya rata tengah. Di HP label ke-2 dan ke-4 turun satu baris agar
// tidak bertumpuk (mug: "Gagang" 0% dan "Belakang" 17% berdekatan).
// px-0.5 = tebal garis wadah kanvas (2 px) agar sejajar dengan kanvasnya.
function PositionLabels({ labels }: { labels: PositionLabel[] }) {
  return (
    <ol aria-label="Letak di gelas" className="relative h-10 px-0.5 lg:h-6">
      {labels.map((item, index) => {
        const isStart = item.fraction === 0;
        const isEnd = item.fraction === 1;
        const align = isStart
          ? "items-start"
          : isEnd
            ? "items-end -translate-x-full"
            : "items-center -translate-x-1/2";
        const isLowered = index % 2 === 1; // baris kedua di HP
        return (
          <li
            key={`${item.label}-${item.fraction}`}
            className={`absolute top-0 flex flex-col ${align}`}
            style={{ left: `${item.fraction * 100}%` }}
          >
            {/* Segitiga ▲ dari garis tepi CSS */}
            <span
              aria-hidden="true"
              className="h-0 w-0 border-x-4 border-b-[6px] border-x-transparent border-b-muted"
            />
            {isLowered && (
              <span aria-hidden="true" className="h-3.5 w-px bg-line-strong lg:hidden" />
            )}
            <span className="text-[11px] leading-4 whitespace-nowrap text-muted lg:text-xs">
              {item.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// Layar >= 1024 px (breakpoint lg Tailwind). Dipakai untuk menaruh menu
// Posisi di SATU tempat saja: di bawah tombol (desktop) atau di bawah
// kanvas (HP), agar fokus dan listener menu tidak terpasang dua kali.
const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false, // server: Canvas2D hanya dirender di browser (ssr: false)
  );
}

export default function Canvas2D({
  width,
  height,
  printArcDeg,
  onReady,
  onObjectCountChange,
  textureBridge,
  positionLabels,
  isReplacing,
  onReplaceModeChange,
}: Canvas2DProps) {
  const {
    wrapperRef,
    addImage,
    remove,
    removeImagesBySrc,
    bringToFront,
    sendToBack,
    duplicate,
    flipHorizontal,
    fillPrintArea,
    fitPrintArea,
    align,
    replaceSelected,
    nudge,
    undo,
    exportPrint,
    exportThumbnail,
    hasSelection,
    canUndo,
    objectCount,
  } = useFabric({
    width,
    height,
    // Cetak keliling 360 derajat (tumbler): foto tersambung di tepi kiri-kanan.
    // Mug (270 derajat) tidak, karena tepinya dipisah celah gagang.
    wrapX: printArcDeg >= 360,
    onAfterRender: textureBridge.push,
  });

  // Menu Posisi (Langkah 19). Otomatis tertutup saat seleksi hilang,
  // tanpa setState di dalam effect.
  const [isPositionOpen, setIsPositionOpen] = useState(false);
  const isPositionMenuOpen = isPositionOpen && hasSelection;
  const positionButtonRef = useRef<HTMLButtonElement>(null);
  const positionMenuId = useId();
  const isDesktop = useIsDesktop();

  const closePositionMenu = useCallback((returnFocus: boolean) => {
    setIsPositionOpen(false);
    if (returnFocus) positionButtonRef.current?.focus();
  }, []);

  // Tombol panah keyboard menggeser foto terpilih (desktop). Shift = 5
  // langkah. Diabaikan saat mengetik di form, di dalam menu (panah dipakai
  // untuk pindah fokus), dan di dalam drawer pesanan.
  useEffect(() => {
    if (!hasSelection) return;
    const ARROWS: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = ARROWS[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable="true"], [role="menu"], [role="dialog"]',
        )
      ) {
        return;
      }
      event.preventDefault(); // halaman tidak ikut tergulir
      const steps = event.shiftKey ? NUDGE_SHIFT_MULTIPLIER : 1;
      nudge(direction[0] * steps, direction[1] * steps);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hasSelection, nudge]);

  // Mode ganti foto berakhir saat foto tidak lagi terpilih (klik area
  // kosong, hapus, undo) dan saat Esc ditekan (DESIGN.md 5.6).
  useEffect(() => {
    if (isReplacing && !hasSelection) onReplaceModeChange(false);
  }, [isReplacing, hasSelection, onReplaceModeChange]);

  useEffect(() => {
    if (!isReplacing) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onReplaceModeChange(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isReplacing, onReplaceModeChange]);

  // Beri tahu komponen induk cara menambah, menghapus, dan mengganti foto,
  // serta mengekspor kanvas
  useEffect(() => {
    onReady({
      addImage,
      removeImagesBySrc,
      exportPrint,
      exportThumbnail,
      replaceSelected,
    });
  }, [onReady, addImage, removeImagesBySrc, exportPrint, exportThumbnail, replaceSelected]);

  useEffect(() => {
    onObjectCountChange(objectCount);
  }, [onObjectCountChange, objectCount]);

  const isEmpty = objectCount === 0;

  return (
    // Kartu "Desain" (DESIGN.md bagian 5.2 dan 5.3)
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:gap-4 lg:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Judul hanya di layar lebar; di HP sudah ada tab "Desain" */}
        <h2 className="hidden font-heading text-lg font-semibold lg:block">
          Desain
        </h2>

        {/* Toolbar ikon: HP grid 5 kolom (dua baris), desktop satu baris */}
        <div
          role="toolbar"
          aria-label="Alat kanvas"
          className="grid w-full grid-cols-5 gap-2 lg:flex lg:w-auto"
        >
          <ToolButton label="Undo" onClick={() => void undo()} disabled={!canUndo}>
            <UndoIcon />
          </ToolButton>
          <ToolButton label="Bawa ke depan" onClick={bringToFront} disabled={!hasSelection}>
            <BringFrontIcon />
          </ToolButton>
          <ToolButton label="Kirim ke belakang" onClick={sendToBack} disabled={!hasSelection}>
            <SendBackIcon />
          </ToolButton>
          <ToolButton label="Duplikat" onClick={() => void duplicate()} disabled={!hasSelection}>
            <DuplicateIcon />
          </ToolButton>
          <ToolButton label="Cermin" onClick={flipHorizontal} disabled={!hasSelection}>
            <FlipIcon />
          </ToolButton>
          <ToolButton label="Isi area cetak" onClick={fillPrintArea} disabled={!hasSelection}>
            <FillIcon />
          </ToolButton>
          <ToolButton label="Pas di area cetak" onClick={fitPrintArea} disabled={!hasSelection}>
            <FitIcon />
          </ToolButton>

          {/* Posisi. Di desktop menunya muncul di bawah tombol, rata kanan
              (DESIGN.md 5.5); di HP menu ada di bawah kanvas (lihat bawah). */}
          <div className="relative grid">
            <ToolButton
              label="Posisi"
              onClick={() => setIsPositionOpen((open) => !open)}
              disabled={!hasSelection}
              expanded={isPositionMenuOpen}
              controls={positionMenuId}
              buttonRef={positionButtonRef}
            >
              <PositionIcon />
            </ToolButton>
            {isPositionMenuOpen && isDesktop && (
              <PositionMenu
                id={positionMenuId}
                onAlign={align}
                onNudge={nudge}
                onClose={closePositionMenu}
                buttonRef={positionButtonRef}
                className="absolute top-full right-0 mt-2 w-[360px]"
              />
            )}
          </div>
          <ToolButton
            label="Ganti foto"
            onClick={() => onReplaceModeChange(!isReplacing)}
            disabled={!hasSelection}
            pressed={isReplacing}
          >
            <ReplaceIcon />
          </ToolButton>
          <ToolButton label="Hapus" onClick={remove} disabled={!hasSelection} danger>
            <DeleteIcon />
          </ToolButton>
        </div>
      </div>

      {/* Bingkai putus-putus; kanvas Fabric di dalamnya tetap putih */}
      <div className="relative overflow-hidden rounded-lg border-2 border-dashed border-line-strong bg-background">
        {/* Wadah yang diukur useFabric; rasio sama dengan kanvas produk */}
        <div
          ref={wrapperRef}
          className="w-full"
          style={{ aspectRatio: `${width} / ${height}` }}
        />

        {/* Petunjuk kanvas kosong; pointer-events-none agar tidak menghalangi kanvas */}
        {isEmpty && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
            <p className="font-semibold text-primary">Kanvas masih kosong</p>
            {/* Foto yang diunggah langsung masuk kanvas, jadi cukup satu langkah */}
            <p className="text-sm text-muted">
              Unggah foto di bawah untuk mulai mendesain.
            </p>
          </div>
        )}
      </div>

      {/* Label posisi: bagian kanvas mana yang jatuh di sisi gelas mana */}
      <PositionLabels labels={positionLabels} />

      {/* Menu Posisi versi HP: di bawah kanvas, tidak menimpa apa pun,
          supaya hasil perataan langsung terlihat (DESIGN.md 5.5) */}
      {isPositionMenuOpen && !isDesktop && (
        <PositionMenu
          id={positionMenuId}
          onAlign={align}
          onNudge={nudge}
          onClose={closePositionMenu}
          buttonRef={positionButtonRef}
        />
      )}

      <p className="text-[13px] text-muted">
        <span className="hidden lg:inline">
          Area cetak {printArcDeg} derajat, {width} x {height} px. Seret foto
          untuk menggeser, tarik sudutnya untuk memperbesar. Tombol panah
          keyboard menggeser sedikit.
        </span>
        <span className="lg:hidden">
          Area cetak {printArcDeg} derajat. Seret foto untuk menggeser.
        </span>
      </p>
    </div>
  );
}
