"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { PositionLabel } from "@/constants/printLayout";
import {
  NUDGE_SHIFT_MULTIPLIER,
  useFabric,
  type ObjectCounts,
} from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";
import PositionMenu from "./PositionMenu";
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
    selectedText,
    selectedFontId,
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
      {isTextSelected && (
        <TextPanel
          value={selectedText}
          onChange={updateText}
          onFocus={beginTextEdit}
          onCommit={commitTextEdit}
          fontId={selectedFontId}
          onFontChange={(fontId) => void setFont(fontId)}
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
