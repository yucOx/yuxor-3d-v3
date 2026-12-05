// Forma-made props in the cartoon world: loads public/<film>/props.glb (written by `forma-3d eval --scene`) and gives
// every mesh the look's own material — a Forma glb carries NO materials unless the script calls mat().
// Usage inside <ThreeCanvas>:
//   const make = (name: string) => new THREE.MeshToonMaterial({ color: COLORS[name] ?? "#c8bfae" }); // module level: stable identity
//   const { root, parts } = useFormaProps("<film>/props.glb", make);
//   <primitive object={root} />            // place/rotate/scale `root` like any Object3D; parts.<name> measures one part
// Units: the glb is in METRES and Y-up whatever `units()` the script declared (a 9.8 cm lid is 0.098 units wide).
import React from "react";
import { staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";

export type FormaPart = {
  name: string; mesh: THREE.Mesh; size: THREE.Vector3; min: THREE.Vector3; max: THREE.Vector3;
  /** colour hint from the script's mat() call: the role name and the colour (both undefined when it gave none) */
  role?: string; color?: THREE.Color;
};

export const useFormaProps = (
  file: string,
  make: (partName: string, hint?: { role: string; color: THREE.Color }) => THREE.Material,
): { root: THREE.Group; parts: Record<string, FormaPart> } => {
  const gltf = useLoader(GLTFLoader, staticFile(file));
  return React.useMemo(() => {
    const root = gltf.scene.clone(true);
    const parts: Record<string, FormaPart> = {};
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.computeBoundingBox();
      const min = m.geometry.boundingBox!.min.clone(), max = m.geometry.boundingBox!.max.clone();
      const name = m.name || `part${Object.keys(parts).length}`;
      // the glb's own material is only a hint the modeller left (role name + colour); the look's material replaces it
      const src = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial | undefined;
      const role = src?.name || undefined, color = src?.color ? src.color.clone() : undefined;
      m.material = make(name, role && color ? { role, color } : undefined);
      m.castShadow = true;
      m.receiveShadow = true;
      parts[name] = { name, mesh: m, size: max.clone().sub(min), min, max, role, color };
    });
    return { root, parts };
  }, [gltf, make]);
};
