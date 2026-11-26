"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { SCENE_THEME } from "@/constants/theme";

// Preview 3D gelas (PRD bagian 4 dan 8, Langkah 7).
// Hanya berjalan di browser: dimuat lewat dynamic(..., { ssr: false }).

const DEG = Math.PI / 180;
const SEGMENTS = 64; // kehalusan keliling silinder

// Area cetak sedikit lebih besar dari badan agar tidak bertumpuk (PRD bagian 4)
const PRINT_RADIUS_SCALE = 1.002;

// Awal busur area cetak. three.js mengukur theta dari sumbu +Z
// (menghadap kamera) berputar ke arah +X (kanan).
// - Mug 270 derajat mulai 135 derajat: celah 45-135 derajat, berpusat di 90 = sisi kanan.
// - Tumbler 360 derajat mulai 180 derajat: garis sambungan di belakang.
const MUG_THETA_START = 135 * DEG;
const TUMBLER_THETA_START = 180 * DEG;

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

type Viewer3DProps = {
  radius: number;
  height: number;
  hasHandle: boolean;
  printArcDeg: number;
};

export default function Viewer3D({
  radius,
  height,
  hasHandle,
  printArcDeg,
}: Viewer3DProps) {
  const printRadius = radius * PRINT_RADIUS_SCALE;
  const printArc = printArcDeg * DEG;
  const thetaStart = hasHandle ? MUG_THETA_START : TUMBLER_THETA_START;

  return (
    <div className="aspect-square w-full overflow-hidden rounded-xl border border-line bg-white">
      <Canvas
        camera={{ position: [0, 1, 6], fov: 45 }} // PRD bagian 14
        dpr={[1, 2]}
        frameloop="demand" // gambar ulang hanya saat ada perubahan (hemat baterai)
        gl={{ preserveDrawingBuffer: true }} // agar screenshot (Langkah 10) tidak hitam
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 4]} intensity={1} />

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

        {/* Area cetak: silinder terbuka selebar sudut cetak (tekstur di Langkah 8) */}
        <mesh>
          <cylinderGeometry
            args={[
              printRadius,
              printRadius,
              height,
              SEGMENTS,
              1,
              true,
              thetaStart,
              printArc,
            ]}
          />
          <meshStandardMaterial
            color={SCENE_THEME.printAreaPlaceholder}
            roughness={0.35}
          />
        </mesh>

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
      </Canvas>
    </div>
  );
}
