import { Html } from '@react-three/drei';

interface PictureFrameProps {
  title: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

// Locally drawn geometric café wall art, not an externally loaded photograph.
export default function PictureFrame({ title, position, rotation = [0, 0, 0], scale = [1, 1, 1] }: PictureFrameProps) {
  return <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow><boxGeometry args={[1.05, 1.05, 0.02]} /><meshStandardMaterial color="#1a1412" roughness={0.2} metalness={0.5} /></mesh>
    <mesh position={[0, 0, 0.015]}><planeGeometry args={[0.94, 0.94]} /><meshBasicMaterial color="#e6d5c3" /></mesh>
    <mesh position={[0, 0.12, 0.025]}><circleGeometry args={[0.32, 32]} /><meshBasicMaterial color="#d4a373" /></mesh>
    <mesh position={[0, -0.04, 0.035]}><planeGeometry args={[0.42, 0.22]} /><meshBasicMaterial color="#3d2b1f" /></mesh>
    <mesh position={[0,-0.21,0.028]}><planeGeometry args={[0.57,0.045]} /><meshBasicMaterial color="#3d2b1f" /></mesh>
    <Html position={[0, -0.6, 0.02]} center transform distanceFactor={3}>
      <span aria-hidden="true" className="text-[8px] uppercase tracking-[0.2em] text-white/80 whitespace-nowrap">{title}</span>
    </Html>
  </group>;
}
