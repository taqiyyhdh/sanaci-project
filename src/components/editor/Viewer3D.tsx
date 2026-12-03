"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type DirectionalLight,
} from "three";
import { getThetaStartDeg } from "@/constants/printLayout";
import type {
  BambooCap,
  BottleShape,
  LoopCap,
  MugShape,
  ProductShape,
  TumblerShape,
} from "@/constants/products";
import { SCENE_THEME } from "@/constants/theme";
import { capturePreview } from "@/utils/canvasExport";
import type { TextureBridge } from "@/utils/textureBridge";

export type Viewer3DApi = {
  capturePreview: () => Promise<Blob>; // screenshot gelas 3D (PNG)
};

// Preview 3D gelas (PRD bagian 4 dan 8, Langkah 7).
// Hanya berjalan di browser: dimuat lewat dynamic(..., { ssr: false }).

const DEG = Math.PI / 180;
const SEGMENTS = 64; // kehalusan keliling silinder

// Posisi kamera awal (PRD bagian 14) untuk gelas setinggi gelas demo.
// Sejak Langkah 31 diskalakan menurut tinggi gelas (getCameraFraming);
// hasilnya juga dipakai untuk keempat sudut gambar preview ke admin.
const CAMERA_POSITION = [0, 1, 6] as const;

// Intensitas cahaya. three.js (sejak r155) memakai satuan cahaya fisik:
// permukaan putih hanya menerima sekitar 1/π dari intensitas lampu,
// jadi nilai kecil (misalnya 0.4) membuat gelas putih tampak abu-abu.
// Naikkan jika gelas masih abu-abu; turunkan jika foto tampak terlalu terang.
const AMBIENT_INTENSITY = 2; // cahaya rata dari segala arah (semula 0.4)
const KEY_LIGHT_INTENSITY = 1.5; // lampu utama (semula 1)
// Letak lampu utama dilihat dari mata pelanggan: kiri (-x), atas (+y),
// depan (+z). Bayangan jatuh ke sisi seberang: kanan-belakang, seperti
// foto katalog. Semula [3, 5, 4] tetap di ruangan (Langkah 22: ikut kamera).
const KEY_LIGHT_OFFSET = [-3, 5, 4] as const;

// Area cetak sedikit lebih besar dari badan agar tidak bertumpuk (PRD bagian 4)
const PRINT_RADIUS_SCALE = 1.002;


// Seberapa kuat pantulan panel studio (Environment) pada gelas (bahan
// matte). Pada 1, panel studio tampak sebagai bercak silau di semua sisi
// saat diputar. Kekasaran bahan ada di data produk (`shape.roughness`).
const MATTE_ENV_INTENSITY = 0.5;

// Bagian gelap tumbler (cincin dan lingkaran di atas tutup): plastik
// sedikit mengilap, lebih halus dari badan yang matte
const TUMBLER_DARK_ROUGHNESS = 0.5;

// --- geometri-gelas:mulai (Langkah 23-24; diuji di Node, jangan pindah penanda) ---

// Kehalusan lengkung pada profil gelas dan gagang
const ARC_STEPS = 8; // titik per seperempat lingkaran pada profil
const HANDLE_STEPS = 48; // titik di sepanjang lengkung gagang (rapat di sudut D)
const HANDLE_TUBE_SEGMENTS = 64; // segmen tabung gagang di sepanjang lengkung
const HANDLE_RADIAL_SEGMENTS = 16; // segmen keliling penampang gagang

// Cincin tumbler sedikit lebih kecil dari badan, jadi tampak seperti alur
// sambungan antara badan dan tutup
const RING_RADIUS_SCALE = 0.985;
// Lingkaran gelap sedikit di atas permukaan tutup (cegah kedip bertumpuk)
const LID_TOP_OFFSET = 0.002;

// Titik terendah gelas: pembulatan tepi bawah ada di BAWAH area cetak,
// jadi gelas sedikit lebih rendah dari dasar area cetak. Dipakai untuk meja.
function getBottomY(height: number, shape: ProductShape): number {
  // Mug berkaki (Langkah 33): tepi bawah badan membulat, lalu kaki di bawahnya
  if (shape.kind === "mug" && shape.foot) {
    return -height / 2 - shape.foot.stepRound - shape.foot.height;
  }
  // Botol (Langkah 34): badan lurus juga ada di bawah area cetak
  if (shape.kind === "bottle") return getBottleLevels(height, shape).bottom;
  return -height / 2 - shape.baseRound;
}

// Titik tertinggi gelas: bibir mug, atas tutup tumbler, atau puncak lidah
// tutup botol
function getTopY(height: number, shape: ProductShape): number {
  if (shape.kind === "mug") return height / 2 + shape.rimRound;
  if (shape.kind === "bottle") return getBottleLevels(height, shape).top;
  return height / 2 + shape.ringHeight + shape.lidHeight + LID_TOP_OFFSET;
}

// Kamera menyesuaikan tinggi gelas (Langkah 31). CAMERA_POSITION disetel
// untuk gelas demo (tinggi ±3,6 satuan); gelas yang lebih tinggi (tumbler
// stainless ±5,2) tidak muat. Jarak = tinggi gelas x FRAME_MARGIN, minimal
// jarak semula, jadi mug tetap seperti sebelumnya. Kamera memandang tengah
// gelas, bukan tengah area cetak, agar tutup dan dasar sama-sama terlihat.
const FRAME_MARGIN = 1.7; // di fov 45, tinggi terlihat ±1,4 x tinggi gelas
const BASE_MIN_DISTANCE = 4; // batas zoom OrbitControls untuk jarak semula
const BASE_MAX_DISTANCE = 9;

function getCameraFraming(height: number, shape: ProductShape) {
  const bottom = getBottomY(height, shape);
  const top = getTopY(height, shape);
  const centerY = (top + bottom) / 2;
  const [, baseY, baseDistance] = CAMERA_POSITION;
  const scale = Math.max(1, ((top - bottom) * FRAME_MARGIN) / baseDistance);
  return {
    target: [0, centerY, 0] as const,
    // Sudut pandang dari atas tetap sama (tinggi dan jarak diskalakan bersama)
    position: [0, centerY + baseY * scale, baseDistance * scale] as const,
    minDistance: BASE_MIN_DISTANCE * scale,
    maxDistance: BASE_MAX_DISTANCE * scale,
  };
}

// Penyusun profil putar (potongan setengah, x = jarak dari sumbu gelas)
// untuk LatheGeometry
function createProfileBuilder() {
  const points: Vector2[] = [];
  // Tambah titik, lewati yang berimpit (panjang nol membuat normal rusak)
  const add = (x: number, y: number) => {
    const last = points[points.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < 1e-6) return;
    points.push(new Vector2(x, y));
  };
  // Busur lingkaran dari sudut `from` ke `to` (radian, 0 = arah +x)
  const addArc = (cx: number, cy: number, r: number, from: number, to: number) => {
    for (let i = 0; i <= ARC_STEPS; i++) {
      const angle = from + ((to - from) * i) / ARC_STEPS;
      add(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
  };
  return { points, add, addArc };
}

// Profil tumbler (Langkah 24). Dari bawah ke atas: badan (dinding lurus =
// area cetak y ±height/2, tepi bawah membulat), cincin gelap, tutup putih
// (tepi atas membulat). Urutan titik tiap profil: dasar keluar → dinding
// naik → atas ke dalam, jadi semua permukaan menghadap keluar.
function createTumblerParts(radius: number, height: number, shape: TumblerShape) {
  const { lidHeight, lidRound, lidTopRatio, ringHeight, baseRound } = shape;
  const top = height / 2;
  const printBottom = -height / 2;

  const body = createProfileBuilder();
  body.add(0, printBottom - baseRound); // tengah dasar
  body.addArc(radius - baseRound, printBottom, baseRound, -Math.PI / 2, 0); // tepi bawah
  body.add(radius, top); // dinding lurus (area cetak)
  body.add(0, top); // tutup atas badan (tertutup cincin)

  const lidBottom = top + ringHeight;
  const lidTop = lidBottom + lidHeight;
  const lid = createProfileBuilder();
  lid.add(0, lidBottom);
  lid.add(radius, lidBottom);
  lid.addArc(radius - lidRound, lidTop - lidRound, lidRound, 0, Math.PI / 2); // tepi atas
  lid.add(0, lidTop);

  return {
    bodyProfile: body.points,
    lidProfile: lid.points,
    ring: {
      radius: radius * RING_RADIUS_SCALE,
      height: ringHeight,
      centerY: top + ringHeight / 2,
    },
    lidTop: { radius: radius * lidTopRatio, y: lidTop + LID_TOP_OFFSET },
  };
}

// Profil badan mug (potongan setengah, sumbu x = jarak dari sumbu gelas),
// diputar 360° oleh LatheGeometry. Urutan titik: dasar luar → tepi bawah
// membulat → dinding luar → bibir membulat → dinding dalam → dasar dalam.
// Urutan ini membuat permukaan luar menghadap keluar dan permukaan dalam
// menghadap ke rongga. Dinding luar yang lurus = area cetak (y ±height/2).
// `innerStart`: indeks titik pertama permukaan dalam (tepi atas dinding
// dalam); titik sesudahnya berada di rongga mug.
function createMugProfile(
  radius: number,
  height: number,
  shape: MugShape,
): { points: Vector2[]; innerStart: number } {
  const { wallThickness, baseThickness, rimRound, baseRound, foot } = shape;
  const top = height / 2;
  const printBottom = -height / 2;
  // Titik terendah: dasar kaki (mug berkaki) atau tepi bawah badan
  const bottom = foot ? printBottom - foot.stepRound - foot.height : printBottom - baseRound;
  const innerRadius = radius - wallThickness;
  // Lantai dalam. Mug berkaki: tidak lebih rendah dari batas bawah area
  // cetak, karena di bawahnya badan menyempit jadi kaki (lebih sempit dari
  // rongga); kaki menjadi bagian padat di bawah rongga, seperti mug asli.
  const innerFloor = foot
    ? Math.max(bottom + baseThickness, printBottom)
    : bottom + baseThickness;
  const { points, add, addArc } = createProfileBuilder();

  add(0, bottom); // tengah dasar luar
  if (foot) {
    // Mug berkaki (Langkah 33, Jengki): tepi dasar kaki membulat, dinding
    // kaki tegak sedikit lebih sempit dari badan, langkan kecil keluar, lalu
    // tepi bawah badan membulat naik ke dinding area cetak
    const footRadius = radius - foot.inset;
    const footTop = printBottom - foot.stepRound;
    addArc(footRadius - baseRound, bottom + baseRound, baseRound, -Math.PI / 2, 0); // tepi dasar kaki
    add(footRadius, footTop); // dinding kaki
    addArc(radius - foot.stepRound, printBottom, foot.stepRound, -Math.PI / 2, 0); // tepi bawah badan
  } else {
    addArc(radius - baseRound, printBottom, baseRound, -Math.PI / 2, 0); // tepi bawah
  }
  add(radius, top); // dinding luar lurus (area cetak)
  addArc(radius - rimRound, top, rimRound, 0, Math.PI / 2); // bibir, sisi luar
  addArc(innerRadius + rimRound, top, rimRound, Math.PI / 2, Math.PI); // bibir, sisi dalam
  const innerStart = points.length - 1; // titik (innerRadius, top)
  // Dinding dalam turun, lalu sudut dalam membulat ke lantai dalam
  addArc(innerRadius - rimRound, innerFloor + rimRound, rimRound, 0, -Math.PI / 2);
  add(0, innerFloor); // tengah dasar dalam
  return { points, innerStart };
}

// Kesan rongga (ambient occlusion sederhana): permukaan dalam mug makin
// gelap ke arah dasar, seperti mug sungguhan yang dalamnya sedikit
// tertutup bayangan. Disimpan sebagai warna per titik (dikalikan dengan
// warna bahan putih), jadi tetap sama dari sudut mana pun dilihat.
// Nilai warna titik dalam ruang linear: 0,45 tampak ±70% terang di layar.
const INNER_SHADE_MIN = 0.45; // kecerahan di lantai dalam (1 = tanpa bayangan)
const INNER_SHADE_POWER = 0.8; // < 1: mulai menggelap sejak dekat bibir

function createMugBodyGeometry(
  radius: number,
  height: number,
  shape: MugShape,
  segments: number,
): LatheGeometry {
  const { points, innerStart } = createMugProfile(radius, height, shape);
  const geometry = new LatheGeometry(points, segments);
  const top = height / 2;
  const innerFloor = points[points.length - 1].y;

  // Kecerahan per titik profil: luar dan bibir 1, dalam menurun ke dasar
  const shades = points.map((point, j) => {
    if (j < innerStart) return 1;
    const depth = Math.min(Math.max((top - point.y) / (top - innerFloor), 0), 1);
    return 1 - (1 - INNER_SHADE_MIN) * depth ** INNER_SHADE_POWER;
  });

  // LatheGeometry menyusun titik per irisan: indeks = irisan x jumlahProfil + j
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const shade = shades[i % points.length];
    colors.set([shade, shade, shade], i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

// Kotaknya lengkung gagang (superelips) per bentuk: 2 = setengah elips
// biasa (huruf C bulat, Mug Impor, Langkah 32); makin besar makin kotak.
// 3 = huruf D: sisi luar hampir tegak, sudut membulat (mug demo, Jengki).
const HANDLE_SQUARENESS = { d: 3, c: 2 } as const;

// Gagang setengah hati (Mug Boger, Langkah 32, keputusan pengguna setelah
// beberapa revisi: bentuk di foto katalog adalah separuh hati). Separuh
// kanan kurva hati klasik
//   x = 16 sin³t,  y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t,  t = 0..π
// t = 0 = lekuk atas (pangkal atas, menempel di dinding), t = π = ujung
// runcing (pangkal bawah). Lekuk bulat naik ±32% tinggi gagang di atas
// pangkal atas, titik terjauh hampir sejajar pangkal atas, lalu sisi luar
// turun miring ke ujung runcing.
const HEART_STEPS = 32; // titik bantu di sepanjang separuh hati
const HEART_TOP_Y = 5; // y kurva di lekuk atas (t = 0)
const HEART_HEIGHT = 22; // lekuk atas (y 5) ke ujung runcing (y -17)
const HEART_HALF_WIDTH = 16; // x terjauh (t = π/2)

// Titik separuh hati sebagai u = keluar dari dinding (0..1, bagian dari
// jangkauan sumbu) dan v = turun dari pangkal atas (0..1, bagian dari tinggi
// gagang; negatif = di atas pangkal atas)
function heartPoint(t: number) {
  const x = HEART_HALF_WIDTH * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { u: x / HEART_HALF_WIDTH, v: (HEART_TOP_Y - y) / HEART_HEIGHT };
}

// Pangkat superelips dengan tanda tetap: |v|^p, tanda dari v
const signedPow = (value: number, power: number) =>
  Math.sign(value) * Math.abs(value) ** power;

// Lengkung sumbu gagang, menghadap +X (gagang; sejak Langkah 31 juga
// sambungan area cetak mug 360 derajat). Kedua ujung masuk ke tengah tebal
// dinding, jadi sambungan gagang-badan tertutup tanpa celah.
// - 'd' dan 'c': setengah superelips dari atas ke bawah.
// - 'heart': separuh kurva hati (Langkah 32, Mug Boger).
function createHandleCurve(radius: number, shape: MugShape): CatmullRomCurve3 {
  const { style, reach, height, tubeRadius, centerY } = shape.handle;
  const axisReach = reach - tubeRadius; // reach diukur sampai sisi luar tabung
  const halfHeight = height / 2;
  const inside = radius - shape.wallThickness / 2; // tengah tebal dinding
  const topY = centerY + halfHeight;
  const points: Vector3[] = [new Vector3(inside, topY, 0)];

  if (style === "heart") {
    for (let i = 1; i < HEART_STEPS; i++) {
      const { u, v } = heartPoint((Math.PI * i) / HEART_STEPS);
      points.push(new Vector3(radius + axisReach * u, topY - height * v, 0));
    }
    points.push(new Vector3(inside, centerY - halfHeight, 0));
    return new CatmullRomCurve3(points);
  }

  // Bagian atas boleh lebih kotak dari bagian bawah (`topSquareness`,
  // Langkah 33: sudut luar atas gagang Jengki hampir siku, bawahnya tetap
  // melengkung). Di sudut tengah (0°) kedua pangkat bertemu tanpa patahan,
  // karena cos dan sin di sana bernilai 1 dan 0 untuk keduanya.
  const bottomPower = 2 / HANDLE_SQUARENESS[style];
  const topPower = 2 / (shape.handle.topSquareness ?? HANDLE_SQUARENESS[style]);
  for (let i = 0; i <= HANDLE_STEPS; i++) {
    const angle = Math.PI / 2 - (Math.PI * i) / HANDLE_STEPS; // 90° → -90°
    const power = angle > 0 ? topPower : bottomPower;
    // Setengah bawah makin ke bawah makin dekat ke badan (`bottomNarrow`,
    // Langkah 33: sisi luar gagang Jengki miring ke dalam, lubang menyempit
    // ke bawah). 0 = D biasa; di titik terjauh (0°) faktornya 1, jadi mulus.
    const narrow = angle < 0 ? 1 - (shape.handle.bottomNarrow ?? 0) * -Math.sin(angle) : 1;
    points.push(
      new Vector3(
        radius + axisReach * narrow * signedPow(Math.cos(angle), power),
        centerY + halfHeight * signedPow(Math.sin(angle), power),
        0,
      ),
    );
  }
  points.push(new Vector3(inside, centerY - halfHeight, 0));
  return new CatmullRomCurve3(points);
}

// Tebal penampang gagang meruncing di sepanjang lengkung (t: 0 = pangkal
// atas, 1 = pangkal bawah). Mengecil merata (linear) dari atas ke bawah,
// jadi makin ke bawah makin ramping (revisi setelah cek pengguna; semula
// smoothstep yang tetap tebal lama lalu menipis mendadak di dekat ujung).
function taperRadius(start: number, end: number, t: number) {
  return start + (end - start) * t;
}

// Tabung yang tebalnya berubah sepanjang lengkung (gagang 'heart',
// Langkah 32). Seperti TubeGeometry three.js (bingkai Frenet dari lengkung),
// tetapi jari-jari tiap cincin dari taperRadius. Ujung terbuka: keduanya
// tertanam di dinding mug.
function createTaperedTubeGeometry(
  curve: CatmullRomCurve3,
  startRadius: number,
  endRadius: number,
  tubularSegments: number,
  radialSegments: number,
): BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const normal = new Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const r = taperRadius(startRadius, endRadius, t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegments; j++) {
      const angle = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = -Math.cos(angle);
      normal.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z,
      ).normalize();
      normals.push(normal.x, normal.y, normal.z);
      positions.push(center.x + r * normal.x, center.y + r * normal.y, center.z + r * normal.z);
    }
  }

  // Dua segitiga per kotak (urutan sama dengan TubeGeometry three.js)
  for (let i = 1; i <= tubularSegments; i++) {
    for (let j = 1; j <= radialSegments; j++) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1);
      const b = (radialSegments + 1) * i + (j - 1);
      const c = (radialSegments + 1) * i + j;
      const d = (radialSegments + 1) * (i - 1) + j;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  return geometry;
}

// --- Botol (Langkah 34, tumbler aluminium) ---

const TAB_CORNER_RATIO = 0.22; // pembulatan sudut lidah tutup / lebar lidah
// Lubang lidah (dari foto): lubang besar di tengah agak ke bawah, lubang
// kecil di pojok kanan atas tempat karabiner dikaitkan
const TAB_HOLE_CENTER_Y = 0.5; // tengah lubang besar / tinggi lidah
const TAB_SMALL_HOLE = { x: 0.3, y: 0.8, radius: 0.035 }; // x per lebar, y per tinggi

// Ketinggian bagian botol dari bawah ke atas (y = 0 di tengah area cetak)
function getBottleLevels(height: number, shape: BottleShape) {
  const printTop = height / 2;
  const printBottom = -height / 2;
  const bodyBottom = printBottom - shape.bodyBelow; // awal pembulatan dasar ke atas
  const bodyTop = printTop + shape.bodyAbove; // awal bahu
  const neckBottom = bodyTop + shape.shoulderHeight;
  const neckTop = neckBottom + shape.neckHeight;
  const { cap } = shape;
  const common = { bottom: bodyBottom - shape.baseRound, bodyBottom, bodyTop, neckBottom, neckTop };
  if (cap.style === "loop") {
    // Tutup ulir hitam langsung di atas leher, lidah di atasnya (Langkah 34)
    const capTop = neckTop + cap.height;
    return { ...common, collarTop: neckTop, sealTop: neckTop, capTop, bambooTop: capTop, top: capTop + cap.tabHeight };
  }
  // Kerah baja, seal, tutup baja, piringan bambu, lalu pegangan (Langkah 35)
  const collarTop = neckTop + cap.collarHeight;
  const sealTop = collarTop + cap.sealHeight;
  const capTop = sealTop + cap.height;
  const bambooTop = capTop + cap.bambooHeight;
  return { ...common, collarTop, sealTop, capTop, bambooTop, top: bambooTop + cap.handle.rise + cap.handle.wire };
}

// Profil putar badan botol: dasar membulat, badan lurus (area cetak di
// dalamnya), bahu, leher tegak, lalu tertutup di atas (tertutup tutup).
// Bahu `cone` (Langkah 34, aluminium): lengkung sudut `shoulderRound` dari
// badan, lalu kerucut lurus ke leher. Bahu `dome` (Langkah 35, stainless):
// seperempat elips membulat seperti kubah, tegak di badan, mendatar di leher.
function createBottleProfile(radius: number, height: number, shape: BottleShape): Vector2[] {
  const level = getBottleLevels(height, shape);
  const { baseRound, shoulderHeight, neckRadius } = shape;
  const { points, add, addArc } = createProfileBuilder();
  add(0, level.bottom); // tengah dasar
  addArc(radius - baseRound, level.bottom + baseRound, baseRound, -Math.PI / 2, 0); // tepi dasar
  add(radius, level.bodyTop); // badan lurus

  if (shape.shoulderStyle === "dome") {
    for (let i = 1; i <= DOME_STEPS; i++) {
      const t = (Math.PI / 2) * (i / DOME_STEPS);
      add(
        neckRadius + (radius - neckRadius) * Math.cos(t),
        level.bodyTop + shoulderHeight * Math.sin(t),
      );
    }
    add(neckRadius, level.neckTop); // leher
    add(0, level.neckTop); // tutup atas (tertutup tutup)
    return points;
  }

  // Lengkung sudut bahu: busur berpusat di (radius - r, bodyTop), dari arah
  // +x (tegak, menyambung badan) sampai sudut `angle` tempat garis kerucut
  // ke pangkal leher menyinggung busur. Sudut itu dicari dengan bagi dua.
  const r = shape.shoulderRound ?? 0;
  const cx = radius - r;
  const cy = level.bodyTop;
  const neckX = neckRadius;
  const neckY = level.bodyTop + shoulderHeight;
  // Positif jika garis dari titik busur ke pangkal leher masih di luar arah
  // singgung (busur perlu diteruskan)
  const tangentGap = (angle: number) => {
    const ax = cx + r * Math.cos(angle);
    const ay = cy + r * Math.sin(angle);
    const tx = -Math.sin(angle); // arah singgung busur
    const ty = Math.cos(angle);
    return (neckX - ax) * ty - (neckY - ay) * tx;
  };
  let low = 0;
  let high = Math.PI / 2;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (tangentGap(mid) < 0) low = mid;
    else high = mid;
  }
  addArc(cx, cy, r, 0, low); // lengkung sudut
  add(neckX, neckY); // kerucut lurus ke pangkal leher
  add(neckRadius, level.neckTop); // leher
  add(0, level.neckTop); // tutup atas (tertutup tutup hitam)
  return points;
}

// --- Tutup bambu (Langkah 35, tumbler stainless) ---

const DOME_STEPS = 16; // titik di sepanjang bahu kubah
const BAMBOO_EDGE_ROUND = 0.04; // pembulatan tepi atas piringan bambu
const HANDLE_CORNER_STEPS = 10; // titik per sudut atas pegangan
const HANDLE_LINE_STEPS = 6; // titik per sisi lurus pegangan
// Pegangan berporos di tengah tinggi tutup baja; dari poros kawat naik
// miring keluar sampai lebar penuh pada ketinggian ini (di atas poros)
const HANDLE_FLARE_RISE = 0.15;

// Profil putar piringan bambu di atas tutup baja: tepi atas membulat
function createBambooProfile(cap: BambooCap, capTop: number): Vector2[] {
  const { points, add, addArc } = createProfileBuilder();
  const top = capTop + cap.bambooHeight;
  const r = Math.min(BAMBOO_EDGE_ROUND, cap.bambooHeight);
  add(0, capTop);
  add(cap.radius, capTop);
  addArc(cap.radius - r, top - r, r, 0, Math.PI / 2); // tepi atas membulat
  add(0, top);
  return points;
}

// Sumbu kawat pegangan: U terbalik bersudut bulat di bidang depan (z = 0).
// Dari poros kiri di sisi tutup, naik miring keluar ke lebar penuh, tegak
// ke sudut atas yang membulat, mendatar, lalu turun simetris ke poros kanan.
function createBambooHandleCurve(cap: BambooCap, capTop: number, bambooTop: number) {
  const { width, rise, wire, cornerRadius } = cap.handle;
  const pivotX = cap.radius + wire; // kawat menempel di sisi tutup baja
  const pivotY = capTop - cap.height / 2;
  const sideX = width / 2 - wire; // sumbu sisi tegak
  const topY = bambooTop + rise; // sumbu bagian atas
  const flareY = pivotY + HANDLE_FLARE_RISE;
  const c = Math.min(cornerRadius, sideX, topY - flareY);

  const right: Vector3[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    for (let i = 1; i <= HANDLE_LINE_STEPS; i++) {
      const t = i / HANDLE_LINE_STEPS;
      right.push(new Vector3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0));
    }
  };
  // Separuh kanan, dari tengah atas ke poros kanan
  right.push(new Vector3(0, topY, 0));
  line(0, topY, sideX - c, topY); // mendatar
  for (let i = 1; i <= HANDLE_CORNER_STEPS; i++) {
    const a = Math.PI / 2 - (Math.PI / 2) * (i / HANDLE_CORNER_STEPS);
    right.push(new Vector3(sideX - c + c * Math.cos(a), topY - c + c * Math.sin(a), 0));
  }
  line(sideX, topY - c, sideX, flareY); // sisi tegak
  line(sideX, flareY, pivotX, pivotY); // miring ke poros
  const left = right.slice(1).reverse().map((p) => new Vector3(-p.x, p.y, 0));
  return new CatmullRomCurve3([...left, ...right], false, "centripetal");
}

// Lidah pipih di atas tutup: persegi panjang bersudut bulat dengan lubang
// besar dan lubang kecil, ditebalkan (ExtrudeGeometry) lalu dipusatkan.
// Dasar lidah di y = 0 (diletakkan di atas silinder tutup).
function createCapTabGeometry(cap: LoopCap): ExtrudeGeometry {
  const { tabWidth: w, tabHeight: h, tabThickness, holeRadius } = cap;
  const r = w * TAB_CORNER_RATIO;
  const left = -w / 2;
  const right = w / 2;
  const outline = new Shape();
  outline.moveTo(left, 0);
  outline.lineTo(right, 0);
  outline.lineTo(right, h - r);
  outline.absarc(right - r, h - r, r, 0, Math.PI / 2, false);
  outline.lineTo(left + r, h);
  outline.absarc(left + r, h - r, r, Math.PI / 2, Math.PI, false);
  outline.lineTo(left, 0);

  const bigHole = new Path();
  bigHole.absarc(0, h * TAB_HOLE_CENTER_Y, holeRadius, 0, Math.PI * 2, true);
  const smallHole = new Path();
  smallHole.absarc(
    w * TAB_SMALL_HOLE.x,
    h * TAB_SMALL_HOLE.y,
    TAB_SMALL_HOLE.radius,
    0,
    Math.PI * 2,
    true,
  );
  outline.holes.push(bigHole, smallHole);

  const geometry = new ExtrudeGeometry(outline, {
    depth: tabThickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -tabThickness / 2); // tebal dipusatkan di z = 0
  return geometry;
}

// --- geometri-gelas:selesai ---

// --- Meja dan bayangan (Langkah 22). Semua nilai awal; setel di sini. ---

// Meja: piringan krem mendatar yang tepinya memudar ke latar wadah,
// jadi tidak ada garis tepi meja yang kaku
const TABLE_RADIUS = 7;
const TABLE_FADE_START = 0.35; // pudar mulai di 35% radius, habis di tepi
const TABLE_ROUGHNESS = 0.9; // matte, tidak memantulkan lampu
// Seberapa kuat pantulan studio (Environment) ikut menerangi meja.
// Di bawah 1: meja sedikit lebih redup, jadi bayangan jatuh dari lampu
// utama tampak lebih pekat. Hanya meja; cahaya gelas tidak berubah.
const TABLE_ENV_INTENSITY = 0.6;
const TABLE_SEGMENTS = 64;
const TABLE_ALPHA_SIZE = 256; // ukuran tekstur gradasi pudar (px)

// Bayangan jatuh dari lampu utama (memanjang ke satu arah, seperti foto
// produk). PCFSoftShadowMap bawaan R3F membuat tepinya lembut.
const SHADOW_MAP_SIZE = 1024; // makin besar makin halus, makin berat
const SHADOW_CAMERA_BOUNDS = 3.5; // jangkauan bayangan di sekitar gelas
const SHADOW_BIAS = -0.0005; // mencegah garis-garis (shadow acne)
const SHADOW_NORMAL_BIAS = 0.02;

// Bayangan kontak (ContactShadows dari drei): garis gelap tipis di titik
// sentuh gelas dengan meja, yang membuat gelas tampak benar-benar berdiri
const CONTACT_SHADOW_OPACITY = 0.65; // 0 = tak terlihat, 1 = hitam pekat (semula 0,5)
const CONTACT_SHADOW_BLUR = 1.5; // makin besar makin lembut tepinya
const CONTACT_SHADOW_SCALE = 3; // luas bidang bayangan, cukup untuk gagang mug
const CONTACT_SHADOW_RESOLUTION = 512; // ukuran tekstur bayangan (px)

// Jarak kecil di bawah dasar gelas: bayangan kontak di atas meja, dan
// keduanya tidak bertumpuk tepat dengan tutup bawah silinder (kedip)
const CONTACT_SHADOW_OFFSET = 0.001;
const TABLE_OFFSET = 0.002;

// Gradasi radial untuk alphaMap meja: putih = terlihat, hitam = tembus.
// Digambar di kanvas 2D, jadi tidak butuh file gambar.
function createTableAlphaTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TABLE_ALPHA_SIZE;
  canvas.height = TABLE_ALPHA_SIZE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const center = TABLE_ALPHA_SIZE / 2;
    const gradient = ctx.createRadialGradient(
      center,
      center,
      center * TABLE_FADE_START,
      center,
      center,
      center,
    );
    // Hitam/putih di sini bukan warna tampilan, hanya kadar tembus pandang
    gradient.addColorStop(0, "white");
    gradient.addColorStop(1, "black");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, TABLE_ALPHA_SIZE, TABLE_ALPHA_SIZE);
  }
  return new CanvasTexture(canvas);
}

// Lampu utama, sekaligus sumber bayangan jatuh ke meja.
// Lampu IKUT KAMERA (efek meja putar): letaknya selalu sama terhadap mata
// pelanggan, jadi saat 3D diputar terasa seperti gelas berputar di meja
// putar di bawah lampu studio. Bayangan di layar selalu ke kanan-belakang
// (seperti foto katalog) dan keempat sudut gambar preview konsisten.
// Hanya ikut putaran kiri-kanan kamera, tidak naik-turun, jadi tinggi
// lampu dan panjang bayangan tetap.
function KeyLight() {
  const lightRef = useRef<DirectionalLight>(null);

  // Dipasang di scene.onBeforeRender, bukan useFrame: gambar preview 4
  // sudut memanggil gl.render langsung (tanpa useFrame), dan lampu harus
  // ikut kamera di sana juga. Di three.js, onBeforeRender berjalan sebelum
  // peta bayangan dan data lampu dihitung.
  useEffect(() => {
    const light = lightRef.current;
    // Scene = induk paling atas lampu. Diambil lewat ref (bukan useThree)
    // karena aturan lint React melarang mengubah nilai dari hook.
    const scene = light?.parent;
    if (!light || !scene) return;
    const previous = scene.onBeforeRender;
    scene.onBeforeRender = (...args) => {
      previous.apply(scene, args); // pertahankan penanganan sebelumnya, jika ada
      const camera = args[2];
      // Sudut kamera mengelilingi sumbu Y (0 = kamera di depan, +Z)
      const azimuth = Math.atan2(camera.position.x, camera.position.z);
      const cos = Math.cos(azimuth);
      const sin = Math.sin(azimuth);
      const [x, y, z] = KEY_LIGHT_OFFSET;
      light.position.set(x * cos + z * sin, y, -x * sin + z * cos);
      // Matriks dunia scene sudah dihitung sebelum onBeforeRender
      light.updateMatrixWorld();
    };
    return () => {
      scene.onBeforeRender = previous;
    };
  }, []);

  return (
    <directionalLight
      ref={lightRef}
      position={[...KEY_LIGHT_OFFSET]}
      intensity={KEY_LIGHT_INTENSITY}
      castShadow
      shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
      shadow-camera-left={-SHADOW_CAMERA_BOUNDS}
      shadow-camera-right={SHADOW_CAMERA_BOUNDS}
      shadow-camera-top={SHADOW_CAMERA_BOUNDS}
      shadow-camera-bottom={-SHADOW_CAMERA_BOUNDS}
      shadow-camera-near={0.5}
      shadow-camera-far={20}
      shadow-bias={SHADOW_BIAS}
      shadow-normalBias={SHADOW_NORMAL_BIAS}
    />
  );
}

// Meja tempat gelas berdiri. Menerima bayangan jatuh dari lampu utama.
function Table({ y }: { y: number }) {
  const alphaMap = useMemo(() => createTableAlphaTexture(), []);
  useEffect(() => () => alphaMap.dispose(), [alphaMap]);

  return (
    <mesh
      position={[0, y, 0]}
      rotation={[-Math.PI / 2, 0, 0]} // piringan dibuat tegak; rebahkan
      receiveShadow
      // Digambar lebih dulu dari bayangan kontak (keduanya transparan),
      // supaya urutannya tidak berganti-ganti dan berkedip saat diputar
      renderOrder={-1}
    >
      <circleGeometry args={[TABLE_RADIUS, TABLE_SEGMENTS]} />
      <meshStandardMaterial
        color={SCENE_THEME.table}
        roughness={TABLE_ROUGHNESS}
        envMapIntensity={TABLE_ENV_INTENSITY}
        alphaMap={alphaMap}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

type PrintAreaProps = {
  radius: number;
  height: number;
  thetaStart: number;
  thetaLength: number;
  textureBridge: TextureBridge;
  roughness: number; // sama dengan badan gelas
  envMapIntensity: number; // sama dengan badan gelas
};

// Area cetak: silinder terbuka selebar sudut cetak, berlapis tekstur
// dari kanvas 2D (Langkah 8)
function PrintArea({
  radius,
  height,
  thetaStart,
  thetaLength,
  textureBridge,
  roughness,
  envMapIntensity,
}: PrintAreaProps) {
  // frameloop="demand": scene digambar ulang hanya jika diminta
  const invalidate = useThree((state) => state.invalidate);

  const texture = useMemo(() => {
    const tex = new CanvasTexture(textureBridge.getCanvas());
    tex.colorSpace = SRGBColorSpace; // warna foto tidak pudar
    return tex;
  }, [textureBridge]);

  // Setiap kanvas 2D selesai dirender (sudah di-throttle oleh bridge):
  // tandai tekstur perlu diunggah ulang, lalu gambar ulang scene
  useEffect(() => {
    const unsubscribe = textureBridge.subscribe(() => {
      texture.needsUpdate = true;
      invalidate();
    });
    return () => {
      unsubscribe();
      texture.dispose();
    };
  }, [textureBridge, texture, invalidate]);

  return (
    <mesh castShadow>
      <cylinderGeometry
        args={[
          radius,
          radius,
          height,
          SEGMENTS,
          1,
          true,
          thetaStart,
          thetaLength,
        ]}
      />
      <meshStandardMaterial
        map={texture}
        roughness={roughness}
        envMapIntensity={envMapIntensity}
      />
    </mesh>
  );
}

// Badan dan gagang mug (Langkah 23). Geometri dibuat lewat elemen JSX
// (<latheGeometry>, <tubeGeometry>), jadi R3F yang membuang (dispose)
// saat produk berganti. Badan dan gagang menjatuhkan bayangan, tetapi
// tidak menerima bayangan (mencegah belang bayangan diri).
function MugModel({
  radius,
  height,
  shape,
}: {
  radius: number;
  height: number;
  shape: MugShape;
}) {
  // Badan dibuat sendiri (bukan <latheGeometry>) karena perlu warna per
  // titik untuk kesan rongga; jadi dibuang sendiri saat tidak dipakai
  const bodyGeometry = useMemo(
    () => createMugBodyGeometry(radius, height, shape, SEGMENTS),
    [radius, height, shape],
  );
  useEffect(() => () => bodyGeometry.dispose(), [bodyGeometry]);

  const handleCurve = useMemo(
    () => createHandleCurve(radius, shape),
    [radius, shape],
  );
  // Gagang setengah hati meruncing (Mug Boger, Langkah 32): tabung dibuat sendiri, jadi
  // dibuang sendiri saat tidak dipakai. Bentuk lain memakai <tubeGeometry>.
  const { style, tubeRadius, tipRadius } = shape.handle;
  const taperedHandle = useMemo(
    () =>
      style === "heart"
        ? createTaperedTubeGeometry(
            handleCurve,
            tubeRadius,
            tipRadius ?? tubeRadius,
            HANDLE_TUBE_SEGMENTS,
            HANDLE_RADIAL_SEGMENTS,
          )
        : null,
    [style, handleCurve, tubeRadius, tipRadius],
  );
  useEffect(() => () => taperedHandle?.dispose(), [taperedHandle]);

  return (
    <>
      <mesh castShadow geometry={bodyGeometry}>
        <meshStandardMaterial
          color={SCENE_THEME.body}
          vertexColors // warna titik: rongga menggelap ke dasar
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>
      <mesh castShadow geometry={taperedHandle ?? undefined}>
        {!taperedHandle && (
          <tubeGeometry
            args={[
              handleCurve,
              HANDLE_TUBE_SEGMENTS,
              tubeRadius,
              HANDLE_RADIAL_SEGMENTS,
              false,
            ]}
          />
        )}
        <meshStandardMaterial
          color={SCENE_THEME.handle}
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>
    </>
  );
}

// Tumbler (Langkah 24): badan, cincin gelap, tutup putih, dan lingkaran
// gelap di atas tutup. Semua lewat elemen JSX, jadi R3F yang membuang
// geometrinya saat produk berganti. Bagian putih matte seperti mug.
function TumblerModel({
  radius,
  height,
  shape,
}: {
  radius: number;
  height: number;
  shape: TumblerShape;
}) {
  const parts = useMemo(
    () => createTumblerParts(radius, height, shape),
    [radius, height, shape],
  );

  return (
    <>
      <mesh castShadow>
        <latheGeometry args={[parts.bodyProfile, SEGMENTS]} />
        <meshStandardMaterial
          color={SCENE_THEME.body}
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>

      <mesh castShadow position={[0, parts.ring.centerY, 0]}>
        <cylinderGeometry
          args={[parts.ring.radius, parts.ring.radius, parts.ring.height, SEGMENTS]}
        />
        <meshStandardMaterial
          color={SCENE_THEME.lidRing}
          roughness={TUMBLER_DARK_ROUGHNESS}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>

      <mesh castShadow>
        <latheGeometry args={[parts.lidProfile, SEGMENTS]} />
        <meshStandardMaterial
          color={SCENE_THEME.lid}
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>

      {/* Lingkaran gelap di atas tutup; piringan dibuat tegak, rebahkan */}
      <mesh position={[0, parts.lidTop.y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[parts.lidTop.radius, SEGMENTS]} />
        <meshStandardMaterial
          color={SCENE_THEME.lidTop}
          roughness={TUMBLER_DARK_ROUGHNESS}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>
    </>
  );
}

// Bahan logam kerah, tutup, dan pegangan stainless (Langkah 35): baja
// dipoles yang memantulkan panel studio sebagai garis terang tajam.
// Revisi setelah cek pengguna (kurang mengilap): kekasaran 0,3 → 0,15,
// logam 0,9 → 1, pantulan baja diperkuat 1,5x. Revisi kedua (pengguna:
// pantulan tampak hitam): baja yang terlalu seperti cermin memantulkan ruang
// kosong di luar 3 panel studio, yang hitam. Logam 1 → 0,75 dan kekasaran
// 0,15 → 0,2, jadi bagian itu ikut memantulkan warna dasar baja (abu perak).
// Hanya bahan baja; lingkungan scene tidak diubah agar produk lain tetap.
const STEEL_METALNESS = 0.75;
const STEEL_ROUGHNESS = 0.2;
const STEEL_ENV_INTENSITY = 1.5;
// Poros kecil pegangan di kiri-kanan tutup baja
const HANDLE_PIVOT = { radius: 0.035, length: 0.05 } as const;

// Botol (Langkah 34-35): badan putih matte dari profil putar, lalu tutup
// sesuai gaya: `loop` (aluminium: silinder hitam + lidah hitam berlubang;
// karabiner dihapus atas keputusan pengguna) atau `bamboo` (stainless:
// kerah baja, seal abu, tutup baja, piringan bambu, pegangan kawat baja).
function BottleModel({
  radius,
  height,
  shape,
}: {
  radius: number;
  height: number;
  shape: BottleShape;
}) {
  const level = getBottleLevels(height, shape);
  const bodyProfile = useMemo(
    () => createBottleProfile(radius, height, shape),
    [radius, height, shape],
  );

  return (
    <>
      <mesh castShadow>
        <latheGeometry args={[bodyProfile, SEGMENTS]} />
        <meshStandardMaterial
          color={SCENE_THEME.body}
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />
      </mesh>
      {shape.cap.style === "loop" ? (
        <LoopCapModel cap={shape.cap} neckTop={level.neckTop} capTop={level.capTop} />
      ) : (
        <BambooCapModel
          cap={shape.cap}
          neckRadius={shape.neckRadius}
          level={level}
        />
      )}
    </>
  );
}

// Tutup aluminium (Langkah 34): silinder hitam di atas leher dan lidah
// hitam berlubang menghadap depan (+Z)
function LoopCapModel({
  cap,
  neckTop,
  capTop,
}: {
  cap: LoopCap;
  neckTop: number;
  capTop: number;
}) {
  // Lidah dibuat sendiri (ExtrudeGeometry), jadi dibuang sendiri
  const tabGeometry = useMemo(() => createCapTabGeometry(cap), [cap]);
  useEffect(() => () => tabGeometry.dispose(), [tabGeometry]);
  const darkMaterial = (
    <meshStandardMaterial
      color={SCENE_THEME.cap}
      roughness={TUMBLER_DARK_ROUGHNESS}
      envMapIntensity={MATTE_ENV_INTENSITY}
    />
  );

  return (
    <>
      <mesh castShadow position={[0, neckTop + cap.height / 2, 0]}>
        <cylinderGeometry args={[cap.radius, cap.radius, cap.height, SEGMENTS]} />
        {darkMaterial}
      </mesh>
      <mesh castShadow geometry={tabGeometry} position={[0, capTop, 0]}>
        {darkMaterial}
      </mesh>
    </>
  );
}

// Tutup stainless (Langkah 35), dari bawah ke atas: kerah baja di leher,
// seal karet abu, tutup baja lebih lebar, piringan bambu bertepi bulat, dan
// pegangan kawat baja U terbalik berporos di sisi tutup
function BambooCapModel({
  cap,
  neckRadius,
  level,
}: {
  cap: BambooCap;
  neckRadius: number;
  level: ReturnType<typeof getBottleLevels>;
}) {
  const bambooProfile = useMemo(
    () => createBambooProfile(cap, level.capTop),
    [cap, level.capTop],
  );
  const handleCurve = useMemo(
    () => createBambooHandleCurve(cap, level.capTop, level.bambooTop),
    [cap, level.capTop, level.bambooTop],
  );
  const pivotY = level.capTop - cap.height / 2;
  const pivotX = cap.radius + HANDLE_PIVOT.length / 2;
  const steelMaterial = (
    <meshStandardMaterial
      color={SCENE_THEME.steel}
      metalness={STEEL_METALNESS}
      roughness={STEEL_ROUGHNESS}
      envMapIntensity={STEEL_ENV_INTENSITY}
    />
  );

  return (
    <>
      {/* Kerah baja di leher */}
      <mesh castShadow position={[0, level.neckTop + cap.collarHeight / 2, 0]}>
        <cylinderGeometry args={[neckRadius, neckRadius, cap.collarHeight, SEGMENTS]} />
        {steelMaterial}
      </mesh>
      {/* Seal karet abu */}
      <mesh castShadow position={[0, level.collarTop + cap.sealHeight / 2, 0]}>
        <cylinderGeometry args={[cap.sealRadius, cap.sealRadius, cap.sealHeight, SEGMENTS]} />
        <meshStandardMaterial color={SCENE_THEME.seal} roughness={0.7} envMapIntensity={MATTE_ENV_INTENSITY} />
      </mesh>
      {/* Tutup baja */}
      <mesh castShadow position={[0, level.sealTop + cap.height / 2, 0]}>
        <cylinderGeometry args={[cap.radius, cap.radius, cap.height, SEGMENTS]} />
        {steelMaterial}
      </mesh>
      {/* Piringan bambu, tepi atas membulat */}
      <mesh castShadow>
        <latheGeometry args={[bambooProfile, SEGMENTS]} />
        <meshStandardMaterial color={SCENE_THEME.bamboo} roughness={0.8} envMapIntensity={MATTE_ENV_INTENSITY} />
      </mesh>
      {/* Pegangan kawat baja */}
      <mesh castShadow>
        <tubeGeometry args={[handleCurve, 96, cap.handle.wire, 10, false]} />
        {steelMaterial}
      </mesh>
      {/* Poros pegangan di kiri dan kanan tutup (silinder rebah sumbu x) */}
      {[-1, 1].map((side) => (
        <mesh key={side} castShadow position={[side * pivotX, pivotY, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[HANDLE_PIVOT.radius, HANDLE_PIVOT.radius, HANDLE_PIVOT.length, 16]} />
          {steelMaterial}
        </mesh>
      ))}
    </>
  );
}

// Komponen tanpa tampilan di dalam <Canvas>: memberi komponen induk
// fungsi untuk mengambil screenshot 3D (Langkah 10)
function PreviewCapture({
  productName,
  cameraPosition,
  target,
  onReady,
}: {
  productName: string; // ditulis di strip bawah gambar preview
  cameraPosition: readonly [number, number, number]; // posisi kamera awal
  target: readonly [number, number, number]; // titik pandang (tengah gelas)
  onReady: (api: Viewer3DApi) => void;
}) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    onReady({
      capturePreview: async () => {
        try {
          return await capturePreview({
            gl,
            scene,
            camera,
            cameraPosition,
            target,
            productName,
          });
        } finally {
          invalidate(); // gambar ulang tampilan dengan ukuran semula
        }
      },
    });
  }, [onReady, gl, scene, camera, invalidate, productName, cameraPosition, target]);

  return null;
}

type Viewer3DProps = {
  radius: number;
  height: number;
  hasHandle: boolean;
  printArcDeg: number;
  shape: ProductShape; // bentuk di luar area cetak (Langkah 23-24)
  textureBridge: TextureBridge; // sumber tekstur dari kanvas 2D
  productName: string; // untuk strip bawah gambar preview 4 sudut
  onReady: (api: Viewer3DApi) => void;
};

export default function Viewer3D({
  radius,
  height,
  hasHandle,
  printArcDeg,
  shape,
  textureBridge,
  productName,
  onReady,
}: Viewer3DProps) {
  const printRadius = radius * PRINT_RADIUS_SCALE;
  const printArc = printArcDeg * DEG;
  // Awal busur area cetak (penjelasan sudut di src/constants/printLayout.ts,
  // dipakai juga oleh label posisi di bawah kanvas)
  const thetaStart = getThetaStartDeg(hasHandle, printArcDeg) * DEG;
  const bottomY = getBottomY(height, shape); // meja dan bayangan di sini
  const framing = useMemo(() => getCameraFraming(height, shape), [height, shape]);

  return (
    // Latar wadah = latar gambar preview 4 sudut (line-strong), cukup gelap
    // agar gelas putih kontras. Kanvas R3F sendiri tetap transparan.
    // Wadah `relative` + kanvas `absolute`: ukuran kotak hanya ditentukan
    // tata letak. Tanpa ini, <canvas> yang sudah membesar ikut menahan
    // tinggi kotak sehingga kotak tidak bisa mengecil lagi.
    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-line-strong lg:aspect-auto lg:h-full">
      <Canvas
        // Lewat style, bukan className: R3F memasang position: relative
        // sebagai inline style pada pembungkusnya, yang mengalahkan kelas CSS
        style={{ position: "absolute", inset: 0 }}
        camera={{ position: [...framing.position], fov: 45 }} // PRD bagian 14, disesuaikan tinggi gelas
        dpr={[1, 2]}
        frameloop="demand" // gambar ulang hanya saat ada perubahan (hemat baterai)
        gl={{ preserveDrawingBuffer: true }} // agar screenshot (Langkah 10) tidak hitam
        // Aktifkan peta bayangan (bawaan R3F: PCFSoftShadowMap, tepi lembut)
        shadows
        // Tanpa tone mapping: bawaan R3F (ACES Filmic) meredupkan warna terang,
        // sehingga gelas putih tampak abu-abu dan foto ikut pudar
        flat
      >
        <ambientLight intensity={AMBIENT_INTENSITY} />
        <KeyLight />

        {/* Pantulan studio buatan sendiri; tanpa preset agar tidak mengunduh file HDR */}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, -5]} scale={[10, 5, 1]} />
          <Lightformer intensity={1} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
          <Lightformer intensity={1} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
        </Environment>

        {/* Meja tempat gelas berdiri (Langkah 22). Tepinya memudar, jadi di
            sekelilingnya tetap latar wadah; tanpa scene.background, latar
            gambar preview 4 sudut tetap transparan. Meja ikut ke gambar itu. */}
        <Table y={bottomY - TABLE_OFFSET} />

        {/* Bayangan kontak di titik sentuh. frames={1}: dihitung sekali saja,
            karena gelas tidak pernah bergerak (yang berputar hanya kamera). */}
        <ContactShadows
          position={[0, bottomY - CONTACT_SHADOW_OFFSET, 0]}
          opacity={CONTACT_SHADOW_OPACITY}
          blur={CONTACT_SHADOW_BLUR}
          scale={CONTACT_SHADOW_SCALE}
          far={height} // tinggi yang "dilihat" kamera bayangan dari bawah
          resolution={CONTACT_SHADOW_RESOLUTION}
          color={SCENE_THEME.shadow}
          frames={1}
        />

        {/* Bentuk gelas dari data produk: mug (Langkah 23, badan berlubang +
            gagang huruf D) atau tumbler (Langkah 24, badan + cincin + tutup).
            Menjatuhkan bayangan, tetapi tidak menerima bayangan (cegah belang
            bayangan diri). */}
        {shape.kind === "mug" ? (
          <MugModel radius={radius} height={height} shape={shape} />
        ) : shape.kind === "bottle" ? (
          <BottleModel radius={radius} height={height} shape={shape} />
        ) : (
          <TumblerModel radius={radius} height={height} shape={shape} />
        )}

        <PrintArea
          radius={printRadius}
          height={height}
          thetaStart={thetaStart}
          thetaLength={printArc}
          textureBridge={textureBridge}
          roughness={shape.roughness}
          envMapIntensity={MATTE_ENV_INTENSITY}
        />

        <OrbitControls
          enablePan={false}
          target={[...framing.target]}
          minDistance={framing.minDistance}
          maxDistance={framing.maxDistance}
          minPolarAngle={Math.PI / 6} // tidak terlalu dari atas
          // Paling rendah sejajar tengah gelas, jadi kamera tidak pernah
          // turun ke bawah bidang bayangan (semula Math.PI / 2 + 0.3)
          maxPolarAngle={Math.PI / 2}
        />

        <PreviewCapture
          productName={productName}
          cameraPosition={framing.position}
          target={framing.target}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}
