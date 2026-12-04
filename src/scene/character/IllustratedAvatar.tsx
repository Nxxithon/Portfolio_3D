import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarExpression, AvatarPose } from '../../data/portfolio';
import chillSheetUrl from './oak-chill-reference.jpg';
import actionSheetUrl from './oak-action-sheet.jpg';
import {
  blendFacePatch,
  clearPaperBackground,
  maskActionPoseSeam,
  softenCutoutFringe,
} from './illustratedAvatarArt';
import {
  getGreetingNod,
  isGreetingActive,
  resolveAvatarPose,
  resolveAvatarStageX,
} from './illustratedAvatarMotion';
import { getChapterIndex } from '../cameraMath';

type Crop = readonly [x: number, y: number, width: number, height: number];

const CHILL_BODY: Crop = [446, 153, 236, 577];
const CHILL_HEAD: Crop = [492, 52, 111, 114];
const MOUTH_IN_HEAD: Crop = [30, 80, 28, 20];
const WINK_IN_HEAD: Crop = [45, 57, 17, 12];
const SMILE_MOUTH: Crop = [1213, 367, 54, 25];
const SMIRK_MOUTH: Crop = [1223, 586, 52, 29];

const PIXEL_SCALE = 1.88 / (730 - CHILL_HEAD[1]);
const BODY_CENTER_X = CHILL_BODY[0] + CHILL_BODY[2] / 2;
const GROUND_Y = CHILL_BODY[1] + CHILL_BODY[3];

const HEAD_X = (CHILL_HEAD[0] + CHILL_HEAD[2] / 2 - BODY_CENTER_X) * PIXEL_SCALE;
const HEAD_Y = (GROUND_Y - CHILL_HEAD[1] - CHILL_HEAD[3] / 2) * PIXEL_SCALE;
const NECK_X = (552 - BODY_CENTER_X) * PIXEL_SCALE;
const NECK_Y = (GROUND_Y - 164) * PIXEL_SCALE;
const HEAD_DEPTH = 0.012;

interface ActionSpriteSpec {
  crop: Crop;
  anchorX: number;
  seamMode?: 'devMode' | 'thinking';
}

const ACTION_SPRITES: Record<Exclude<AvatarPose, 'chill'>, ActionSpriteSpec> = {
  wave: { crop: [60, 54, 280, 672], anchorX: 172 },
  present: { crop: [340, 54, 338, 674], anchorX: 548 },
  devMode: { crop: [684, 54, 196, 674], anchorX: 778, seamMode: 'devMode' },
  thinking: { crop: [860, 54, 232, 674], anchorX: 982, seamMode: 'thinking' },
};

function paintWink(context: CanvasRenderingContext2D, face: ImageData) {
  const [left, top, width, height] = WINK_IN_HEAD;
  const skin = context.createLinearGradient(0, 0, 0, height);
  skin.addColorStop(0, '#b78b6e');
  skin.addColorStop(1, '#cda07b');
  context.fillStyle = skin;
  context.fillRect(0, 0, width, height);

  context.beginPath();
  context.moveTo(3, 6.5);
  context.quadraticCurveTo(8, 2.5, 14, 5.5);
  context.lineWidth = 1.4;
  context.lineCap = 'round';
  context.strokeStyle = '#36251f';
  context.stroke();

  blendFacePatch(face, context.getImageData(0, 0, width, height), left, top);
}

function paintGlassesGlint(face: ImageData) {
  // Subtle anime programmer lens reflection across both glasses frames
  const glints: ReadonlyArray<[number, number, number, number]> = [
    [22, 57, 11, 7],
    [47, 57, 11, 7],
  ];
  for (const [gx, gy, gw, gh] of glints) {
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        if (Math.abs(x - y * 1.3) > 3.2) continue;
        const idx = ((gy + y) * face.width + (gx + x)) * 4;
        if (face.data[idx + 3] === 0) continue;
        face.data[idx] = Math.min(255, face.data[idx] + 85);
        face.data[idx + 1] = Math.min(255, face.data[idx + 1] + 92);
        face.data[idx + 2] = Math.min(255, face.data[idx + 2] + 105);
      }
    }
  }
}

function createChillHeadTexture(
  sheet: HTMLImageElement,
  expression: AvatarExpression
): THREE.CanvasTexture {
  const [x, y, width, height] = CHILL_HEAD;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('2D canvas required for illustrated avatar.');

  context.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  clearPaperBackground(image.data, width, height);

  if (
    expression === 'warmSmile' ||
    expression === 'excited' ||
    expression === 'playfulWink'
  ) {
    const [left, top, patchWidth, patchHeight] = MOUTH_IN_HEAD;
    context.drawImage(sheet, ...SMILE_MOUTH, 0, 0, patchWidth, patchHeight);
    const patch = context.getImageData(0, 0, patchWidth, patchHeight);
    blendFacePatch(image, patch, left, top);
  } else if (expression === 'amusedSmirk') {
    const [left, top, patchWidth, patchHeight] = MOUTH_IN_HEAD;
    context.drawImage(sheet, ...SMIRK_MOUTH, 0, 0, patchWidth, patchHeight);
    const patch = context.getImageData(0, 0, patchWidth, patchHeight);
    blendFacePatch(image, patch, left, top);
  }

  if (expression === 'playfulWink') {
    paintWink(context, image);
  } else if (expression === 'focused') {
    paintGlassesGlint(image);
  }

  softenCutoutFringe(image.data, width, height);
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCutoutTexture(
  sheet: HTMLImageElement,
  [x, y, width, height]: Crop,
  seamMode?: 'devMode' | 'thinking'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('2D canvas required for illustrated avatar.');

  context.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);

  if (seamMode) {
    maskActionPoseSeam(image.data, width, height, x, y, seamMode);
  }
  clearPaperBackground(image.data, width, height);
  softenCutoutFringe(image.data, width, height);
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export interface IllustratedAvatarProps {
  expression: AvatarExpression;
  greetingId: number;
  thinkingId?: number;
  hasProjectFocus?: boolean;
  scrollProgress: number;
  reducedMotion: boolean;
  onCycleExpression: () => void;
}

export default function IllustratedAvatar({
  expression,
  greetingId,
  thinkingId = 0,
  hasProjectFocus = false,
  scrollProgress,
  reducedMotion,
  onCycleExpression,
}: IllustratedAvatarProps) {
  const [chillSheet, actionSheet] = useLoader(THREE.ImageLoader, [
    chillSheetUrl,
    actionSheetUrl,
  ]);

  const chillBody = useMemo(
    () => createCutoutTexture(chillSheet, CHILL_BODY),
    [chillSheet]
  );

  const faces = useMemo(
    () => ({
      neutral: createChillHeadTexture(chillSheet, 'neutral'),
      warmSmile: createChillHeadTexture(chillSheet, 'warmSmile'),
      amusedSmirk: createChillHeadTexture(chillSheet, 'amusedSmirk'),
      focused: createChillHeadTexture(chillSheet, 'focused'),
      excited: createChillHeadTexture(chillSheet, 'excited'),
      playfulWink: createChillHeadTexture(chillSheet, 'playfulWink'),
    }),
    [chillSheet]
  );

  const actionPoses = useMemo(() => {
    const entries = (
      Object.keys(ACTION_SPRITES) as Array<Exclude<AvatarPose, 'chill'>>
    ).map((key) => {
      const spec = ACTION_SPRITES[key];
      const [cx, , cw, ch] = spec.crop;
      const centerOffsetX = (cx + cw / 2 - spec.anchorX) * PIXEL_SCALE;
      return [
        key,
        {
          texture: createCutoutTexture(actionSheet, spec.crop, spec.seamMode),
          width: cw * PIXEL_SCALE,
          height: ch * PIXEL_SCALE,
          offsetX: centerOffsetX,
        },
      ] as const;
    });
    return Object.fromEntries(entries) as Record<
      Exclude<AvatarPose, 'chill'>,
      {
        texture: THREE.CanvasTexture;
        width: number;
        height: number;
        offsetX: number;
      }
    >;
  }, [actionSheet]);

  useEffect(
    () => () => {
      chillBody.dispose();
      Object.values(faces).forEach((t) => t.dispose());
      Object.values(actionPoses).forEach((p) => p.texture.dispose());
    },
    [chillBody, faces, actionPoses]
  );

  const root = useRef<THREE.Group>(null);
  const chillGroupRef = useRef<THREE.Group>(null);
  const actionMeshRef = useRef<THREE.Mesh>(null);
  const actionMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const headJoint = useRef<THREE.Group>(null);
  const headMaterial = useRef<THREE.MeshBasicMaterial>(null);

  const timers = useRef({
    greetingId: 0,
    greetingElapsed: Number.POSITIVE_INFINITY,
    thinkingId: 0,
    thinkingElapsed: Number.POSITIVE_INFINITY,
    activePose: 'chill' as AvatarPose,
    posePopElapsed: 1,
  });

  useFrame((state, delta) => {
    if (!root.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const tm = timers.current;

    if (tm.greetingId !== greetingId) {
      tm.greetingId = greetingId;
      tm.greetingElapsed = 0;
    } else {
      tm.greetingElapsed += dt;
    }

    if (tm.thinkingId !== thinkingId) {
      tm.thinkingId = thinkingId;
      tm.thinkingElapsed = 0;
    } else {
      tm.thinkingElapsed += dt;
    }

    const activeChapter = getChapterIndex(scrollProgress);
    const greetingNow = isGreetingActive(tm.greetingElapsed);
    const thinkingNow = tm.thinkingElapsed >= 0 && tm.thinkingElapsed < 1.85;

    const nextPose = resolveAvatarPose({
      activeChapter,
      isGreeting: greetingNow,
      isThinking: thinkingNow,
      hasProjectFocus,
      expression,
    });

    if (nextPose !== tm.activePose) {
      tm.activePose = nextPose;
      tm.posePopElapsed = 0;
    } else {
      tm.posePopElapsed = Math.min(1, tm.posePopElapsed + dt * 4.5);
    }

    // Toggle visibility between articulated chill rig and full-body action poses
    const showChill = nextPose === 'chill';
    if (chillGroupRef.current) {
      chillGroupRef.current.visible = showChill;
    }
    if (actionMeshRef.current && actionMatRef.current) {
      actionMeshRef.current.visible = !showChill;
      if (!showChill) {
        const poseAsset = actionPoses[nextPose];
        if (actionMatRef.current.map !== poseAsset.texture) {
          actionMatRef.current.map = poseAsset.texture;
          actionMatRef.current.needsUpdate = true;
        }
        actionMeshRef.current.scale.set(poseAsset.width, poseAsset.height, 1);
        actionMeshRef.current.position.set(
          poseAsset.offsetX,
          poseAsset.height / 2,
          0
        );
      }
    }

    const nod = reducedMotion ? 0 : getGreetingNod(tm.greetingElapsed);
    const winkDuringGreeting =
      !reducedMotion && tm.greetingElapsed >= 0.12 && tm.greetingElapsed < 0.5;
    if (headMaterial.current) {
      headMaterial.current.map =
        faces[winkDuringGreeting ? 'playfulWink' : expression];
    }

    const look = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const targetStageX = resolveAvatarStageX(activeChapter);
    const damp = reducedMotion ? 1 : 1 - Math.exp(-5 * dt);

    root.current.position.x = THREE.MathUtils.lerp(
      root.current.position.x,
      targetStageX,
      damp
    );

    const yaw = THREE.MathUtils.clamp(
      Math.atan2(
        state.camera.position.x - root.current.position.x,
        state.camera.position.z - root.current.position.z
      ),
      -0.32,
      0.32
    );

    // Subtle squash-stretch spring on pose switch + calm breathing idle
    const popWave = reducedMotion
      ? 0
      : Math.sin(tm.posePopElapsed * Math.PI) * (1 - tm.posePopElapsed) * 0.045;
    const breath = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.007;

    root.current.scale.set(1 - popWave * 0.5, 1 + popWave + breath, 1);
    root.current.rotation.y = THREE.MathUtils.lerp(
      root.current.rotation.y,
      yaw + look * 0.06,
      damp
    );
    root.current.position.z = 0.04 + nod * 0.04;
    root.current.rotation.x = nod * 0.06;
    root.current.rotation.z = -nod * 0.035;

    if (headJoint.current) {
      headJoint.current.rotation.x = nod * 0.24;
      headJoint.current.rotation.y = THREE.MathUtils.lerp(
        headJoint.current.rotation.y,
        look * 0.06,
        damp
      );
      headJoint.current.rotation.z = THREE.MathUtils.lerp(
        headJoint.current.rotation.z,
        -look * 0.018,
        damp
      );
    }
  });

  return (
    <group
      ref={root}
      name="Illustrated 2.5D avatar"
      position={[0, 0.006, 0.04]}
      onClick={(event) => {
        event.stopPropagation();
        onCycleExpression();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* Subtle grounded contact shadow under the 2.5D character's shoes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.34, 24]} />
        <meshBasicMaterial color="#18181b" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* Pose 0: Articulated 3/4 Chill Turnaround Rig */}
      <group ref={chillGroupRef}>
        <mesh castShadow position={[0, (CHILL_BODY[3] * PIXEL_SCALE) / 2, 0]}>
          <planeGeometry
            args={[CHILL_BODY[2] * PIXEL_SCALE, CHILL_BODY[3] * PIXEL_SCALE]}
          />
          <meshBasicMaterial
            map={chillBody}
            transparent
            alphaTest={0.08}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <group ref={headJoint} position={[NECK_X, NECK_Y, HEAD_DEPTH]}>
          <mesh
            castShadow
            position={[HEAD_X - NECK_X, HEAD_Y - NECK_Y, 0]}
          >
            <planeGeometry
              args={[CHILL_HEAD[2] * PIXEL_SCALE, CHILL_HEAD[3] * PIXEL_SCALE]}
            />
            <meshBasicMaterial
              ref={headMaterial}
              map={faces[expression]}
              transparent
              alphaTest={0.08}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>

      {/* Poses 1..4: Full-Body Action Sheet Poses (WAVE, PRESENT, DEV MODE, THINKING) */}
      <mesh ref={actionMeshRef} visible={false} castShadow>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={actionMatRef}
          map={actionPoses.wave.texture}
          transparent
          alphaTest={0.08}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
