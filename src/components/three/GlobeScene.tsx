import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneProps } from './Lazy3D';
import { useIsNight } from '../../lib/theme';

const R = 1.5;

/** [lat, lon] of the cities marked on the globe; the first is the hub the arcs start from. */
const CITIES: [number, number][] = [
  [28.6139, 77.209], // Delhi
  [19.076, 72.8777], // Mumbai
  [12.9716, 77.5946], // Bengaluru
  [13.0827, 80.2707], // Chennai
  [22.5726, 88.3639], // Kolkata
  [17.385, 78.4867], // Hyderabad
  [26.8467, 80.9462], // Lucknow
  [18.5204, 73.8567], // Pune
  [23.0225, 72.5714], // Ahmedabad
  [26.9124, 75.7873], // Jaipur
  [30.7333, 76.7794], // Chandigarh
  [26.1445, 91.7362], // Guwahati
];

function toVec(lat: number, lon: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

// Rotation that brings central India (≈22°N, 79°E) to face the camera.
const FOCUS = toVec(22, 79);
const BASE_Y = -Math.atan2(FOCUS.x, FOCUS.z);
const BASE_X = THREE.MathUtils.degToRad(22);

function DotSphere({ night }: { night: boolean }) {
  const geometry = useMemo(() => {
    const count = 2600;
    const pos = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const a = golden * i;
      pos.set([Math.cos(a) * rad * R, y * R, Math.sin(a) * rad * R], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial color={night ? '#2EC6EE' : '#2F6EF6'} size={0.028} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

function Arcs() {
  const lines = useMemo(() => {
    const hub = toVec(...CITIES[0]);
    return CITIES.slice(1).map((c) => {
      const end = toVec(...c);
      const mid = hub.clone().add(end).multiplyScalar(0.5);
      mid.setLength(R + hub.distanceTo(end) * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(hub, mid, end);
      const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
      return new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#2EC6EE', transparent: true, opacity: 0.85 }));
    });
  }, []);
  return (
    <>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </>
  );
}

function Markers() {
  const group = useRef<THREE.Group>(null);
  const points = useMemo(() => CITIES.map((c) => toVec(c[0], c[1], R * 1.005)), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((m, i) => {
      if (m.name !== 'pulse') return;
      const k = ((t * 0.6 + i * 0.13) % 1);
      m.scale.setScalar(1 + k * 2.4);
      ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k);
    });
  });
  const dot = useMemo(() => new THREE.SphereGeometry(0.028, 16, 12), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.03, 0.045, 32), []);
  return (
    <group ref={group}>
      {points.map((p, i) => (
        <group key={i}>
          <mesh geometry={dot} position={p}>
            <meshBasicMaterial color={i === 0 ? '#2F6EF6' : '#2EC6EE'} />
          </mesh>
          <mesh name="pulse" geometry={ring} position={p} onUpdate={(m) => m.lookAt(p.clone().multiplyScalar(2))}>
            <meshBasicMaterial color="#2EC6EE" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Globe({ animate }: { animate: boolean }) {
  const night = useIsNight();
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const ty = BASE_Y + (animate ? Math.sin(t * 0.2) * 0.3 + state.pointer.x * 0.35 : 0);
    const tx = BASE_X + (animate ? state.pointer.y * -0.2 : 0);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ty, 2, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tx, 2, delta);
  });
  return (
    <group ref={group} rotation={[BASE_X, BASE_Y, 0]}>
      {/* soft solid core so the back dots read as depth */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 48]} />
        <meshBasicMaterial color={night ? '#0b1a3a' : '#f4f9ff'} />
      </mesh>
      <DotSphere night={night} />
      <Arcs />
      <Markers />
    </group>
  );
}

export default function GlobeScene({ active = true, reducedMotion = false }: SceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 4.6], fov: 40 }}
      flat
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 3, 5]} intensity={1.2} />
      <Globe animate={!reducedMotion} />
    </Canvas>
  );
}
