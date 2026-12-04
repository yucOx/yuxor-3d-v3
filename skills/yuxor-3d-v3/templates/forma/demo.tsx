// Look check for a Forma prop file: the prop normalised to one unit tall on a ground plane, slow turntable.
// Copy next to FormaProps.tsx as src/videos/formademo/demo.tsx, put the glb in public/forma/, then:
//   BRIDGE_ENTRY=src/videos/formademo/demo.tsx COMP=FormaDemo node scripts/bridge-stills.mjs out/forma_ 0,45 0.5
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useFormaProps } from "./FormaProps";

const COLORS: Record<string, string> = { petri: "#eef0f2", lid: "#e6e9ee", jar: "#dfe8ee", amber: "#c9781e", tray: "#c9a06a" };
const make = (name: string) => new THREE.MeshToonMaterial({ color: COLORS[name] ?? "#c8bfae" });

const Show: React.FC = () => {
  const { root, parts } = useFormaProps("forma/props.glb", make);
  const f = useCurrentFrame();
  const { camera } = useThree();
  const group = React.useRef<THREE.Group>(null);
  // frame whatever came out: scale so the largest part dimension becomes 1 unit, sit it on y = 0
  const norm = React.useMemo(() => {
    const box = new THREE.Box3().setFromObject(root), size = new THREE.Vector3();
    box.getSize(size);
    return { k: 1 / Math.max(size.x, size.y, size.z, 1e-6), y: -box.min.y };
  }, [root]);
  React.useLayoutEffect(() => {
    const d = 2.6;
    camera.position.set(d * 0.7, d * 0.6, d * 0.9);
    (camera as THREE.PerspectiveCamera).lookAt(0, 0.3, 0);
    if (group.current) group.current.rotation.y = (f / 30) * 0.5;
  }, [camera, f]);
  return (
    <>
      <group ref={group} scale={norm.k} position-y={norm.y * norm.k}>
        <primitive object={root} />
      </group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshLambertMaterial color="#d9cdb8" />
      </mesh>
    </>
  );
};

const FormaDemo: React.FC = () => (
  <AbsoluteFill style={{ background: "#cfe3f2" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false }} camera={{ fov: 35, near: 0.01, far: 100 }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 7, 3]} intensity={2.2} castShadow />
      <Show />
    </ThreeCanvas>
  </AbsoluteFill>
);
const Root: React.FC = () => <Composition id="FormaDemo" component={FormaDemo} durationInFrames={90} fps={30} width={1080} height={1920} />;
registerRoot(Root);
