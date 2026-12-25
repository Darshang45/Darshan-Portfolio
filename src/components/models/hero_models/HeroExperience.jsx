// 
import { Canvas } from "@react-three/fiber";

const HeroExperience = () => {
  return (
    <Canvas camera={{ position: [0, 0, 5] }}>
      <ambientLight intensity={1} />

      <mesh>
        <boxGeometry args={[2, 2, 2]} />
        <meshNormalMaterial />
      </mesh>
    </Canvas>
  );
};

export default HeroExperience;