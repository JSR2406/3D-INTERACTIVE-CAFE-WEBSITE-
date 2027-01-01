import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import type { ViewType } from "../catalog";
export default function CameraController({ targetView }: { targetView: ViewType }) {
  const { camera } = useThree();
  useEffect(() => {
    const target = targetView === "espresso" ? { x: -2, y: 1.5, z: 3, yaw: -0.5 }
      : targetView === "pastry" ? { x: 2, y: 1.5, z: 3, yaw: 0.5 } : { x: 0, y: 2, z: 7, yaw: 0 };
    const position = gsap.to(camera.position, { x: target.x, y: target.y, z: target.z, duration: 1.5, ease: "power3.inOut" });
    const rotation = gsap.to(camera.rotation, { x: -0.2, y: target.yaw, z: 0, duration: 1.5, ease: "power3.inOut" });
    return () => { position.kill(); rotation.kill(); };
  }, [camera, targetView]);
  return null;
}
