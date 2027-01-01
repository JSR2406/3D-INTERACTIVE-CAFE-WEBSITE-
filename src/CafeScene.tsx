import { Suspense, useEffect } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, PresentationControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import CameraController from "./components/CameraController";
import EspressoMachine from "./components/EspressoMachine";
import PastryCase from "./components/PastryCase";
import FloatingIcons from "./components/FloatingIcons";
import CoffeeBeans from "./components/CoffeeBeans";
import PictureFrame from "./components/PictureFrame";
import type { ViewType } from "./catalog";

function ContextGuard({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    const lost = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [canvas, onFailure]);
  return null;
}

export default function CafeScene({ activeView, setActiveView, isNight, visible, onFailure }: {
  activeView: ViewType; setActiveView: (view: ViewType) => void; isNight: boolean; visible: boolean; onFailure: () => void;
}) {
  const ambientIntensity = isNight ? 0.3 : 0.65;
  const spotIntensity = isNight ? 2 : 1.5;
  return (<Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 2, 7], fov: 45 }}>
          <ContextGuard onFailure={onFailure} />
          <Suspense fallback={null}>
            <CameraController targetView={activeView} />
            
            <ambientLight intensity={ambientIntensity} />
            <spotLight 
              position={[10, 10, 10]} 
              angle={0.15} 
              penumbra={1} 
              intensity={spotIntensity} 
              castShadow shadow-mapSize={[1024, 1024]}
              color={isNight ? '#ffaa44' : '#ffffff'}
            />
            
            <hemisphereLight args={['#f5d6af', '#2c1e1a', isNight ? 0.35 : 0.85]} />

            <PresentationControls
              global
              snap
              rotation={[0, 0, 0]}
              polar={[-Math.PI / 6, Math.PI / 6]}
              azimuth={[-Math.PI / 4, Math.PI / 4]}
            >
              <group position={[0, -1, 0]}>
                <FloatingIcons />
                <CoffeeBeans count={30} />
                
                {/* Background Pictures */}
                <PictureFrame 

                  title="Artisanal Roasts"
                  position={[-5, 2, -5]} 
                  rotation={[0, 0.5, 0]}
                  scale={[1.5, 1.5, 1]}
                />
                <PictureFrame 

                  title="Morning Vibe"
                  position={[5, 2.5, -6]} 
                  rotation={[0, -0.4, 0]}
                  scale={[1.2, 1.2, 1]}
                />

                <EspressoMachine 
                  position={[-2, 0.5, 0]} 
                  onClick={() => setActiveView('espresso')} 
                  isNight={isNight}
                  isBrewing={activeView === 'espresso'}
                />
                <PastryCase 
                  position={[2, 0.5, 0]} 
                  onClick={() => setActiveView('pastry')} 
                  isNight={isNight}
                />
                
                <ContactShadows 
                  position={[0, -0.5, 0]} resolution={128} frames={1} 
                  opacity={isNight ? 0.6 : 0.4} 
                  scale={10} 
                  blur={2} 
                  far={4.5} 
                />
              </group>
            </PresentationControls>

            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={1} mipmapBlur intensity={isNight ? 1.5 : 0.5} radius={0.4} />
              <Vignette eskil={false} offset={0.1} darkness={1.1} />
              {isNight && <Noise opacity={0.05} />}
            </EffectComposer>
          </Suspense>
        </Canvas>);
}
