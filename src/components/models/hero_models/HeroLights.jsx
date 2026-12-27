const HeroLights = ({ isLowPower = false }) => {
  if (isLowPower) {
    return (
      <>
        {/* Lightweight fill preserving the purple/cyan moody aesthetic on mobile */}
        <hemisphereLight
          intensity={0.9}
          color="#b8b8ff"
          groundColor="#240046"
        />
        <spotLight
          position={[2, 5, 6]}
          angle={0.25}
          penumbra={0.4}
          intensity={90}
          color="white"
        />
        <pointLight position={[-2, 3, 4]} intensity={25} color="#9d4edd" />
        <pointLight position={[2, 2, -2]} intensity={14} color="#4cc9f0" />
      </>
    );
  }

  return (
    <>
      {/* lamp's light */}
      <spotLight
        position={[2, 5, 6]}
        angle={0.15}
        penumbra={0.2}
        intensity={100}
        color="white"
      />
      {/* bluish overhead lamp */}
      <spotLight
        position={[4, 5, 4]}
        angle={0.3}
        penumbra={0.5}
        intensity={40}
        color="#4cc9f0"
      />
      {/* purplish side fill */}
      <spotLight
        position={[-3, 5, 5]}
        angle={0.4}
        penumbra={1}
        intensity={60}
        color="#9d4edd"
      />
      {/* Lightweight moody fill replacing uninitialized, un-disposed RectAreaLight */}
      <hemisphereLight
        intensity={0.55}
        color="#a259ff"
        groundColor="#1a1a40"
      />
      {/* subtle point lights for atmospheric tone */}
      <pointLight position={[0, 1, 0]} intensity={10} color="#7209b7" />
      <pointLight position={[1, 2, -2]} intensity={10} color="#0d00a4" />
    </>
  );
};

export default HeroLights;
