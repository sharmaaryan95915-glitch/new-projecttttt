import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneProps } from './Lazy3D';

const HALF = 0.7; // half the side of each rounded square (centre line of the tube)
const CORNER = 0.32; // corner radius
const TUBE = 0.16; // tube radius
const TILT = 0.5; // how far each link leans, so they weave through each other

/** Dense points around a rounded square, counter-clockwise from the middle of the bottom edge. */
function perimeter(steps = 480): THREE.Vector2[] {
  const h = HALF;
  const r = CORNER;
  const straight = h - r;
  const arc = (Math.PI / 2) * r;
  const total = straight * 2 + arc;
  const pts: THREE.Vector2[] = [];
  // corner centre and the angle where its arc starts
  const corners: [number, number, number][] = [
    [h - r, -h + r, -Math.PI / 2],
    [h - r, h - r, 0],
    [-h + r, h - r, Math.PI / 2],
    [-h + r, -h + r, Math.PI],
  ];
  const per = steps / 4;
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i < per; i++) {
      // half an edge into the corner, the arc, then half of the next edge
      const d = (i / per) * total;
      if (d < straight) {
        const sx = cx + Math.cos(a0) * r;
        const sy = cy + Math.sin(a0) * r;
        pts.push(new THREE.Vector2(sx + Math.sin(a0) * (straight - d), sy - Math.cos(a0) * (straight - d)));
      } else if (d < straight + arc) {
        const a = a0 + (d - straight) / r;
        pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      } else {
        const a = a0 + Math.PI / 2;
        const e = d - straight - arc;
        pts.push(new THREE.Vector2(cx + Math.cos(a) * r - Math.sin(a) * e, cy + Math.sin(a) * r + Math.cos(a) * e));
      }
    }
  }
  return pts;
}

/**
 * One "C"-shaped link: the rounded square with an opening centred at `gapAt`
 * (fraction of the perimeter), tilted about the diagonal so two links interlock.
 */
function useLink(gapAt: number, gapSize: number, center: readonly [number, number], tilt: number) {
  return useMemo(() => {
    const ring = perimeter();
    const n = ring.length;
    const start = gapAt + gapSize / 2;
    const span = 1 - gapSize;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, -1, 0).normalize(), tilt);
    const offset = new THREE.Vector3(center[0], center[1], 0);
    const pts: THREE.Vector3[] = [];
    const count = Math.round(n * span);
    for (let i = 0; i <= count; i++) {
      const f = (start + (i / count) * span) % 1;
      const p = ring[Math.floor(f * n) % n];
      pts.push(new THREE.Vector3(p.x, p.y, 0).applyQuaternion(q).add(offset));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const tube = new THREE.TubeGeometry(curve, 360, TUBE, 32, false);
    return { tube, ends: [pts[0], pts[pts.length - 1]] };
  }, [gapAt, gapSize, center, tilt]);
}

const CYAN_CENTER = [-0.38, 0.38] as const;
const BLUE_CENTER = [0.38, -0.38] as const;

function Link({ color, gapAt, center, tilt }: { color: string; gapAt: number; center: readonly [number, number]; tilt: number }) {
  const { tube, ends } = useLink(gapAt, 0.13, center, tilt);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 }),
    [color],
  );
  const cap = useMemo(() => new THREE.SphereGeometry(TUBE, 32, 16), []);
  return (
    <group>
      <mesh geometry={tube} material={material} />
      {ends.map((p, i) => (
        <mesh key={i} geometry={cap} material={material} position={p} />
      ))}
    </group>
  );
}

function Links({ animate }: { animate: boolean }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const targetX = animate ? state.pointer.y * -0.3 + Math.sin(t * 0.5) * 0.06 : 0;
    const targetY = animate ? state.pointer.x * 0.45 + Math.sin(t * 0.35) * 0.22 : 0;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, delta);
    g.position.y = animate ? Math.sin(t * 0.9) * 0.06 : 0;
  });

  // Cyan link top-left with its opening on the outer left; blue link bottom-right, opening on the outer right.
  return (
    <group ref={group}>
      <Link color="#2EC6EE" gapAt={0.69} center={CYAN_CENTER} tilt={TILT} />
      <Link color="#2F6EF6" gapAt={0.19} center={BLUE_CENTER} tilt={-TILT} />
    </group>
  );
}

export default function LogoScene({ active = true, reducedMotion = false }: SceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -2, 2]} intensity={0.8} color="#9fdcff" />
      <pointLight position={[0, 0, 3]} intensity={5} distance={8} color="#2EC6EE" />
      <hemisphereLight args={['#dff4ff', '#0a1a3a', 0.6]} />
      <Links animate={!reducedMotion} />
    </Canvas>
  );
}
