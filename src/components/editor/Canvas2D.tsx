"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PositionLabel } from "@/constants/printLayout";
import {
  NUDGE_SHIFT_MULTIPLIER,
  useFabric,
  type ObjectCounts,
} from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";
import PositionMenu from "./PositionMenu";
import ToolButton from "./ToolButton";
import TextPanel from "./TextPanel";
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
  ImageAddIcon,
  TextAddIcon,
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
  // Jumlah foto dan teks di kanvas berubah (tombol pesan dan ringkasan drawer)
  onCountsChange: (counts: ObjectCounts) => void;
  textureBridge: TextureBridge; // penyalur gambar kanvas ke 3D
  // Label posisi di bawah kanvas, dihitung di EditorWorkspace dengan
  // getPositionLabels (printLayout.ts dimuat di bundle halaman, bukan
  // di bundle three.js)
  positionLabels: PositionLabel[];
  // Mode ganti foto (Langkah 20). State-nya di EditorWorkspace karena
  // galeri juga memakainya.
  isReplacing: boolean;
  onReplaceModeChange: (active: boolean) => void;
  // Menu Posisi atau panel Teks terbuka/tertutup: induk mengunci tinggi
  // kolom Preview 3D di desktop selama salah satunya terbuka (EditorLayout)
  onPanelOpenChange: (open: boolean) => void;
  // Tombol "Tambah foto" di kanvas kosong: buka pemilih file galeri (Langkah 30)
  onRequestUpload: () => void;
};

// Tombol pintas di kanvas kosong (Langkah 30, DESIGN.md 5.2). Latar hijau
// muda polos tanpa garis tepi (keputusan pengguna: garis putus-putus terlihat
// ramai di atas bingkai kanvas). HP: ikon dan label sebaris setinggi 44 px
// (kanvas mug di 360 px hanya ±115 px tinggi), teks 13 px dan label tidak
// boleh patah baris agar dua tombol muat di lebar ±296 px; desktop: ikon di
// atas label.
function EmptyCanvasButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode; // ikon
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pointer-events-auto flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-soft px-2.5 text-[13px] font-semibold whitespace-nowrap text-primary hover:bg-soft-strong lg:h-[72px] lg:w-32 lg:flex-col lg:gap-1 lg:px-3 lg:text-sm"
    >
      {children}
      {label}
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


export default function Canvas2D({
  width,
  height,
  printArcDeg,
  onReady,
  onCountsChange,
  textureBridge,
  positionLabels,
  isReplacing,
  onReplaceModeChange,
  onPanelOpenChange,
  onRequestUpload,
}: Canvas2DProps) {
  const {
    wrapperRef,
    addImage,
    addText,
    updateText,
    beginTextEdit,
    commitTextEdit,
    exitTextEditing,
    setFont,
    setTextColor,
    previewTextColor,
    commitTextColor,
    toggleOutline,
    setOutlineWidth,
    toggleBold,
    toggleItalic,
    setTextAlign,
    previewCurve,
    commitCurve,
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
    selectedKind,
    textProps,
    canUndo,
    counts,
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

  const closePositionMenu = useCallback((returnFocus: boolean) => {
    setIsPositionOpen(false);
    if (returnFocus) positionButtonRef.current?.focus();
  }, []);

  // Tombol panah keyboard menggeser foto terpilih (desktop). Shift = 5
  // langkah. Diabaikan saat mengetik di form, di dalam menu (panah dipakai
  // untuk pindah fokus), di daftar font, dan di dalam drawer pesanan.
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
          'input, textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"], [role="dialog"]',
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

  // Cermin, Isi area cetak, dan Ganti foto hanya untuk foto (Langkah 25)
  const isImageSelected = selectedKind === "image";
  const isTextSelected = selectedKind === "text";

  // Mode ganti foto berakhir saat foto tidak lagi terpilih (klik area
  // kosong, hapus, undo, atau teks yang dipilih) dan saat Esc ditekan
  // (DESIGN.md 5.6).
  useEffect(() => {
    if (isReplacing && !isImageSelected) onReplaceModeChange(false);
  }, [isReplacing, isImageSelected, onReplaceModeChange]);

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
    onCountsChange(counts);
  }, [onCountsChange, counts]);

  // Termasuk saat menu/panel tertutup sendiri karena seleksi hilang.
  // useLayoutEffect (bukan useEffect): induk harus mengunci tinggi kolom
  // Preview 3D SEBELUM browser menghitung tata letak dengan menu terbuka,
  // supaya tinggi yang dikunci adalah tinggi sebelum menu muncul.
  const isPanelOpen = isPositionMenuOpen || isTextSelected;
  useLayoutEffect(() => {
    onPanelOpenChange(isPanelOpen);
  }, [onPanelOpenChange, isPanelOpen]);

  const isEmpty = counts.photos + counts.texts === 0;

  return (
    // Kartu "Desain" (DESIGN.md bagian 5.2 dan 5.3)
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:gap-4 lg:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Judul hanya di layar lebar; di HP sudah ada tab "Desain" */}
        <h2 className="hidden font-heading text-lg font-semibold lg:block">
          Desain
        </h2>

        {/* Toolbar ikon (11 tombol): HP grid 6 kolom (dua baris), desktop
            satu baris dengan jarak 6 px agar muat di kanan judul (DESIGN.md 5.4) */}
        <div
          role="toolbar"
          aria-label="Alat kanvas"
          className="grid w-full grid-cols-6 gap-1 lg:flex lg:w-auto lg:gap-1.5"
          // Menekan tombol saat sedang mengetik di kanvas: ketikan disimpan
          // ke undo dulu, baru aksi tombol berjalan
          onPointerDownCapture={exitTextEditing}
          onFocusCapture={exitTextEditing}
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
          {/* Tambah teks: selalu aktif, tidak butuh seleksi (Langkah 25) */}
          <ToolButton label="Tambah teks" onClick={() => void addText()} disabled={false}>
            <TextAddIcon />
          </ToolButton>
          <ToolButton label="Duplikat" onClick={() => void duplicate()} disabled={!hasSelection}>
            <DuplicateIcon />
          </ToolButton>
          <ToolButton label="Cermin" onClick={flipHorizontal} disabled={!isImageSelected}>
            <FlipIcon />
          </ToolButton>
          <ToolButton label="Isi area cetak" onClick={fillPrintArea} disabled={!isImageSelected}>
            <FillIcon />
          </ToolButton>
          <ToolButton label="Pas di area cetak" onClick={fitPrintArea} disabled={!hasSelection}>
            <FitIcon />
          </ToolButton>

          {/* Posisi: menunya tampil di bawah kanvas (lihat bawah) */}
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
          <ToolButton
            label="Ganti foto"
            onClick={() => onReplaceModeChange(!isReplacing)}
            disabled={!isImageSelected}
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
        {/* Kanvas kosong (DESIGN.md 5.2, Langkah 30): judul dan dua tombol
            pintas. Pembungkus pointer-events-none agar area lain tembus ke
            kanvas; hanya tombol yang bisa diklik. */}
        {isEmpty && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 px-2 text-center lg:gap-3 lg:px-4">
            <p className="font-semibold text-primary">Kanvas masih kosong</p>
            <div className="flex gap-2 lg:gap-3">
              <EmptyCanvasButton label="Tambah foto" onClick={onRequestUpload}>
                <ImageAddIcon />
              </EmptyCanvasButton>
              <EmptyCanvasButton label="Tambah teks" onClick={() => void addText()}>
                <TextAddIcon />
              </EmptyCanvasButton>
            </div>
          </div>
        )}
      </div>

      {/* Label posisi: bagian kanvas mana yang jatuh di sisi gelas mana */}
      <PositionLabels labels={positionLabels} />

      {/* Menu Posisi di bawah kanvas (desktop dan HP), tidak menimpa apa pun,
          supaya hasil perataan dan geseran langsung terlihat (DESIGN.md 5.5) */}
      {isPositionMenuOpen && (
        <PositionMenu
          id={positionMenuId}
          onAlign={align}
          onNudge={nudge}
          onClose={closePositionMenu}
          buttonRef={positionButtonRef}
        />
      )}

      {/* Panel Teks: hanya saat teks terpilih, dalam alur halaman (DESIGN.md 5.8) */}
      {isTextSelected && textProps && (
        <TextPanel
          textProps={textProps}
          onChange={updateText}
          onFocus={beginTextEdit}
          onCommit={commitTextEdit}
          onFontChange={(fontId) => void setFont(fontId)}
          onColorChange={setTextColor}
          onColorPreview={previewTextColor}
          onColorCommit={commitTextColor}
          onToggleOutline={toggleOutline}
          onOutlineWidthChange={setOutlineWidth}
          onToggleBold={() => void toggleBold()}
          onToggleItalic={() => void toggleItalic()}
          onAlignChange={setTextAlign}
          onCurvePreview={previewCurve}
          onCurveCommit={commitCurve}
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
