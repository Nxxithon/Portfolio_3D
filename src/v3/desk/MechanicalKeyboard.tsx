import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildCompactKeyboardLayout,
  globalPressedKeys,
} from './deskState';

interface MechanicalKeyboardProps {
  onKeyAudioTick?: () => void;
  reducedMotion: boolean;
}

const UNIT = 0.0195;

export function MechanicalKeyboard({
  onKeyAudioTick,
  reducedMotion,
}: MechanicalKeyboardProps) {
  const keys = useMemo(() => buildCompactKeyboardLayout(UNIT), []);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const hoveredIdxRef = useRef<number>(-1);
  const travelRef = useRef<Float32Array>(new Float32Array(keys.length));
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const keyGeo = useMemo(
    () => new THREE.BoxGeometry(UNIT * 0.92, 0.011, UNIT * 0.92),
    []
  );
  const keyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.38,
        metalness: 0.18,
      }),
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (globalPressedKeys.press(e.code)) {
        onKeyAudioTick?.();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      globalPressedKeys.release(e.code);
    };
    const onBlur = () => {
      globalPressedKeys.clearAll();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      globalPressedKeys.clearAll();
    };
  }, [onKeyAudioTick]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    keys.forEach((k, i) => {
      dummy.position.set(k.x, 0.014, k.z);
      dummy.scale.set(k.widthU, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (k.code === 'Escape' || k.code === 'Enter') {
        tempColor.set('#d4a276');
      } else if (k.isAccent) {
        tempColor.set('#2c3f57');
      } else {
        tempColor.set('#1c222e');
      }
      mesh.setColorAt(i, tempColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [dummy, keys, tempColor]);

  useEffect(() => {
    return () => {
      keyGeo.dispose();
      keyMat.dispose();
    };
  }, [keyGeo, keyMat]);

  useFrame((_state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    let anyChanged = false;

    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const active =
        globalPressedKeys.isPressed(k.code) || hoveredIdxRef.current === i;
      const targetTravel = active ? 1 : 0;
      const prev = travelRef.current[i];

      if (Math.abs(prev - targetTravel) > 0.004) {
        const next = reducedMotion
          ? targetTravel
          : THREE.MathUtils.lerp(prev, targetTravel, dt * 22);
        travelRef.current[i] = next;
        anyChanged = true;

        dummy.position.set(k.x, 0.014 - next * 0.0045, k.z);
        dummy.scale.set(k.widthU, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        if (active) {
          tempColor.set('#9ec1e3');
        } else if (k.code === 'Escape' || k.code === 'Enter') {
          tempColor.set('#d4a276');
        } else if (k.isAccent) {
          tempColor.set('#2c3f57');
        } else {
          tempColor.set('#1c222e');
        }
        mesh.setColorAt(i, tempColor);
      }
    }

    if (anyChanged) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.766, 0.18]} rotation={[0.065, 0, 0]}>
      {/* CNC Anodized Obsidian Aluminum Keyboard Case */}
      <mesh position={[0, 0.005, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.016, 0.122]} />
        <meshStandardMaterial
          color="#11151e"
          roughness={0.32}
          metalness={0.72}
        />
      </mesh>

      {/* Subtle Sky-Blue Per-Key Switch Underglow Plate */}
      <mesh position={[0, 0.0132, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.322, 0.106]} />
        <meshBasicMaterial color="#9ec1e3" transparent opacity={0.45} />
      </mesh>

      {/* 65% Instanced Keycaps */}
      <instancedMesh
        ref={meshRef}
        args={[keyGeo, keyMat, keys.length]}
        castShadow
        onPointerMove={(e) => {
          e.stopPropagation();
          hoveredIdxRef.current = e.instanceId ?? -1;
        }}
        onPointerOut={() => {
          hoveredIdxRef.current = -1;
        }}
        onClick={(e) => {
          e.stopPropagation();
          onKeyAudioTick?.();
        }}
      />
    </group>
  );
}
