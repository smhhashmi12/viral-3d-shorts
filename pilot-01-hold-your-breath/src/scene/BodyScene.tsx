import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import {
  forwardRef,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import * as THREE from 'three';
import { clamp, pulseAt, range, seeded } from '../lib/animation';

type Point3 = [number, number, number];

const COLORS = {
  shell: '#6de7e0',
  shellDark: '#173f52',
  cyan: '#58e6f5',
  cyanBright: '#b8fbff',
  coral: '#f66f7d',
  coralDark: '#9e384f',
  amber: '#ffbd59',
  pink: '#ff7ca8',
  bone: '#b9fff4',
  ink: '#07131f',
  heart: '#f04462',
};

const Tube = memo(
  ({
    points,
    radius,
    color,
    opacity = 1,
    emissive = '#000000',
    emissiveIntensity = 0,
  }: {
    points: Point3[];
    radius: number;
    color: string;
    opacity?: number;
    emissive?: string;
    emissiveIntensity?: number;
  }) => {
    const pointKey = points.flat().join(',');
    const geometry = useMemo(
      () =>
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
          36,
          radius,
          8,
          false,
        ),
      // The serialized coordinates keep inline, static paths referentially stable.
      [pointKey, radius],
    );

    useEffect(() => () => geometry.dispose(), [geometry]);

    return (
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.48}
          depthWrite={opacity > 0.5}
        />
      </mesh>
    );
  },
);
Tube.displayName = 'Tube';

const BackgroundDust = () => {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const dummy = new THREE.Object3D();
    for (let index = 0; index < 42; index += 1) {
      dummy.position.set(
        (seeded(index, 1) - 0.5) * 12,
        (seeded(index, 2) - 0.5) * 12,
        -2 - seeded(index, 3) * 5,
      );
      const scale = 0.5 + seeded(index, 4) * 1.8;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      ref.current.setMatrixAt(index, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 42]}>
      <sphereGeometry args={[0.022, 6, 6]} />
      <meshBasicMaterial color="#5dc9d6" transparent opacity={0.35} />
    </instancedMesh>
  );
};

const Stage = () => (
  <group position={[0, -4.02, -0.25]}>
    <mesh>
      <cylinderGeometry args={[2.6, 2.82, 0.12, 64]} />
      <meshStandardMaterial color="#0d2c3b" roughness={0.72} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[2.25, 0.025, 8, 80]} />
      <meshBasicMaterial color="#2d8b96" transparent opacity={0.6} />
    </mesh>
    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.72, 0.014, 8, 80]} />
      <meshBasicMaterial color="#1f5968" transparent opacity={0.5} />
    </mesh>
  </group>
);

const BRAIN_BLOBS: { position: Point3; scale: Point3 }[] = [
  { position: [-0.4, 0.18, 0], scale: [0.48, 0.42, 0.38] },
  { position: [0.4, 0.18, 0], scale: [0.48, 0.42, 0.38] },
  { position: [-0.36, 0.55, -0.02], scale: [0.45, 0.42, 0.38] },
  { position: [0.36, 0.55, -0.02], scale: [0.45, 0.42, 0.38] },
  { position: [-0.54, -0.14, -0.02], scale: [0.36, 0.4, 0.34] },
  { position: [0.54, -0.14, -0.02], scale: [0.36, 0.4, 0.34] },
  { position: [0, 0.48, 0.22], scale: [0.42, 0.38, 0.32] },
  { position: [0, 0.03, 0.25], scale: [0.45, 0.4, 0.32] },
];

const Brain = ({ active }: { active: number }) => (
  <group position={[0, 3.5, -0.14]} scale={0.74}>
    {BRAIN_BLOBS.map((blob, index) => (
      <mesh key={index} position={blob.position} scale={blob.scale}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial
          color={index % 2 === 0 ? '#ff89ad' : '#f578a1'}
          emissive="#ff386f"
          emissiveIntensity={0.08 + active * 0.75}
          roughness={0.62}
        />
      </mesh>
    ))}
    <Tube
      points={[
        [-0.52, 0.18, 0.35],
        [-0.2, 0.34, 0.4],
        [0, 0.15, 0.43],
        [0.25, 0.34, 0.4],
        [0.52, 0.18, 0.35],
      ]}
      radius={0.025}
      color="#b84470"
      opacity={0.8}
    />
  </group>
);

const Face = ({ strain, release }: { strain: number; release: number }) => {
  const eyeOpen = 1 + strain * 0.65;
  return (
    <group position={[0, 3.15, 0]}>
      {[-0.36, 0.36].map((x) => (
        <group key={x} position={[x, 0.02, 0.79]} scale={[1, eyeOpen, 1]}>
          <mesh scale={[0.16, 0.12, 0.07]}>
            <sphereGeometry args={[1, 18, 12]} />
            <meshStandardMaterial color="#e9ffff" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.01, 0.073]} scale={[0.06, 0.065, 0.035]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshBasicMaterial color="#092131" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.16, 0.87]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.075, 0.2, 12]} />
        <meshStandardMaterial color="#55b9bb" roughness={0.6} />
      </mesh>
      <mesh
        position={[0, -0.46, 0.82]}
        scale={[0.24 + release * 0.04, 0.035 + release * 0.14 + strain * 0.035, 0.045]}
      >
        <sphereGeometry args={[1, 20, 12]} />
        <meshBasicMaterial color="#133040" />
      </mesh>
      {[-0.36, 0.36].map((x) => (
        <mesh
          key={x}
          position={[x, 0.25 + strain * 0.04, 0.82]}
          rotation={[0, 0, x > 0 ? -0.12 - strain * 0.18 : 0.12 + strain * 0.18]}
        >
          <boxGeometry args={[0.3, 0.035, 0.035]} />
          <meshBasicMaterial color="#194353" />
        </mesh>
      ))}
    </group>
  );
};

const Lung = ({
  side,
  chemistry,
  release,
}: {
  side: -1 | 1;
  chemistry: number;
  release: number;
}) => {
  const breathing = release * Math.sin((release - 0.1) * Math.PI) * 0.06;
  const color = new THREE.Color('#f57883').lerp(new THREE.Color('#c85f73'), chemistry * 0.38);
  return (
    <group
      position={[side * 0.69, 0.73, 0.04]}
      rotation={[0, 0, side * -0.08]}
      scale={[1 + breathing, 1 + breathing, 1 + breathing]}
    >
      <mesh scale={[0.64, 0.92, 0.43]}>
        <sphereGeometry args={[1, 26, 20]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      <mesh position={[side * 0.04, -0.48, 0]} scale={[0.69, 0.59, 0.46]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      <mesh position={[side * -0.07, 0.63, -0.01]} scale={[0.38, 0.48, 0.34]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      <Tube
        points={[
          [side * -0.42, 0.72, 0.35],
          [side * -0.26, 0.25, 0.43],
          [side * -0.06, -0.12, 0.45],
          [side * 0.12, -0.55, 0.38],
        ]}
        radius={0.055}
        color="#ffd4d3"
        opacity={0.68}
      />
      <Tube
        points={[
          [side * -0.22, 0.18, 0.42],
          [side * 0.12, 0.22, 0.39],
          [side * 0.32, 0.45, 0.27],
        ]}
        radius={0.035}
        color="#ffd4d3"
        opacity={0.6}
      />
      <Tube
        points={[
          [side * -0.08, -0.08, 0.44],
          [side * 0.2, -0.18, 0.39],
          [side * 0.4, -0.36, 0.25],
        ]}
        radius={0.034}
        color="#ffd4d3"
        opacity={0.6}
      />
    </group>
  );
};

const Airways = () => (
  <group>
    <Tube
      points={[
        [0, 2.48, 0.06],
        [0, 1.85, 0.06],
        [0, 1.35, 0.06],
      ]}
      radius={0.13}
      color="#a6f4ec"
    />
    {[-1, 1].map((side) => (
      <Tube
        key={side}
        points={[
          [0, 1.38, 0.06],
          [side * 0.18, 1.22, 0.07],
          [side * 0.5, 0.98, 0.1],
          [side * 0.69, 0.64, 0.13],
        ]}
        radius={0.095}
        color="#a6f4ec"
      />
    ))}
    {[1.48, 1.67, 1.86, 2.05, 2.24].map((y) => (
      <mesh key={y} position={[0, y, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.135, 0.018, 6, 20]} />
        <meshBasicMaterial color="#4ca8a8" />
      </mesh>
    ))}
  </group>
);

const RIB_PATHS: Point3[][] = [0, 1, 2, 3].flatMap((row) => {
  const y = 1.35 - row * 0.43;
  return [-1, 1].map((side) => [
    [side * 0.2, y, -0.35],
    [side * 0.95, y + 0.04, -0.12],
    [side * 1.36, y - 0.12, 0.12],
    [side * 1.25, y - 0.3, 0.42],
  ] as Point3[]);
});

const Ribs = () => (
  <group>
    {RIB_PATHS.map((points, index) => (
      <Tube key={index} points={points} radius={0.035} color={COLORS.bone} opacity={0.2} />
    ))}
  </group>
);

const Diaphragm = ({ contraction }: { contraction: number }) => (
  <group position={[0, -0.57 - contraction * 0.18, 0.03]} scale={[1, 1 - contraction * 0.38, 1]}>
    <mesh scale={[1.43, 0.47, 0.64]}>
      <sphereGeometry args={[1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial
        color={COLORS.amber}
        emissive="#ff7b32"
        emissiveIntensity={0.08 + contraction * 0.9}
        roughness={0.54}
        side={THREE.DoubleSide}
      />
    </mesh>
    <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.43, 0.64, 1]}>
      <torusGeometry args={[1, 0.035, 8, 48]} />
      <meshBasicMaterial color="#ffd892" transparent opacity={0.75} />
    </mesh>
  </group>
);

const NERVE_POINTS: Point3[] = [
  [0, 3.05, -0.2],
  [0, 2.35, -0.26],
  [0, 1.65, -0.3],
  [0, 0.65, -0.25],
  [0, -0.48, -0.04],
];

const NerveSignals = ({ active, time }: { active: number; time: number }) => {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(NERVE_POINTS.map((point) => new THREE.Vector3(...point))),
    [],
  );

  return (
    <group visible={active > 0.01}>
      <Tube
        points={NERVE_POINTS}
        radius={0.035}
        color="#ffcf67"
        opacity={active * 0.55}
        emissive="#ff9d3f"
        emissiveIntensity={active}
      />
      {[0, 1, 2, 3].map((index) => {
        const progress = ((time * 0.72 + index * 0.25) % 1 + 1) % 1;
        const position = curve.getPoint(progress);
        return (
          <mesh key={index} position={position} scale={0.07 + active * 0.045}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#fff0a8" transparent opacity={active} />
          </mesh>
        );
      })}
    </group>
  );
};

const Molecule = ({
  kind,
  position,
  scale,
  opacity,
}: {
  kind: 'oxygen' | 'carbon';
  position: Point3;
  scale: number;
  opacity: number;
}) => {
  const isOxygen = kind === 'oxygen';
  return (
    <group position={position} scale={scale} visible={opacity > 0.01}>
      <mesh position={[-0.1, 0, 0]}>
        <sphereGeometry args={[0.105, 12, 10]} />
        <meshStandardMaterial
          color={isOxygen ? COLORS.cyan : COLORS.amber}
          emissive={isOxygen ? '#1ca9cf' : '#e66e24'}
          emissiveIntensity={0.35}
          transparent
          opacity={opacity}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0.1, 0, 0]}>
        <sphereGeometry args={[0.105, 12, 10]} />
        <meshStandardMaterial
          color={isOxygen ? COLORS.cyan : COLORS.amber}
          emissive={isOxygen ? '#1ca9cf' : '#e66e24'}
          emissiveIntensity={0.35}
          transparent
          opacity={opacity}
          roughness={0.4}
        />
      </mesh>
      {!isOxygen && (
        <mesh>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#384454" transparent opacity={opacity} roughness={0.5} />
        </mesh>
      )}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.2, 8]} />
        <meshBasicMaterial color="#d9f6f2" transparent opacity={opacity * 0.65} />
      </mesh>
    </group>
  );
};

const GasField = ({ time }: { time: number }) => {
  const chemistry = range(time, 3.4, 10.2);
  return (
    <group position={[0, 0, 0.65]}>
      {Array.from({ length: 9 }, (_, index) => {
        const phase = time * 0.22 + index / 9;
        const angle = phase * Math.PI * 2;
        const opacity = 0.22 + (1 - chemistry * 0.68) * 0.7;
        return (
          <Molecule
            key={`o-${index}`}
            kind="oxygen"
            position={[
              Math.cos(angle) * (1.15 + seeded(index, 7) * 0.45),
              0.62 + Math.sin(angle) * 1.2,
              0.22 + seeded(index, 8) * 0.25,
            ]}
            scale={(0.62 + seeded(index, 9) * 0.3) * (1 - chemistry * 0.25)}
            opacity={opacity}
          />
        );
      })}
      {Array.from({ length: 10 }, (_, index) => {
        const phase = time * 0.16 + index / 10;
        const angle = -phase * Math.PI * 2;
        const arrival = range(chemistry, index / 13, index / 13 + 0.35);
        return (
          <Molecule
            key={`c-${index}`}
            kind="carbon"
            position={[
              Math.cos(angle) * (1.2 + seeded(index, 10) * 0.5),
              0.55 + Math.sin(angle) * 1.25,
              0.28 + seeded(index, 11) * 0.28,
            ]}
            scale={(0.58 + seeded(index, 12) * 0.35) * arrival}
            opacity={arrival * 0.94}
          />
        );
      })}
    </group>
  );
};

const Heart = ({ next, time }: { next: number; time: number }) => {
  const beat = next * pulseAt(time % 0.72, 0.08, 0.07);
  const mainColor = new THREE.Color('#79394a').lerp(new THREE.Color(COLORS.heart), next);
  const upperColor = new THREE.Color('#653642').lerp(new THREE.Color('#d93b58'), next);
  return (
    <group
      position={[0.12, 0.55, 0.54]}
      rotation={[0.05, 0, -0.28]}
      scale={0.5 + next * 0.27 + beat * 0.12}
    >
      <mesh scale={[0.34, 0.47, 0.3]}>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial
          color={mainColor}
          emissive="#ff274f"
          emissiveIntensity={0.01 + next * (0.28 + beat * 0.4)}
          roughness={0.56}
        />
      </mesh>
      <mesh position={[-0.12, 0.33, 0]} scale={[0.22, 0.28, 0.24]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial
          color={upperColor}
          emissive="#ff274f"
          emissiveIntensity={next * 0.24}
          roughness={0.58}
        />
      </mesh>
      <Tube
        points={[
          [0.04, 0.38, 0],
          [0.02, 0.62, 0],
          [0.18, 0.73, -0.02],
        ]}
        radius={0.085}
        color={next > 0.25 ? '#ef6577' : '#79394a'}
      />
    </group>
  );
};

const AirRelease = ({ release }: { release: number }) => (
  <group visible={release > 0.01}>
    {Array.from({ length: 8 }, (_, index) => {
      const progress = (release * 1.4 + index / 8) % 1;
      return (
        <mesh
          key={index}
          position={[
            (seeded(index, 20) - 0.5) * 0.28 + progress * 0.3,
            2.68 + (seeded(index, 21) - 0.5) * 0.16 + progress * 0.3,
            0.94 + progress * 2.2,
          ]}
          scale={(1 - progress) * 0.08 * release}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color={COLORS.cyanBright} transparent opacity={(1 - progress) * release} />
        </mesh>
      );
    })}
  </group>
);

const Character = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const chemistry = range(time, 3.4, 10.2);
  const brainActive = range(time, 10.4, 11.2) * (1 - range(time, 20.7, 21));
  const strain = range(time, 20.8, 23.2) * (1 - range(time, 33.3, 34.2));
  const contractions = [22.8, 24.05, 25.3, 26.55, 27.7].reduce(
    (sum, center) => sum + pulseAt(time, center, 0.12),
    0,
  );
  const contraction = clamp(contractions) * strain;
  const release = range(time, 33.35, 34.1) * (1 - range(time, 35.55, 36));
  const next = range(time, 36, 36.25);

  return (
    <group
      position={[0, -1.08 + contraction * 0.025, 0]}
      rotation={[0, -0.04, contraction * 0.008 * (Math.floor(time * 10) % 2 === 0 ? 1 : -1)]}
    >
      <Brain active={brainActive} />
      <NerveSignals active={Math.max(brainActive, strain * 0.65)} time={time} />
      <Airways />
      <Lung side={-1} chemistry={chemistry} release={release} />
      <Lung side={1} chemistry={chemistry} release={release} />
      <Heart next={next} time={time} />
      <Diaphragm contraction={contraction} />
      <Ribs />
      <GasField time={time} />

      <mesh position={[0, 0.35, -0.03]} scale={[1.63, 2.02, 0.76]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial
          color={COLORS.shell}
          transparent
          opacity={0.105}
          roughness={0.25}
          metalness={0.05}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 3.15, -0.02]} scale={[1.04, 1.2, 0.85]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial
          color={COLORS.shell}
          transparent
          opacity={0.15}
          roughness={0.26}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 2.13, -0.02]}>
        <capsuleGeometry args={[0.38, 0.62, 8, 20]} />
        <meshStandardMaterial
          color={COLORS.shell}
          transparent
          opacity={0.18}
          depthWrite={false}
          roughness={0.35}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 1.67, 0.42, -0.04]} rotation={[0, 0, side * -0.12]}>
            <capsuleGeometry args={[0.27, 2.35, 8, 18]} />
            <meshStandardMaterial
              color={COLORS.shell}
              transparent
              opacity={0.16}
              depthWrite={false}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[side * 0.67, -2.47, -0.06]}>
            <capsuleGeometry args={[0.48, 1.7, 8, 18]} />
            <meshStandardMaterial
              color={COLORS.shell}
              transparent
              opacity={0.13}
              depthWrite={false}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
      <Face strain={strain} release={release} />
      <AirRelease release={release} />
    </group>
  );
};

export const BodyScene = forwardRef<HTMLCanvasElement>(function BodyScene(_props, ref) {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      ref={ref}
      width={width}
      height={height}
      dpr={1}
      camera={{ position: [0, 0.25, 14.5], fov: 34, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={[COLORS.ink]} />
      <fog attach="fog" args={[COLORS.ink, 16, 36]} />
      <ambientLight intensity={0.62} color="#c5e8ff" />
      <directionalLight position={[4, 6, 7]} intensity={2.4} color="#fff0df" />
      <directionalLight position={[-5, 2, 1]} intensity={1.45} color="#62c9ff" />
      <pointLight position={[0, -2, 4]} intensity={10} distance={12} color="#36d4c4" />
      <BackgroundDust />
      <gridHelper args={[20, 24, '#174c59', '#102d3b']} position={[0, -4.08, -1]} />
      <Stage />
      <Character />
    </ThreeCanvas>
  );
});
