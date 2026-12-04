export function clearPaperBackground(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
) {
  const queue = new Uint32Array(width * height);
  let end = 0;

  function clearIfPaper(pixel: number) {
    const offset = pixel * 4;
    if (pixels[offset + 3] === 0) return;

    const r = pixels[offset];
    const g = pixels[offset + 1];
    const b = pixels[offset + 2];
    const darkest = Math.min(r, g, b);
    const brightest = Math.max(r, g, b);
    if (darkest < 182 || brightest - darkest > 33) return;

    pixels[offset + 3] = 0;
    queue[end++] = pixel;
  }

  for (let x = 0; x < width; x++) {
    clearIfPaper(x);
    clearIfPaper((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    clearIfPaper(y * width);
    clearIfPaper(y * width + width - 1);
  }

  // Filling from the edge leaves details such as the whites of the eyes intact.
  for (let start = 0; start < end; start++) {
    const pixel = queue[start];
    const x = pixel % width;
    if (x > 0) clearIfPaper(pixel - 1);
    if (x < width - 1) clearIfPaper(pixel + 1);
    if (pixel >= width) clearIfPaper(pixel - width);
    if (pixel < (height - 1) * width) clearIfPaper(pixel + width);
  }
}

/**
 * Separates the single grazing seam between DEV MODE's laptop lid and THINKING's
 * right sleeve on the 1376x768 action sheet before flood-filling paper background.
 */
export function maskActionPoseSeam(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  cropX: number,
  cropY: number,
  pose: 'devMode' | 'thinking'
) {
  for (let ly = 0; ly < height; ly++) {
    const gy = cropY + ly;
    const laptopSeamX = Math.round(878 - ((gy - 238) / 86) * 17);

    for (let lx = 0; lx < width; lx++) {
      const gx = cropX + lx;
      let exclude = false;

      if (pose === 'devMode') {
        if (gy < 237 && gx > 856) exclude = true;
        else if (gy >= 237 && gy <= 325 && gx > laptopSeamX) exclude = true;
        else if (gy > 325 && gy < 670 && gx > 859) exclude = true;
      } else {
        if (gy >= 235 && gy <= 325 && gx <= laptopSeamX) exclude = true;
        else if (gy >= 670 && gx < 892) exclude = true;
      }

      if (exclude) {
        const off = (ly * width + lx) * 4;
        // Paint paper neutral so clearPaperBackground flood-fills inward cleanly
        pixels[off] = 246;
        pixels[off + 1] = 245;
        pixels[off + 2] = 242;
        pixels[off + 3] = 255;
      }
    }
  }
}

/**
 * De-fringes 1px JPEG paper halos along silhouette edges for clean alpha blending.
 */
export function softenCutoutFringe(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
) {
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const off = idx * 4;
      if (pixels[off + 3] === 0) continue;

      const hasEmptyNeighbor =
        pixels[off - 4 + 3] === 0 ||
        pixels[off + 4 + 3] === 0 ||
        pixels[off - width * 4 + 3] === 0 ||
        pixels[off + width * 4 + 3] === 0;

      if (!hasEmptyNeighbor) continue;

      const r = pixels[off];
      const g = pixels[off + 1];
      const b = pixels[off + 2];
      const lum = (r + g + b) / 3;
      if (lum > 145) {
        // Soften bright JPEG anti-aliased fringe into smooth translucent ink edge
        pixels[off + 3] = Math.round(
          Math.max(0, Math.min(255, ((215 - lum) / 70) * 255))
        );
      }
    }
  }
}

type Pixels = Pick<ImageData, 'data' | 'width' | 'height'>;

export function blendFacePatch(
  face: Pixels,
  patch: Pixels,
  left: number,
  top: number
) {
  for (let y = 0; y < patch.height; y++) {
    const dy = (2 * y + 1) / patch.height - 1;
    for (let x = 0; x < patch.width; x++) {
      const dx = (2 * x + 1) / patch.width - 1;
      const distance = Math.hypot(dx, dy);
      if (distance >= 1) continue;

      const patchOffset = (y * patch.width + x) * 4;
      const faceOffset = ((top + y) * face.width + left + x) * 4;
      const weight =
        Math.min(1, (1 - distance) / 0.34) * (patch.data[patchOffset + 3] / 255);

      for (let channel = 0; channel < 3; channel++) {
        const original = face.data[faceOffset + channel];
        face.data[faceOffset + channel] =
          original + (patch.data[patchOffset + channel] - original) * weight;
      }
    }
  }
}
