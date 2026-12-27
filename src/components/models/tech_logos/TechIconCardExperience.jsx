import { PerspectiveCamera, View, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { attachWebGLContextHandlers } from "../../../utils/webglContext";
import { WebGLCanvasGuard } from "../../WebGLCanvasGuard";

/**
 * Clears the shared fixed WebGL framebuffer ONCE per frame (priority 0)
 * before Drei <View> containers render (priority 1).
 * Without this pass, <View>'s gl.autoClear = false leaves ghost frames on scroll.
 */
const SharedViewClear = () => {
  useFrame((state) => {
    const { gl, size } = state;
    gl.setScissorTest(false);
    gl.setViewport(0, 0, size.width, size.height);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, true);
  }, 0);

  return null;
};

/**
 * In demand frameloop mode (e.g. prefers-reduced-motion), keep <View> positions
 * synced during page scroll or resize without running a continuous animation loop.
 */
const InvalidateOnScroll = ({ enabled }) => {
  const { invalidate } = useThree();

  useEffect(() => {
    if (!enabled) return;

    const handleInvalidate = () => invalidate();
    window.addEventListener("scroll", handleInvalidate, { passive: true });
    window.addEventListener("resize", handleInvalidate, { passive: true });
    invalidate();

    return () => {
      window.removeEventListener("scroll", handleInvalidate);
      window.removeEventListener("resize", handleInvalidate);
    };
  }, [enabled, invalidate]);

  return null;
};

/**
 * Generates ONE lightweight procedural PMREM environment texture (zero network fetch)
 * shared across every <View> inside the single Skills <Canvas>.
 */
const SharedEnvironmentProvider = ({ onReady }) => {
  const { gl } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();

    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);

    // Clean up temporary generator and scene immediately
    roomEnv.dispose?.();
    pmremGenerator.dispose();

    onReady(envRT.texture);

    return () => {
      onReady(null);
      envRT.dispose();
    };
  }, [gl, onReady]);

  return null;
};

const applySceneEnvironment = (targetScene, envMap, intensity) => {
  const prevEnv = targetScene.environment;
  const prevIntensity = targetScene.environmentIntensity;

  targetScene.environment = envMap || null;
  if ("environmentIntensity" in targetScene) {
    targetScene.environmentIntensity = intensity;
  }

  return () => {
    targetScene.environment = prevEnv;
    if ("environmentIntensity" in targetScene) {
      targetScene.environmentIntensity = prevIntensity;
    }
  };
};

const stepInteraction = (interaction, delta, animSpeed) => {
  if (!interaction.dragging) {
    if (Math.abs(interaction.velocityY) > 0.0005) {
      interaction.targetY += interaction.velocityY;
      interaction.velocityY *= 0.92;
    } else {
      interaction.velocityY = 0;
      if (animSpeed > 0) {
        interaction.targetY += delta * 0.35 * animSpeed;
      }
    }
    interaction.targetX *= 0.94;
  }
};

/**
 * Binds the shared PMREM environment texture to the current <View>'s virtual scene.
 */
const ViewEnvironmentBinder = ({ envMap, intensity }) => {
  const { scene } = useThree();

  useEffect(() => {
    return applySceneEnvironment(scene, envMap, intensity);
  }, [scene, envMap, intensity]);

  return null;
};

/**
 * Renders a single cloned GLTF tech icon with lightweight float + idle rotation
 * and smooth pointer-drag interaction driven from the card's DOM wrapper.
 * Does NOT mount OrbitControls or mutate the cached useGLTF scene.
 */
const TechIconModel = ({
  model,
  interaction,
  animSpeed,
  index,
  isLowPower,
}) => {
  const gltf = useGLTF(model.modelPath);
  const floatGroupRef = useRef(null);
  const dragGroupRef = useRef(null);
  const phaseOffset = useMemo(() => index * 0.75, [index]);

  const { clonedScene, createdMaterials } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const created = [];

    if (model.name === "Interactive Developer") {
      clone.traverse((child) => {
        if (child.isMesh && child.name === "Object_5") {
          const mat = new THREE.MeshStandardMaterial({
            color: "white",
            roughness: 0.35,
            metalness: 0.15,
          });
          created.push(mat);
          child.material = mat;
        }
      });
    }

    return { clonedScene: clone, createdMaterials: created };
  }, [gltf.scene, model.name]);

  // Dispose only materials we explicitly created for the clone (never cached GLTF assets)
  useEffect(() => {
    return () => {
      createdMaterials.forEach((mat) => mat.dispose());
    };
  }, [createdMaterials]);

  useFrame((state, rawDelta) => {
    const floatGroup = floatGroupRef.current;
    const dragGroup = dragGroupRef.current;
    if (!floatGroup || !dragGroup) return;

    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    if (animSpeed > 0) {
      const floatSpeed = isLowPower ? 1.5 : 2.0;
      const t = elapsed * floatSpeed * animSpeed + phaseOffset;
      floatGroup.position.y = Math.sin(t) * 0.18;
      floatGroup.rotation.x = Math.sin(t * 0.7) * 0.06;
      floatGroup.rotation.z = Math.cos(t * 0.5) * 0.05;
    }

    if (interaction) {
      stepInteraction(interaction, delta, animSpeed);

      const lerpFactor = Math.min(1, delta * 10);
      dragGroup.rotation.y +=
        (interaction.targetY - dragGroup.rotation.y) * lerpFactor;
      dragGroup.rotation.x +=
        (interaction.targetX - dragGroup.rotation.x) * lerpFactor;
    } else if (animSpeed > 0) {
      dragGroup.rotation.y += delta * 0.35 * animSpeed;
    }
  });

  return (
    <group ref={floatGroupRef}>
      <group ref={dragGroupRef}>
        <group
          scale={model.scale}
          rotation={model.rotation}
          position={model.position || [0, 0, 0]}
        >
          <primitive object={clonedScene} />
        </group>
      </group>
    </group>
  );
};

/**
 * Single <View> entry rendered inside the shared Skills <Canvas>.
 */
export const TechIconCardExperience = ({
  model,
  trackRef,
  envMap,
  profile,
  interaction,
  index,
  shouldLoadModel,
  sectionInView,
}) => {
  return (
    <View track={trackRef} index={1} visible={sectionInView && shouldLoadModel}>
      <PerspectiveCamera
        makeDefault
        position={[0, 0, 5]}
        fov={75}
        near={0.1}
        far={1000}
      />
      <ViewEnvironmentBinder envMap={envMap} intensity={profile.envIntensity} />

      <ambientLight intensity={profile.isLowPower ? 0.55 : 0.35} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={profile.isLowPower ? 1.35 : 1.1}
      />
      {!profile.isLowPower && (
        <spotLight
          position={[10, 15, 10]}
          angle={0.3}
          penumbra={1}
          intensity={1.8}
        />
      )}

      {shouldLoadModel && (
        <Suspense fallback={null}>
          <TechIconModel
            model={model}
            interaction={interaction}
            animSpeed={profile.animSpeed}
            index={index}
            isLowPower={profile.isLowPower}
          />
        </Suspense>
      )}
    </View>
  );
};

/**
 * One single shared WebGL <Canvas> for all 14 technology icon views.
 * Positioned fixed to the viewport so the WebGL framebuffer stays strictly
 * viewport-sized (never the full multi-thousand-pixel height of the mobile grid).
 */
export const TechStackCanvas = ({
  models,
  cardRefObjects,
  loadedCards,
  interactionStates,
  profile,
  isInView,
}) => {
  const [envMap, setEnvMap] = useState(null);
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
    gl.setClearColor(0x000000, 0);
    if (cleanupRef.current) cleanupRef.current();
    cleanupRef.current = attachWebGLContextHandlers(
      gl,
      () => setContextLost(true),
      () => setContextLost(false)
    );
  };

  // Pause continuous rendering when #skills is off-screen or user prefers reduced motion
  const frameloop = isInView && !profile.reduceMotion ? "always" : "demand";

  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none z-20"
      style={{
        visibility: isInView && !contextLost ? "visible" : "hidden",
      }}
      aria-hidden="true"
    >
      <WebGLCanvasGuard fallback={null}>
        <Canvas
          frameloop={frameloop}
          dpr={profile.dpr}
          camera={{ position: [0, 0, 5], fov: 75, near: 0.1, far: 1000 }}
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
          <SharedViewClear />
          <InvalidateOnScroll enabled={isInView && profile.reduceMotion} />
          <SharedEnvironmentProvider onReady={setEnvMap} />

          {models.map((techStackIcon, index) => (
            <TechIconCardExperience
              key={techStackIcon.name}
              model={techStackIcon}
              trackRef={cardRefObjects[index]}
              envMap={envMap}
              profile={profile}
              interaction={interactionStates[index]}
              index={index}
              shouldLoadModel={Boolean(loadedCards[index])}
              sectionInView={isInView}
            />
          ))}
        </Canvas>
      </WebGLCanvasGuard>
    </div>
  );
};

export default TechIconCardExperience;
