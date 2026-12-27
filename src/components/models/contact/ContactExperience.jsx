import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";

import Computer from "./Computer";
import {
  useInViewport,
  usePerformanceProfile,
} from "../../../utils/usePerformanceProfile";
import { attachWebGLContextHandlers } from "../../../utils/webglContext";
import { WebGLCanvasGuard } from "../../WebGLCanvasGuard";

const ContactExperience = () => {
  const containerRef = useRef(null);
  const profile = usePerformanceProfile();
  const { hasEntered } = useInViewport(containerRef, {
    rootMargin: "350px 0px",
    threshold: 0,
  });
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
    <div ref={containerRef} className="w-full h-full relative touch-pan-y">
      {hasEntered && (
        <WebGLCanvasGuard>
          <Canvas
            frameloop="demand"
            dpr={profile.dpr}
            shadows={profile.shadows}
            camera={{ position: [0, 3, 7], fov: 45, near: 0.1, far: 100 }}
            gl={{
              antialias: profile.antialias,
              powerPreference: profile.powerPreference,
              stencil: false,
              preserveDrawingBuffer: false,
            }}
            performance={{ min: 0.5 }}
            onCreated={handleCreated}
          >
            <color attach="background" args={["#cd7c2e"]} />
            <ambientLight intensity={0.5} color="#fff4e6" />

            <directionalLight
              position={[5, 5, 3]}
              intensity={2.5}
              color="#ffd9b3"
            />

            <directionalLight
              position={[5, 9, 1]}
              castShadow={profile.shadows}
              shadow-mapSize={profile.shadows ? [1024, 1024] : undefined}
              intensity={2.5}
              color="#ffd9b3"
            />

            <OrbitControls
              makeDefault
              enableZoom={false}
              enablePan={false}
              enableDamping={false}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 2}
            />

            <group scale={[1, 1, 1]}>
              <mesh
                receiveShadow={profile.shadows}
                position={[0, -1.5, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[30, 30]} />
                <meshStandardMaterial color="#a46b2d" />
              </mesh>
            </group>

            <Suspense fallback={null}>
              <group scale={0.03} position={[0, -1.49, -2]}>
                <Computer shadows={profile.shadows} />
              </group>
            </Suspense>
          </Canvas>
        </WebGLCanvasGuard>
      )}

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

export default ContactExperience;
