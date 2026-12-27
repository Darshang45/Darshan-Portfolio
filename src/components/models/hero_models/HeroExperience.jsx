import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";

import { Room } from "./Room";
import HeroLights from "./HeroLights";
import { usePerformanceProfile } from "../../../utils/usePerformanceProfile";
import { attachWebGLContextHandlers } from "../../../utils/webglContext";
import { WebGLCanvasGuard } from "../../WebGLCanvasGuard";

const HeroExperience = () => {
  const profile = usePerformanceProfile();
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, []);

  const handleCreated = ({ gl }) => {
    if (cleanupRef.current) cleanupRef.current();
    cleanupRef.current = attachWebGLContextHandlers(
      gl,
      () => setContextLost(true),
      () => setContextLost(false)
    );
  };

  return (
    <div className="w-full h-full touch-pan-y relative">
      <WebGLCanvasGuard>
        <Canvas
          frameloop="demand"
          dpr={profile.dpr}
          camera={{ position: [0, 0, 15], fov: 45, near: 0.1, far: 100 }}
          gl={{
            antialias: profile.antialias,
            alpha: true,
            powerPreference: profile.powerPreference,
            stencil: false,
            preserveDrawingBuffer: false,
          }}
          performance={{ min: 0.5 }}
          onCreated={handleCreated}
        >
          {/* deep blue ambient */}
          <ambientLight intensity={profile.isLowPower ? 0.35 : 0.2} color="#1a1a40" />

          {/* OrbitControls disables zoom on tablets/mobile and works cleanly with frameloop="demand" */}
          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={!profile.isTablet}
            enableDamping={false}
            maxDistance={20}
            minDistance={5}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2}
          />

          <Suspense fallback={null}>
            <HeroLights isLowPower={profile.isLowPower} />
            <group
              scale={profile.isMobile ? 0.7 : 1}
              position={[0, -3.5, 0]}
              rotation={[0, -Math.PI / 4, 0]}
            >
              <Room />
            </group>
          </Suspense>
        </Canvas>
      </WebGLCanvasGuard>

      {contextLost && (
        <div className="absolute inset-0 flex-center pointer-events-none">
          <p className="text-white-50 text-sm bg-black-100/80 px-4 py-2 rounded-lg">
            Restoring 3D view…
          </p>
        </div>
      )}
    </div>
  );
};

export default HeroExperience;
