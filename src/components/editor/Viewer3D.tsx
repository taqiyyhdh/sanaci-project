"use client";

import { useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace } from "three";
import { MUG_THETA_START_DEG, TUMBLER_THETA_START_DEG } from "@/constants/printLayout";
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

// Posisi kamera awal (PRD bagian 14). Jarak dan tingginya juga dipakai
// untuk keempat sudut gambar preview yang dikirim ke admin.
const CAMERA_POSITION = [0, 1, 6] as const;

// Intensitas cahaya. three.js (sejak r155) memakai satuan cahaya fisik:
// permukaan putih hanya menerima sekitar 1/π dari intensitas lampu,
// jadi nilai kecil (misalnya 0.4) membuat gelas putih tampak abu-abu.
// Naikkan jika gelas masih abu-abu; turunkan jika foto tampak terlalu terang.
const AMBIENT_INTENSITY = 2; // cahaya rata dari segala arah (semula 0.4)
const KEY_LIGHT_INTENSITY = 1.5; // lampu utama dari kanan atas depan (semula 1)

// Area cetak sedikit lebih besar dari badan agar tidak bertumpuk (PRD bagian 4)
const PRINT_RADIUS_SCALE = 1.002;

// Awal busur area cetak (penjelasan sudut di src/constants/printLayout.ts,
// dipakai juga oleh label posisi di bawah kanvas)
const MUG_THETA_START = MUG_THETA_START_DEG * DEG;
const TUMBLER_THETA_START = TUMBLER_THETA_START_DEG * DEG;

// Gagang mug: torusGeometry [radius cincin, tebal, segmen, segmen, busur]
// (nilai awal PRD bagian 14; setel jika belum pas dengan celah)
const HANDLE_ARGS: [number, number, number, number, number] = [
  0.5,
  0.12,
  16,
  32,
  Math.PI,
];
// Setengah cincin diputar -90 derajat pada sumbu Z agar menghadap ke kanan (+X)
const HANDLE_ROTATION: [number, number, number] = [0, 0, -Math.PI / 2];

type PrintAreaProps = {
  radius: number;
  height: number;
  thetaStart: number;
  thetaLength: number;
  textureBridge: TextureBridge;
};

// Area cetak: silinder terbuka selebar sudut cetak, berlapis tekstur
// dari kanvas 2D (Langkah 8)
function PrintArea({
  radius,
  height,
  thetaStart,
  thetaLength,
  textureBridge,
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
    <mesh>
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
      <meshStandardMaterial map={texture} roughness={0.35} />
    </mesh>
  );
}

// Komponen tanpa tampilan di dalam <Canvas>: memberi komponen induk
// fungsi untuk mengambil screenshot 3D (Langkah 10)
function PreviewCapture({
  productName,
  onReady,
}: {
  productName: string; // ditulis di strip bawah gambar preview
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
            cameraPosition: CAMERA_POSITION,
            productName,
          });
        } finally {
          invalidate(); // gambar ulang tampilan dengan ukuran semula
        }
      },
    });
  }, [onReady, gl, scene, camera, invalidate, productName]);

  return null;
}

type Viewer3DProps = {
  radius: number;
  height: number;
  hasHandle: boolean;
  printArcDeg: number;
  textureBridge: TextureBridge; // sumber tekstur dari kanvas 2D
  productName: string; // untuk strip bawah gambar preview 4 sudut
  onReady: (api: Viewer3DApi) => void;
};

export default function Viewer3D({
  radius,
  height,
  hasHandle,
  printArcDeg,
  textureBridge,
  productName,
  onReady,
}: Viewer3DProps) {
  const printRadius = radius * PRINT_RADIUS_SCALE;
  const printArc = printArcDeg * DEG;
  const thetaStart = hasHandle ? MUG_THETA_START : TUMBLER_THETA_START;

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
        camera={{ position: [...CAMERA_POSITION], fov: 45 }} // PRD bagian 14
        dpr={[1, 2]}
        frameloop="demand" // gambar ulang hanya saat ada perubahan (hemat baterai)
        gl={{ preserveDrawingBuffer: true }} // agar screenshot (Langkah 10) tidak hitam
        // Tanpa tone mapping: bawaan R3F (ACES Filmic) meredupkan warna terang,
        // sehingga gelas putih tampak abu-abu dan foto ikut pudar
        flat
      >
        <ambientLight intensity={AMBIENT_INTENSITY} />
        <directionalLight position={[3, 5, 4]} intensity={KEY_LIGHT_INTENSITY} />

        {/* Pantulan studio buatan sendiri; tanpa preset agar tidak mengunduh file HDR */}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, -5]} scale={[10, 5, 1]} />
          <Lightformer intensity={1} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
          <Lightformer intensity={1} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
        </Environment>

        {/* Badan gelas: silinder penuh */}
        <mesh>
          <cylinderGeometry args={[radius, radius, height, SEGMENTS]} />
          <meshStandardMaterial color={SCENE_THEME.body} roughness={0.35} />
        </mesh>

        <PrintArea
          radius={printRadius}
          height={height}
          thetaStart={thetaStart}
          thetaLength={printArc}
          textureBridge={textureBridge}
        />

        {/* Gagang mug di tengah celah area cetak */}
        {hasHandle && (
          <mesh position={[radius, 0, 0]} rotation={HANDLE_ROTATION}>
            <torusGeometry args={HANDLE_ARGS} />
            <meshStandardMaterial color={SCENE_THEME.handle} roughness={0.35} />
          </mesh>
        )}

        <OrbitControls
          enablePan={false}
          minDistance={4}
          maxDistance={9}
          minPolarAngle={Math.PI / 6} // tidak terlalu dari atas
          maxPolarAngle={Math.PI / 2 + 0.3} // tidak melihat dari bawah
        />

        <PreviewCapture productName={productName} onReady={onReady} />
      </Canvas>
    </div>
  );
}
