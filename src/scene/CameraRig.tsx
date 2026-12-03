import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { computeCameraPose } from './cameraMath';
import { decayScrollVelocity } from './motionStore';

interface CameraRigProps {
  scrollProgress: number;
  focusedProjectIndex: number | null;
  reducedMotion: boolean;
  onCameraTelemetry?: (coords: [number, number, number]) => void;
}

export function CameraRig({
  scrollProgress,
  focusedProjectIndex,
  reducedMotion,
  onCameraTelemetry,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const targetRef = useRef(new THREE.Vector3(-0.28, 1.12, 0));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const lastTelemetryAt = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    decayScrollVelocity(dt);

    const isMobile = size.width < 768;
    const pose = computeCameraPose(scrollProgress, focusedProjectIndex, isMobile);

    // Smooth cinematic intro dolly-in over the first 1.9 seconds
    const t = state.clock.elapsedTime;
    const introDolly = reducedMotion
      ? 0
      : Math.max(0, 1 - Math.min(1, t / 1.9)) ** 3 * 0.92;

    const parallaxX = reducedMotion ? 0 : state.pointer.x * 0.24;
    const parallaxY = reducedMotion ? 0 : state.pointer.y * 0.14;

    desiredPos.current.set(
      pose.position[0] + parallaxX,
      pose.position[1] + parallaxY + introDolly * 0.18,
      pose.position[2] + introDolly
    );
    desiredTarget.current.set(
      pose.target[0],
      pose.target[1],
      pose.target[2]
    );

    const damping = reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
    camera.position.lerp(desiredPos.current, damping);
    targetRef.current.lerp(desiredTarget.current, damping);
    camera.lookAt(targetRef.current);

    // Throttled camera telemetry for the programmer HUD (~8Hz)
    if (onCameraTelemetry && t - lastTelemetryAt.current > 0.12) {
      lastTelemetryAt.current = t;
      onCameraTelemetry([
        camera.position.x,
        camera.position.y,
        camera.position.z,
      ]);
    }
  });

  return null;
}
