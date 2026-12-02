"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace, type DirectionalLight } from "three";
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
const KEY_LIGHT_INTENSITY = 1.5; // lampu utama (semula 1)
// Letak lampu utama dilihat dari mata pelanggan: kiri (-x), atas (+y),
// depan (+z). Bayangan jatuh ke sisi seberang: kanan-belakang, seperti
// foto katalog. Semula [3, 5, 4] tetap di ruangan (Langkah 22: ikut kamera).
const KEY_LIGHT_OFFSET = [-3, 5, 4] as const;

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
        <Table y={-height / 2 - TABLE_OFFSET} />

        {/* Bayangan kontak di titik sentuh. frames={1}: dihitung sekali saja,
            karena gelas tidak pernah bergerak (yang berputar hanya kamera). */}
        <ContactShadows
          position={[0, -height / 2 - CONTACT_SHADOW_OFFSET, 0]}
          opacity={CONTACT_SHADOW_OPACITY}
          blur={CONTACT_SHADOW_BLUR}
          scale={CONTACT_SHADOW_SCALE}
          far={height} // tinggi yang "dilihat" kamera bayangan dari bawah
          resolution={CONTACT_SHADOW_RESOLUTION}
          color={SCENE_THEME.shadow}
          frames={1}
        />

        {/* Badan gelas: silinder penuh. Menjatuhkan bayangan, tetapi tidak
            menerima bayangan (mencegah belang bayangan diri). */}
        <mesh castShadow>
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
          <mesh position={[radius, 0, 0]} rotation={HANDLE_ROTATION} castShadow>
            <torusGeometry args={HANDLE_ARGS} />
            <meshStandardMaterial color={SCENE_THEME.handle} roughness={0.35} />
          </mesh>
        )}

        <OrbitControls
          enablePan={false}
          minDistance={4}
          maxDistance={9}
          minPolarAngle={Math.PI / 6} // tidak terlalu dari atas
          // Paling rendah sejajar tengah gelas, jadi kamera tidak pernah
          // turun ke bawah bidang bayangan (semula Math.PI / 2 + 0.3)
          maxPolarAngle={Math.PI / 2}
        />

        <PreviewCapture productName={productName} onReady={onReady} />
      </Canvas>
    </div>
  );
}
