import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarExpression } from '../../data/portfolio';
import { createFaceCanvasTexture } from './faceTexture';
import {
  CHARACTER_PALETTE,
  createRibbedSweaterTexture,
  createToonGradientMap,
} from './toonMaterials';

interface StylizedAvatarProps {
  expression: AvatarExpression;
  scrollProgress: number;
  onCycleExpression: () => void;
  reducedMotion: boolean;
}

/**
 * Procedural ~7-head stylized 3D character built from Nxxithon's turnaround sheet:
 * parted dark navy hair, glasses, silver left-ear hoop, ribbed charcoal sweater,
 * light blue collared shirt (collar/cuffs/hem), relaxed blue denim, chunky black loafers,
 * and matte black crossbody messenger bag on the character's left shoulder/hip.
 */
export function StylizedAvatar({
  expression,
  scrollProgress,
  onCycleExpression,
  reducedMotion,
}: StylizedAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const blinkStateRef = useRef({
    nextBlinkAt: 2.6,
    blinking: false,
    blinkProgress: 0,
    lastDrawnBlink: -1,
  });

  const toonGradient = useMemo(() => createToonGradientMap(), []);
  const sweaterMap = useMemo(() => createRibbedSweaterTexture(), []);
  const faceController = useMemo(
    () => createFaceCanvasTexture(expression),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Shared toon materials
  const materials = useMemo(() => {
    const skin = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.skin,
      gradientMap: toonGradient,
    });
    const hair = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.hair,
      gradientMap: toonGradient,
    });
    const sweater = new THREE.MeshToonMaterial({
      color: '#ffffff',
      map: sweaterMap ?? undefined,
      gradientMap: toonGradient,
    });
    if (!sweaterMap) {
      sweater.color.set(CHARACTER_PALETTE.sweater);
    }
    const shirt = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.shirt,
      gradientMap: toonGradient,
    });
    const denim = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.denim,
      gradientMap: toonGradient,
    });
    const leather = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.leather,
      gradientMap: toonGradient,
    });
    const sole = new THREE.MeshToonMaterial({
      color: CHARACTER_PALETTE.sole,
      gradientMap: toonGradient,
    });
    const glasses = new THREE.MeshStandardMaterial({
      color: CHARACTER_PALETTE.glasses,
      roughness: 0.35,
      metalness: 0.25,
    });
    const lens = new THREE.MeshPhysicalMaterial({
      color: '#d8ebff',
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.1,
    });
    const silver = new THREE.MeshStandardMaterial({
      color: CHARACTER_PALETTE.silver,
      roughness: 0.25,
      metalness: 0.85,
    });
    const outline = new THREE.MeshBasicMaterial({
      color: CHARACTER_PALETTE.outline,
      side: THREE.BackSide,
    });
    const face = new THREE.MeshBasicMaterial({
      map: faceController.texture,
      transparent: true,
      depthWrite: false,
    });

    return {
      skin,
      hair,
      sweater,
      shirt,
      denim,
      leather,
      sole,
      glasses,
      lens,
      silver,
      outline,
      face,
    };
  }, [toonGradient, sweaterMap, faceController]);

  useEffect(() => {
    faceController.update(expression, 0);
  }, [expression, faceController]);

  useEffect(() => {
    return () => {
      toonGradient.dispose();
      sweaterMap?.dispose();
      faceController.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [toonGradient, sweaterMap, faceController, materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Periodic natural blink
    if (!reducedMotion) {
      const b = blinkStateRef.current;
      if (!b.blinking && t >= b.nextBlinkAt) {
        b.blinking = true;
        b.blinkProgress = 0;
      }
      if (b.blinking) {
        b.blinkProgress += dt * 9.5;
        const blinkAmt =
          b.blinkProgress < 1
            ? b.blinkProgress
            : Math.max(0, 2 - b.blinkProgress);
        faceController.update(expression, blinkAmt);
        if (b.blinkProgress >= 2) {
          b.blinking = false;
          b.nextBlinkAt = t + 2.8 + Math.random() * 2.6;
          faceController.update(expression, 0);
        }
      }
    }

    // Subtle breathing & weight sway
    if (torsoRef.current && !reducedMotion) {
      torsoRef.current.position.y = Math.sin(t * 1.9) * 0.008;
      torsoRef.current.rotation.z = Math.sin(t * 0.95) * 0.012;
    }

    // Smooth body turn across scroll chapters (3/4 heroic stance -> subtle turns)
    if (rootRef.current) {
      const targetBodyYaw =
        scrollProgress < 0.25
          ? -0.22 + scrollProgress * 0.4
          : scrollProgress < 0.6
          ? -0.12 + (scrollProgress - 0.25) * 0.55
          : 0.24 - (scrollProgress - 0.6) * 0.65;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetBodyYaw,
        dt * 3.5
      );
    }

    // Pointer-tracking head gaze
    if (headRef.current) {
      const targetYaw = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(state.pointer.x * 0.38, -0.42, 0.42);
      const targetPitch = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-state.pointer.y * 0.22, -0.22, 0.22);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetYaw,
        dt * 5
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetPitch,
        dt * 5
      );
    }

    // Subtle arm sway
    if (rightArmRef.current && !reducedMotion) {
      rightArmRef.current.rotation.z = -0.08 + Math.sin(t * 1.5) * 0.018;
    }
    if (leftArmRef.current && !reducedMotion) {
      leftArmRef.current.rotation.z = 0.09 - Math.sin(t * 1.5) * 0.015;
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onCycleExpression();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* ===================== LOWER BODY: SHOES & DENIM ===================== */}
      {/* Right Foot / Loafer (character's right = -X) */}
      <group position={[-0.115, 0, 0.015]}>
        <mesh position={[0, 0.022, 0.025]} material={materials.sole} castShadow>
          <boxGeometry args={[0.105, 0.044, 0.25]} />
        </mesh>
        <mesh position={[0, 0.062, 0.02]} material={materials.leather} castShadow>
          <capsuleGeometry args={[0.048, 0.145, 6, 12]} />
        </mesh>
        <mesh position={[0, 0.064, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={materials.leather} castShadow>
          <cylinderGeometry args={[0.046, 0.052, 0.16, 12]} />
        </mesh>
        {/* Loafer vamp strap */}
        <mesh position={[0, 0.095, 0.035]} material={materials.sole}>
          <boxGeometry args={[0.092, 0.016, 0.045]} />
        </mesh>
      </group>

      {/* Left Foot / Loafer (character's left = +X) */}
      <group position={[0.115, 0, -0.01]}>
        <mesh position={[0, 0.022, 0.025]} material={materials.sole} castShadow>
          <boxGeometry args={[0.105, 0.044, 0.25]} />
        </mesh>
        <mesh position={[0, 0.062, 0.02]} material={materials.leather} castShadow>
          <capsuleGeometry args={[0.048, 0.145, 6, 12]} />
        </mesh>
        <mesh position={[0, 0.064, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={materials.leather} castShadow>
          <cylinderGeometry args={[0.046, 0.052, 0.16, 12]} />
        </mesh>
        <mesh position={[0, 0.095, 0.035]} material={materials.sole}>
          <boxGeometry args={[0.092, 0.016, 0.045]} />
        </mesh>
      </group>

      {/* Relaxed Blue Denim Jeans */}
      <group>
        {/* Right Leg */}
        <mesh position={[-0.105, 0.48, 0.005]} material={materials.denim} castShadow receiveShadow>
          <cylinderGeometry args={[0.088, 0.076, 0.78, 16]} />
        </mesh>
        <mesh position={[-0.105, 0.48, 0.005]} scale={[1.045, 1.005, 1.045]} material={materials.outline}>
          <cylinderGeometry args={[0.088, 0.076, 0.78, 16]} />
        </mesh>

        {/* Left Leg */}
        <mesh position={[0.105, 0.48, -0.005]} material={materials.denim} castShadow receiveShadow>
          <cylinderGeometry args={[0.088, 0.076, 0.78, 16]} />
        </mesh>
        <mesh position={[0.105, 0.48, -0.005]} scale={[1.045, 1.005, 1.045]} material={materials.outline}>
          <cylinderGeometry args={[0.088, 0.076, 0.78, 16]} />
        </mesh>

        {/* Pelvis / Hip block */}
        <mesh position={[0, 0.87, 0]} material={materials.denim} castShadow receiveShadow>
          <boxGeometry args={[0.37, 0.14, 0.21]} />
        </mesh>
      </group>

      {/* ===================== UPPER BODY (BREATHING GROUP) ===================== */}
      <group ref={torsoRef}>
        {/* Light Blue Shirt Hem peeking cleanly beneath sweater */}
        <mesh position={[0, 0.92, 0]} material={materials.shirt} castShadow>
          <cylinderGeometry args={[0.188, 0.2, 0.09, 18]} />
        </mesh>

        {/* Ribbed Charcoal-Black Crewneck Sweater Torso */}
        <mesh position={[0, 1.18, 0]} scale={[1.15, 1, 0.72]} material={materials.sweater} castShadow receiveShadow>
          <cylinderGeometry args={[0.178, 0.162, 0.48, 20]} />
        </mesh>
        <mesh position={[0, 1.18, 0]} scale={[1.185, 1.01, 0.755]} material={materials.outline}>
          <cylinderGeometry args={[0.178, 0.162, 0.48, 20]} />
        </mesh>

        {/* Ribbed Sweater Waistband */}
        <mesh position={[0, 0.945, 0]} scale={[1.15, 1, 0.73]} material={materials.sweater}>
          <cylinderGeometry args={[0.164, 0.168, 0.055, 20]} />
        </mesh>

        {/* Rounded Shoulder Caps */}
        <mesh position={[-0.205, 1.36, 0]} material={materials.sweater} castShadow>
          <sphereGeometry args={[0.085, 14, 14]} />
        </mesh>
        <mesh position={[0.205, 1.36, 0]} material={materials.sweater} castShadow>
          <sphereGeometry args={[0.085, 14, 14]} />
        </mesh>

        {/* Light Blue Collared Shirt Collar peeking above crewneck */}
        <group position={[0, 1.43, 0.005]}>
          <mesh material={materials.shirt} castShadow>
            <cylinderGeometry args={[0.068, 0.082, 0.065, 16]} />
          </mesh>
          {/* Left & Right Pointed Collar Flaps */}
          <mesh position={[-0.048, -0.012, 0.062]} rotation={[0.35, 0.25, 0.42]} material={materials.shirt}>
            <boxGeometry args={[0.058, 0.048, 0.014]} />
          </mesh>
          <mesh position={[0.048, -0.012, 0.062]} rotation={[0.35, -0.25, -0.42]} material={materials.shirt}>
            <boxGeometry args={[0.058, 0.048, 0.014]} />
          </mesh>
        </group>

        {/* Right Arm (character's right = -X) */}
        <group ref={rightArmRef} position={[-0.225, 1.35, 0]} rotation={[0, 0, -0.08]}>
          {/* Sweater Sleeve pushed up to mid-forearm */}
          <mesh position={[-0.015, -0.15, 0]} material={materials.sweater} castShadow>
            <cylinderGeometry args={[0.064, 0.054, 0.32, 14]} />
          </mesh>
          {/* Light Blue Rolled Shirt Cuff */}
          <mesh position={[-0.015, -0.32, 0]} material={materials.shirt} castShadow>
            <cylinderGeometry args={[0.056, 0.052, 0.055, 14]} />
          </mesh>
          {/* Forearm */}
          <mesh position={[-0.015, -0.42, 0.01]} material={materials.skin} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.16, 12]} />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.015, -0.525, 0.015]} material={materials.skin} castShadow>
            <sphereGeometry args={[0.042, 12, 12]} />
          </mesh>
        </group>

        {/* Left Arm (character's left = +X, subtly angled near messenger strap) */}
        <group ref={leftArmRef} position={[0.225, 1.35, 0]} rotation={[0.12, 0, 0.09]}>
          <mesh position={[0.015, -0.15, 0]} material={materials.sweater} castShadow>
            <cylinderGeometry args={[0.064, 0.054, 0.32, 14]} />
          </mesh>
          <mesh position={[0.015, -0.32, 0]} material={materials.shirt} castShadow>
            <cylinderGeometry args={[0.056, 0.052, 0.055, 14]} />
          </mesh>
          <mesh position={[0.015, -0.42, 0.015]} material={materials.skin} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.16, 12]} />
          </mesh>
          <mesh position={[0.015, -0.525, 0.02]} material={materials.skin} castShadow>
            <sphereGeometry args={[0.042, 12, 12]} />
          </mesh>
        </group>

        {/* ===================== CROSSBODY MESSENGER BAG (LEFT SHOULDER -> LEFT HIP) ===================== */}
        <group>
          {/* Front & Back Shoulder Strap */}
          <mesh
            position={[0.165, 1.18, 0.115]}
            rotation={[0.08, 0, -0.14]}
            material={materials.leather}
            castShadow
          >
            <boxGeometry args={[0.042, 0.52, 0.014]} />
          </mesh>
          <mesh
            position={[0.165, 1.18, -0.115]}
            rotation={[-0.08, 0, -0.14]}
            material={materials.leather}
            castShadow
          >
            <boxGeometry args={[0.042, 0.52, 0.014]} />
          </mesh>
          {/* Shoulder Loop Bridge */}
          <mesh position={[0.135, 1.43, 0]} material={materials.leather}>
            <boxGeometry args={[0.046, 0.018, 0.24]} />
          </mesh>
          {/* Messenger Bag Body at Character's Left Hip */}
          <group position={[0.255, 0.89, -0.015]} rotation={[0.05, 0.18, -0.08]}>
            <mesh material={materials.leather} castShadow>
              <boxGeometry args={[0.11, 0.24, 0.26]} />
            </mesh>
            {/* Soft Flap */}
            <mesh position={[0.015, 0.035, 0]} material={materials.sole}>
              <boxGeometry args={[0.112, 0.14, 0.268]} />
            </mesh>
            {/* Matte Buckle Accent */}
            <mesh position={[0.068, -0.045, 0.04]} material={materials.glasses}>
              <boxGeometry args={[0.016, 0.036, 0.03]} />
            </mesh>
          </group>
        </group>

        {/* ===================== NECK & HEAD (GAZE TRACKING GROUP) ===================== */}
        <mesh position={[0, 1.47, 0]} material={materials.skin} castShadow>
          <cylinderGeometry args={[0.048, 0.054, 0.11, 14]} />
        </mesh>

        <group ref={headRef} position={[0, 1.615, 0.005]}>
          {/* Main Head Sculpt */}
          <mesh scale={[0.92, 1.04, 0.94]} material={materials.skin} castShadow>
            <sphereGeometry args={[0.128, 24, 24]} />
          </mesh>
          <mesh scale={[0.955, 1.075, 0.975]} material={materials.outline}>
            <sphereGeometry args={[0.128, 24, 24]} />
          </mesh>

          {/* Subtle Jaw / Chin Taper */}
          <mesh position={[0, -0.082, 0.022]} scale={[0.68, 0.55, 0.65]} material={materials.skin}>
            <sphereGeometry args={[0.075, 16, 16]} />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.116, -0.008, -0.005]} scale={[0.45, 0.85, 0.65]} material={materials.skin}>
            <sphereGeometry args={[0.032, 10, 10]} />
          </mesh>
          <mesh position={[0.116, -0.008, -0.005]} scale={[0.45, 0.85, 0.65]} material={materials.skin}>
            <sphereGeometry args={[0.032, 10, 10]} />
          </mesh>

          {/* Silver Hoop Earring on Character's Left Ear (+X) */}
          <mesh position={[0.122, -0.034, 0.002]} rotation={[0, Math.PI / 2, 0]} material={materials.silver}>
            <torusGeometry args={[0.011, 0.0026, 8, 16]} />
          </mesh>

          {/* Dynamic 2D Canvas Face Texture curved across front of head */}
          <mesh position={[0, -0.004, 0.004]} material={materials.face}>
            <sphereGeometry args={[0.124, 24, 24, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.54]} />
          </mesh>

          {/* ===================== 3D RECTANGULAR GLASSES ===================== */}
          <group position={[0, 0.006, 0.122]}>
            {/* Left Lens Frame */}
            <group position={[-0.044, 0, 0]}>
              <mesh material={materials.glasses}>
                <torusGeometry args={[0.031, 0.0042, 8, 20]} />
              </mesh>
              <mesh material={materials.lens}>
                <circleGeometry args={[0.029, 20]} />
              </mesh>
            </group>
            {/* Right Lens Frame */}
            <group position={[0.044, 0, 0]}>
              <mesh material={materials.glasses}>
                <torusGeometry args={[0.031, 0.0042, 8, 20]} />
              </mesh>
              <mesh material={materials.lens}>
                <circleGeometry args={[0.029, 20]} />
              </mesh>
            </group>
            {/* Nose Bridge */}
            <mesh position={[0, 0.006, 0]} material={materials.glasses}>
              <boxGeometry args={[0.026, 0.006, 0.006]} />
            </mesh>
            {/* Temple Arms */}
            <mesh position={[-0.088, 0.004, -0.062]} rotation={[0, 0.22, 0]} material={materials.glasses}>
              <boxGeometry args={[0.006, 0.006, 0.125]} />
            </mesh>
            <mesh position={[0.088, 0.004, -0.062]} rotation={[0, -0.22, 0]} material={materials.glasses}>
              <boxGeometry args={[0.006, 0.006, 0.125]} />
            </mesh>
          </group>

          {/* ===================== LAYERED PARTED DARK NAVY HAIR ===================== */}
          <group>
            {/* Main Crown & Back Volume */}
            <mesh position={[0, 0.024, -0.016]} scale={[1.02, 1.05, 1.04]} material={materials.hair} castShadow>
              <sphereGeometry args={[0.134, 22, 22]} />
            </mesh>
            <mesh position={[0, 0.024, -0.016]} scale={[1.055, 1.08, 1.075]} material={materials.outline}>
              <sphereGeometry args={[0.134, 22, 22]} />
            </mesh>

            {/* Layered Back Nape Hair */}
            <mesh position={[0, -0.055, -0.092]} rotation={[0.15, 0, 0]} material={materials.hair} castShadow>
              <coneGeometry args={[0.105, 0.16, 10]} />
            </mesh>
            <mesh position={[-0.055, -0.055, -0.075]} rotation={[0.12, 0, -0.22]} material={materials.hair}>
              <coneGeometry args={[0.052, 0.13, 8]} />
            </mesh>
            <mesh position={[0.055, -0.055, -0.075]} rotation={[0.12, 0, 0.22]} material={materials.hair}>
              <coneGeometry args={[0.052, 0.13, 8]} />
            </mesh>

            {/* Off-Center Parted Curtain Bangs (Left Sweep) */}
            <mesh position={[-0.068, 0.072, 0.088]} rotation={[0.35, -0.25, 0.58]} material={materials.hair} castShadow>
              <capsuleGeometry args={[0.032, 0.085, 6, 10]} />
            </mesh>
            <mesh position={[-0.106, 0.026, 0.052]} rotation={[0.18, -0.35, 0.35]} material={materials.hair} castShadow>
              <capsuleGeometry args={[0.026, 0.075, 6, 10]} />
            </mesh>

            {/* Off-Center Parted Curtain Bangs (Right Sweep) */}
            <mesh position={[0.056, 0.074, 0.092]} rotation={[0.35, 0.22, -0.52]} material={materials.hair} castShadow>
              <capsuleGeometry args={[0.034, 0.09, 6, 10]} />
            </mesh>
            <mesh position={[0.105, 0.028, 0.052]} rotation={[0.18, 0.35, -0.35]} material={materials.hair} castShadow>
              <capsuleGeometry args={[0.026, 0.075, 6, 10]} />
            </mesh>

            {/* Side Tuft Accents */}
            <mesh position={[-0.125, -0.012, 0.012]} rotation={[0, 0, 0.18]} material={materials.hair}>
              <coneGeometry args={[0.022, 0.065, 7]} />
            </mesh>
            <mesh position={[0.125, -0.012, 0.012]} rotation={[0, 0, -0.18]} material={materials.hair}>
              <coneGeometry args={[0.022, 0.065, 7]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
