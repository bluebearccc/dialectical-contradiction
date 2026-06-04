"use client";

import * as THREE from "three";
import {
  EffectComposer,
  Bloom,
  Vignette,
  GodRays,
} from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";

export default function Effects({ sun }: { sun: THREE.Mesh | null }) {
  return (
    <EffectComposer multisampling={4}>
      {sun ? (
        <GodRays
          sun={sun}
          blendFunction={BlendFunction.SCREEN}
          samples={60}
          density={0.93}
          decay={0.92}
          weight={0.5}
          exposure={0.45}
          clampMax={1}
          blur={true}
          kernelSize={KernelSize.SMALL}
        />
      ) : (
        <></>
      )}
      <Bloom
        intensity={0.95}
        luminanceThreshold={0.55}
        luminanceSmoothing={0.2}
        mipmapBlur
        radius={0.75}
      />
      <Vignette eskil={false} offset={0.28} darkness={0.92} />
    </EffectComposer>
  );
}
