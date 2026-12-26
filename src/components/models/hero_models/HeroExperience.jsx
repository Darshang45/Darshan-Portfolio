import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMediaQuery } from "react-responsive";

import { Room } from "./Room";
import HeroLights from "./HeroLights";
// import Particles from "./Particles";
import { Suspense } from "react";
// import { EffectComposer, Bloom } from "@react-three/postprocessing";


import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

function WebGLMonitor() {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;

    const handleLost = (event) => {
      event.preventDefault();
      alert("WEBGL CONTEXT LOST!");
    };

    const handleRestored = () => {
      alert("WEBGL CONTEXT RESTORED!");
    };

    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", handleRestored);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
      canvas.removeEventListener("webglcontextrestored", handleRestored);
    };
  }, [gl]);

  return null;
}





const HeroExperience = () => {
  const isMobile = useMediaQuery({ query: "(max-width: 768px)" });
  const isTablet = useMediaQuery({ query: "(max-width: 1024px)" });

  return (
    <Canvas
      camera={{ position: [0, 0, 15], fov: 45 }}
      dpr={0.75}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
        stencil: false,
        depth: true,
      }}
      frameloop="always"
    >
      {/* deep blue ambient */}
      <ambientLight intensity={0.2} color="#1a1a40" />
      {/* Configure OrbitControls to disable panning and control zoom based on device type */}
      <OrbitControls
        enablePan={false} // Prevents panning of the scene
        enableZoom={!isTablet} // Disables zoom on tablets
        maxDistance={20} // Maximum distance for zooming out
        minDistance={5} // Minimum distance for zooming in
        minPolarAngle={Math.PI / 5} // Minimum angle for vertical rotation
        maxPolarAngle={Math.PI / 2} // Maximum angle for vertical rotation
      />

      <Suspense fallback={null}>
        <HeroLights />
        {/* <Particles count={100} /> */}
        <group
          scale={isMobile ? 0.7 : 1}
          position={[0, -3.5, 0]}
          rotation={[0, -Math.PI / 4, 0]}
        >
          <Room />
        </group>
      </Suspense>
      {/* <EffectComposer>
        <Bloom
          intensity={1.5}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
        />
      </EffectComposer> */}
      <WebGLMonitor />
    </Canvas>
  );
};

export default HeroExperience;

// import { Canvas } from "@react-three/fiber";

// const HeroExperience = () => {
//   return (
//     <div style={{ width: "100%", height: "400px" }}>
//       <Canvas
//   camera={{ position: [0, 0, 5] }}
//   dpr={0.5}
//   frameloop="demand"
//   gl={{
//     antialias: false,
//     powerPreference: "low-power",
//     alpha: false,
//   }}
// >
//   <color attach="background" args={["#222222"]} />
//   <ambientLight intensity={1} />

//   <mesh>
//     <boxGeometry args={[2, 2, 2]} />
//     <meshNormalMaterial />
//   </mesh>
// </Canvas>
//     </div>
//   );
// };

// export default HeroExperience;
