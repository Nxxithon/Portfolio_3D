import { CHARACTER_PALETTE } from './toonMaterials';

export const VOXEL_SIZE = 0.055;

export interface VoxelCell {
  x: number;
  y: number;
  z: number;
  color: string;
}

export interface VoxelCharacterParts {
  legs: VoxelCell[];
  torso: VoxelCell[];
  rightArm: VoxelCell[];
  leftArm: VoxelCell[];
  head: VoxelCell[];
}

function addBox(
  list: VoxelCell[],
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  colorFn: (x: number, y: number, z: number) => string | null
): void {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        const c = colorFn(x, y, z);
        if (c) list.push({ x, y, z, color: c });
      }
    }
  }
}

/**
 * Pure deterministic 3D Pixel (Voxel) blueprint of Nxxithon's character turnaround sheet.
 * Split into 5 hierarchical parts so legs, breathing torso, swinging arms, and gaze-tracking
 * head animate smoothly at 60fps via InstancedMesh.
 */
export function buildVoxelCharacter(): VoxelCharacterParts {
  const legs: VoxelCell[] = [];
  const torso: VoxelCell[] = [];
  const rightArm: VoxelCell[] = [];
  const leftArm: VoxelCell[] = [];
  const head: VoxelCell[] = [];

  // ===================== 1. LEGS & CHUNKY BLACK LOAFERS =====================
  for (const side of [-1, 1]) {
    const xStart = side === -1 ? -3 : 1;
    const xEnd = side === -1 ? -1 : 3;

    // Thick lug sole (y = 0)
    addBox(legs, xStart, xEnd, 0, 0, -1, 3, () => CHARACTER_PALETTE.sole);
    // Matte leather loafer upper (y = 1)
    addBox(legs, xStart, xEnd, 1, 1, -1, 2, (_x, _y, z) =>
      z === 1 ? '#22242b' : CHARACTER_PALETTE.leather
    );
    // Relaxed straight-leg blue denim (y = 2..11)
    addBox(legs, xStart, xEnd, 2, 11, -1, 1, (x, y, z) => {
      const isOuter = x === -3 || x === 3;
      const isFrontHighlight = z === 1 && (x === -2 || x === 2) && y >= 5 && y <= 9;
      if (isFrontHighlight) return '#5c81a3';
      if (isOuter) return CHARACTER_PALETTE.denimShadow;
      return CHARACTER_PALETTE.denim;
    });
  }
  // Denim pelvis/hip bridge (y = 12..13)
  addBox(legs, -3, 3, 12, 13, -1, 1, (x) =>
    Math.abs(x) === 3 ? CHARACTER_PALETTE.denimShadow : CHARACTER_PALETTE.denim
  );

  // ===================== 2. TORSO, SHIRT, SWEATER & MESSENGER BAG =====================
  // Light blue shirt hem peeking cleanly below sweater (y = 14)
  addBox(torso, -4, 4, 14, 14, -2, 2, (x, _y, z) => {
    if (Math.abs(x) === 4 && Math.abs(z) === 2) return null;
    return CHARACTER_PALETTE.shirt;
  });

  // Ribbed charcoal-black crewneck sweater (y = 15..22)
  addBox(torso, -4, 4, 15, 22, -2, 2, (x, y, z) => {
    if (Math.abs(x) === 4 && Math.abs(z) === 2) return null;
    if (y === 22 && Math.abs(x) === 4) return null;
    // Vertical ribbed knit column alternation
    return Math.abs(x) % 2 === 0
      ? CHARACTER_PALETTE.sweater
      : CHARACTER_PALETTE.sweaterRib;
  });

  // Light blue pointed shirt collar (y = 23 + front collar tips at y = 22, z = 2)
  addBox(torso, -2, 2, 23, 23, -1, 1, () => CHARACTER_PALETTE.shirt);
  torso.push(
    { x: -2, y: 22, z: 2, color: '#b4d2ef' },
    { x: 2, y: 22, z: 2, color: '#b4d2ef' },
    { x: -1, y: 22, z: 2, color: CHARACTER_PALETTE.shirt },
    { x: 1, y: 22, z: 2, color: CHARACTER_PALETTE.shirt }
  );

  // Neck (y = 23..24)
  addBox(torso, -1, 1, 23, 24, -1, 1, (_x, _y, z) =>
    z === -1 ? CHARACTER_PALETTE.skinShadow : CHARACTER_PALETTE.skin
  );

  // Crossbody Black Messenger Bag (character's left shoulder +X -> left hip +X)
  // Shoulder top bridge
  addBox(torso, 3, 3, 23, 23, -2, 2, () => CHARACTER_PALETTE.leather);
  // Front & back strap running down left side of chest/back
  for (let y = 15; y <= 22; y++) {
    const strapX = y < 18 ? 4 : 3;
    torso.push(
      { x: strapX, y, z: 2, color: CHARACTER_PALETTE.leather },
      { x: strapX, y, z: -2, color: CHARACTER_PALETTE.leather }
    );
  }
  // Structured messenger bag body at left hip (+X)
  addBox(torso, 5, 6, 13, 17, -2, 2, (x, y, z) => {
    if (x === 6 && y === 15 && z === 1) return '#3a404c'; // matte buckle
    if (y >= 16) return CHARACTER_PALETTE.sole; // soft top flap
    return CHARACTER_PALETTE.leather;
  });

  // ===================== 3. ARMS (LOCAL TO SHOULDER PIVOT) =====================
  const buildArm = (target: VoxelCell[], isLeft: boolean) => {
    const x0 = isLeft ? 0 : -1;
    const x1 = isLeft ? 1 : 0;
    // Sweater sleeve pushed up to mid-forearm (y = 0..-5)
    addBox(target, x0, x1, -5, 0, -1, 1, (x) =>
      Math.abs(x) % 2 === 0 ? CHARACTER_PALETTE.sweater : CHARACTER_PALETTE.sweaterRib
    );
    // Light blue rolled shirt cuff (y = -6)
    addBox(target, x0, x1, -6, -6, -1, 1, () => CHARACTER_PALETTE.shirt);
    // Forearm & hand (y = -9..-7)
    addBox(target, x0, x1, -9, -7, -1, 0, (_x, y) =>
      y === -9 ? CHARACTER_PALETTE.skinShadow : CHARACTER_PALETTE.skin
    );
  };
  buildArm(rightArm, false);
  buildArm(leftArm, true);

  // ===================== 4. HEAD, GLASSES, SILVER HOOP & PARTED NAVY HAIR =====================
  // Face & cranium (y = 0..6, x = -3..3, z = -3..3)
  addBox(head, -3, 3, 0, 6, -3, 3, (x, y, z) => {
    // Tapered anime jawline on bottom row
    if (y === 0 && (Math.abs(x) === 3 || z === -3)) return null;
    if (y === 0 && Math.abs(x) === 2 && z === 3) return CHARACTER_PALETTE.skinShadow;
    return CHARACTER_PALETTE.skin;
  });

  // Ears & silver left-ear hoop (+X)
  head.push(
    { x: -4, y: 2, z: 0, color: CHARACTER_PALETTE.skinShadow },
    { x: -4, y: 3, z: 0, color: CHARACTER_PALETTE.skin },
    { x: 4, y: 2, z: 0, color: CHARACTER_PALETTE.skinShadow },
    { x: 4, y: 3, z: 0, color: CHARACTER_PALETTE.skin },
    { x: 4, y: 1, z: 0, color: CHARACTER_PALETTE.silver }
  );

  // 3D Voxel Rectangular Glasses protruding at z = 4 (leaving eye windows open!)
  const glassFrameCoords: Array<[number, number, number]> = [
    // Right lens frame (-X)
    [-3, 4, 4], [-2, 4, 4], [-1, 4, 4],
    [-3, 3, 4],             [-1, 3, 4],
    [-3, 2, 4], [-2, 2, 4], [-1, 2, 4],
    // Nose bridge
    [0, 3, 4],
    // Left lens frame (+X)
    [1, 4, 4], [2, 4, 4], [3, 4, 4],
    [1, 3, 4],            [3, 3, 4],
    [1, 2, 4], [2, 2, 4], [3, 2, 4],
    // Temple arms back to ears
    [-4, 3, 3], [-4, 3, 2], [-4, 3, 1],
    [4, 3, 3],  [4, 3, 2],  [4, 3, 1],
  ];
  for (const [x, y, z] of glassFrameCoords) {
    head.push({ x, y, z, color: CHARACTER_PALETTE.glasses });
  }

  // Layered Parted Dark Navy Hair
  // Top crown (y = 7..8)
  addBox(head, -4, 4, 7, 7, -4, 3, (x, _y, z) => {
    if (Math.abs(x) === 4 && (z === 3 || z === -4)) return null;
    return (x + z) % 3 === 0 ? CHARACTER_PALETTE.hairHighlight : CHARACTER_PALETTE.hair;
  });
  addBox(head, -3, 3, 8, 8, -3, 2, (x, _y, z) =>
    Math.abs(x) <= 1 && z >= 0 ? CHARACTER_PALETTE.hairHighlight : CHARACTER_PALETTE.hair
  );

  // Back hair & tapered nape (z = -4)
  addBox(head, -4, 4, 1, 6, -4, -4, (x, y) => {
    if (y === 1 && Math.abs(x) === 4) return null;
    return y >= 5 ? CHARACTER_PALETTE.hairHighlight : CHARACTER_PALETTE.hair;
  });
  addBox(head, -2, 2, 0, 0, -4, -4, () => CHARACTER_PALETTE.hair);

  // Side volume & temple locks
  addBox(head, -4, -4, 4, 6, -3, 2, () => CHARACTER_PALETTE.hair);
  addBox(head, 4, 4, 4, 6, -3, 2, () => CHARACTER_PALETTE.hair);
  // Slight side tufts framing the ears
  head.push(
    { x: -4, y: 4, z: 3, color: CHARACTER_PALETTE.hair },
    { x: -4, y: 3, z: 2, color: CHARACTER_PALETTE.hair },
    { x: 4, y: 4, z: 3, color: CHARACTER_PALETTE.hair },
    { x: 4, y: 3, z: 2, color: CHARACTER_PALETTE.hair }
  );

  // Off-center parted curtain bangs across forehead (z = 4, y = 5..6)
  const bangCoords: Array<[number, number, number]> = [
    [-3, 6, 4], [-2, 6, 4], [-1, 6, 4], [1, 6, 4], [2, 6, 4], [3, 6, 4],
    [-4, 5, 4], [-3, 5, 4], [-2, 5, 4], [2, 5, 4], [3, 5, 4], [4, 5, 4],
  ];
  for (const [x, y, z] of bangCoords) {
    head.push({
      x,
      y,
      z,
      color: y === 6 ? CHARACTER_PALETTE.hairHighlight : CHARACTER_PALETTE.hair,
    });
  }

  return { legs, torso, rightArm, leftArm, head };
}
