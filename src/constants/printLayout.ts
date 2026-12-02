// Letak area cetak di sekeliling gelas. Dipakai bersama oleh Viewer3D
// (geometri) dan Canvas2D (label posisi di bawah kanvas), supaya keduanya
// selalu memakai angka yang sama. Sengaja tanpa three.js agar kanvas tidak
// ikut memuat library 3D.
//
// three.js mengukur sudut (theta) dari sumbu +Z, yaitu sisi yang menghadap
// kamera ("Depan"), berputar ke arah +X ("Kanan").

// Awal busur area cetak (derajat)
// - Mug 270 derajat mulai 135: celah 45-135 derajat, berpusat di 90 = sisi
//   kanan, tempat gagang dipasang.
// - Tumbler 360 derajat mulai 180: garis sambungan di belakang.
export const MUG_THETA_START_DEG = 135;
export const TUMBLER_THETA_START_DEG = 180;

export function getThetaStartDeg(hasHandle: boolean) {
  return hasHandle ? MUG_THETA_START_DEG : TUMBLER_THETA_START_DEG;
}

// Empat sudut tampilan, sama dengan gambar preview 4 sudut (canvasExport.ts)
const VIEW_ANGLES = [
  { label: "Depan", angleDeg: 0 },
  { label: "Kanan", angleDeg: 90 },
  { label: "Belakang", angleDeg: 180 },
  { label: "Kiri", angleDeg: 270 },
] as const;

export type PositionLabel = {
  label: string;
  fraction: number; // 0 = tepi kiri kanvas, 1 = tepi kanan kanvas
};

// Label posisi di bawah kanvas: bagian kanvas mana yang jatuh di sisi gelas
// mana. Posisi sudut θ di kanvas = ((θ - thetaStart + 360) mod 360) / busur.
// Sudut dengan posisi > 1 jatuh di celah gagang, jadi tidak ditampilkan.
export function getPositionLabels({
  hasHandle,
  printArcDeg,
}: {
  hasHandle: boolean;
  printArcDeg: number;
}): PositionLabel[] {
  const thetaStart = getThetaStartDeg(hasHandle);
  const gapDeg = 360 - printArcDeg;
  // Pusat celah (gagang) tepat di tengah celah sebelum awal busur
  const handleCenterDeg = (thetaStart - gapDeg / 2 + 360) % 360;
  const oppositeHandleDeg = (handleCenterDeg + 180) % 360;

  const labels: PositionLabel[] = [];
  for (const view of VIEW_ANGLES) {
    const fraction = ((view.angleDeg - thetaStart + 360) % 360) / printArcDeg;
    if (fraction > 1) continue; // di celah gagang
    const label =
      hasHandle && view.angleDeg === oppositeHandleDeg ? "Seberang gagang" : view.label;
    labels.push({ label, fraction });
  }

  if (hasHandle) {
    // Kedua tepi kanvas mug bertemu di celah gagang
    labels.push({ label: "Gagang", fraction: 0 }, { label: "Gagang", fraction: 1 });
  } else if (printArcDeg >= 360) {
    // Tumbler: tepi kanan menyambung ke tepi kiri, labelnya sama
    const start = labels.find((item) => item.fraction === 0);
    if (start) labels.push({ label: start.label, fraction: 1 });
  }

  return labels.sort((a, b) => a.fraction - b.fraction);
}
