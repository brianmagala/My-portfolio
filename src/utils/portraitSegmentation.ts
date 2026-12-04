export interface SegmentationResult {
  cutoutDataUrl: string;
  maskCanvas: HTMLCanvasElement;
  removedRatio: number;
  confidence: 'high' | 'moderate' | 'low';
  method: 'external-api' | 'auto-edge-flood' | 'studio-vignette';
  message: string;
}

const MAX_EXPORT_BYTES = 640000;

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load portrait image onto canvas.'));
    img.src = src;
  });
}

function getEffectiveImageDimensions(img: HTMLImageElement) {
  return {
    width: img.naturalWidth || img.width || 512,
    height: img.naturalHeight || img.height || 512,
  };
}

/**
 * Exports a square transparent-capable WebP dataUrl respecting zoom, offsetX/Y,
 * subjectScale, optional alpha mask canvas, and edge feathering.
 */
export async function exportFramedPortraitDataUrl(options: {
  sourceSrc: string;
  maskCanvas?: HTMLCanvasElement | null;
  zoom: number;
  offsetX: number;
  offsetY: number;
  subjectScale: number;
  edgeFeather: number;
}): Promise<string> {
  const {
    sourceSrc,
    maskCanvas,
    zoom,
    offsetX,
    offsetY,
    subjectScale,
    edgeFeather,
  } = options;

  const img = await loadImageElement(sourceSrc);
  const { width: srcW, height: srcH } = getEffectiveImageDimensions(img);

  // First compose source + mask (if provided) onto an intermediate canvas
  const workCanvas = document.createElement('canvas');
  workCanvas.width = srcW;
  workCanvas.height = srcH;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  workCtx.drawImage(img, 0, 0, srcW, srcH);

  if (maskCanvas) {
    const featheredMask = document.createElement('canvas');
    featheredMask.width = srcW;
    featheredMask.height = srcH;
    const fCtx = featheredMask.getContext('2d');
    if (fCtx) {
      if (edgeFeather > 0) {
        const blurAmount = Math.max(0.5, (edgeFeather / 24) * Math.min(srcW, srcH) * 0.028);
        fCtx.filter = `blur(${blurAmount.toFixed(1)}px)`;
      }
      fCtx.drawImage(maskCanvas, 0, 0, srcW, srcH);
      fCtx.filter = 'none';

      workCtx.globalCompositeOperation = 'destination-in';
      workCtx.drawImage(featheredMask, 0, 0, srcW, srcH);
      workCtx.globalCompositeOperation = 'source-over';
    }
  }

  // Render square framed output at progressive sizes if needed to fit Firestore size budget
  const sizes = [560, 460, 380];
  let outputDataUrl = '';

  for (const outSize of sizes) {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) continue;

    outCtx.clearRect(0, 0, outSize, outSize);

    // Cover scaling matching preview math
    const coverScale = Math.max(outSize / srcW, outSize / srcH);
    const totalScale = coverScale * (zoom / 100) * (subjectScale / 100);
    const drawW = srcW * totalScale;
    const drawH = srcH * totalScale;

    const shiftX = (offsetX / 100) * outSize;
    const shiftY = (offsetY / 100) * outSize;
    const drawX = (outSize - drawW) / 2 + shiftX;
    const drawY = (outSize - drawH) / 2 + shiftY;

    outCtx.drawImage(workCanvas, drawX, drawY, drawW, drawH);

    let quality = 0.92;
    outputDataUrl = outCanvas.toDataURL('image/webp', quality);
    while (outputDataUrl.length > MAX_EXPORT_BYTES && quality > 0.48) {
      quality -= 0.1;
      outputDataUrl = outCanvas.toDataURL('image/webp', quality);
    }

    if (outputDataUrl.length <= MAX_EXPORT_BYTES) {
      return outputDataUrl;
    }
  }

  return outputDataUrl;
}

/**
 * Composites an image with an edited alpha mask canvas (used live in the studio brush editor).
 */
export async function compositeCutoutPreview(
  sourceSrc: string,
  maskCanvas: HTMLCanvasElement,
  edgeFeather: number
): Promise<string> {
  const img = await loadImageElement(sourceSrc);
  const maxDim = 560;
  const { width: rawW, height: rawH } = getEffectiveImageDimensions(img);
  const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
  const w = Math.max(1, Math.round(rawW * scale));
  const h = Math.max(1, Math.round(rawH * scale));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return sourceSrc;

  ctx.drawImage(img, 0, 0, w, h);

  const fMask = document.createElement('canvas');
  fMask.width = w;
  fMask.height = h;
  const fCtx = fMask.getContext('2d');
  if (fCtx) {
    if (edgeFeather > 0) {
      fCtx.filter = `blur(${(edgeFeather * 0.45).toFixed(1)}px)`;
    }
    fCtx.drawImage(maskCanvas, 0, 0, w, h);
    fCtx.filter = 'none';
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(fMask, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  return out.toDataURL('image/webp', 0.92);
}

/**
 * Optional configurable external background-removal endpoint.
 * Never injects hardcoded secret API keys on the client.
 */
export async function performExternalSegmentation(
  sourceSrc: string,
  endpointUrl: string
): Promise<SegmentationResult> {
  const cleanUrl = endpointUrl.trim();
  if (!cleanUrl || (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('/'))) {
    throw new Error('Background removal endpoint must be a valid HTTPS URL or relative proxy path.');
  }

  const img = await loadImageElement(sourceSrc);
  const { width: rawW, height: rawH } = getEffectiveImageDimensions(img);
  const scale = Math.min(1, 768 / Math.max(rawW, rawH));
  const w = Math.max(1, Math.round(rawW * scale));
  const h = Math.max(1, Math.round(rawH * scale));

  const payloadCanvas = document.createElement('canvas');
  payloadCanvas.width = w;
  payloadCanvas.height = h;
  const pCtx = payloadCanvas.getContext('2d');
  if (!pCtx) throw new Error('Canvas unavailable.');
  pCtx.drawImage(img, 0, 0, w, h);

  const blob = await new Promise<Blob | null>((res) =>
    payloadCanvas.toBlob((b) => res(b), 'image/png')
  );
  if (!blob) throw new Error('Could not encode portrait for upload.');

  const formData = new FormData();
  formData.append('image_file', blob, 'portrait.png');

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 14000);

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Endpoint returned HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    let resultDataUrl = '';

    if (contentType.includes('application/json')) {
      const json = (await response.json()) as { imageDataUrl?: string; image?: string; url?: string };
      resultDataUrl = json.imageDataUrl || json.image || json.url || '';
    } else if (contentType.startsWith('image/')) {
      const outBlob = await response.blob();
      resultDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(outBlob);
      });
    }

    if (!resultDataUrl) {
      throw new Error('Endpoint did not return a transparent cutout image.');
    }

    const cutoutImg = await loadImageElement(resultDataUrl);
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = w;
    maskCanvas.height = h;
    const mCtx = maskCanvas.getContext('2d');
    if (!mCtx) throw new Error('Could not initialize cutout mask.');

    mCtx.drawImage(cutoutImg, 0, 0, w, h);
    const mData = mCtx.getImageData(0, 0, w, h);
    let transparentPixels = 0;
    for (let i = 0; i < mData.data.length; i += 4) {
      const alpha = mData.data[i + 3];
      if (alpha < 128) transparentPixels++;
      mData.data[i] = 255;
      mData.data[i + 1] = 255;
      mData.data[i + 2] = 255;
    }
    mCtx.putImageData(mData, 0, 0);

    const removedRatio = transparentPixels / (w * h);
    return {
      cutoutDataUrl: resultDataUrl,
      maskCanvas,
      removedRatio,
      confidence: removedRatio > 0.08 && removedRatio < 0.88 ? 'high' : 'moderate',
      method: 'external-api',
      message: 'Subject isolated via configured segmentation service.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Local client-side portrait segmentation:
 * - 'auto': Edge-guided perimeter color flood-fill with central head/torso core protection + Sobel edge barriers.
 * - 'vignette': Reliable smooth elliptical portrait spotlight fallback when background contrast is insufficient.
 */
export async function performLocalPortraitSegmentation(
  sourceSrc: string,
  options: {
    sensitivity: number; // 10 - 95
    featherPx: number;   // 0 - 24
    mode: 'auto' | 'vignette';
  }
): Promise<SegmentationResult> {
  const { sensitivity, featherPx, mode } = options;
  const img = await loadImageElement(sourceSrc);
  const { width: rawW, height: rawH } = getEffectiveImageDimensions(img);

  const workMax = 380;
  const scale = Math.min(1, workMax / Math.max(rawW, rawH));
  const w = Math.max(32, Math.round(rawW * scale));
  const h = Math.max(32, Math.round(rawH * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!sCtx) throw new Error('Canvas 2D context unavailable.');
  sCtx.drawImage(img, 0, 0, w, h);

  const imgData = sCtx.getImageData(0, 0, w, h);
  const pixels = imgData.data;
  const totalPixels = w * h;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext('2d');
  if (!mCtx) throw new Error('Mask canvas unavailable.');

  if (mode === 'vignette') {
    const maskImg = mCtx.createImageData(w, h);
    const md = maskImg.data;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const rx = w * 0.37;
    const ry = h * 0.44;
    let removed = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.sqrt(dx * dx + dy * dy);
        let alpha = 255;
        if (d >= 1.08) {
          alpha = 0;
          removed++;
        } else if (d > 0.72) {
          const t = (d - 0.72) / (1.08 - 0.72);
          alpha = Math.round(255 * (1 - t * t * (3 - 2 * t)));
          if (alpha < 128) removed++;
        }
        const idx = (y * w + x) * 4;
        md[idx] = 255;
        md[idx + 1] = 255;
        md[idx + 2] = 255;
        md[idx + 3] = alpha;
      }
    }
    mCtx.putImageData(maskImg, 0, 0);
    const cutoutDataUrl = await compositeCutoutPreview(sourceSrc, maskCanvas, featherPx);

    return {
      cutoutDataUrl,
      maskCanvas,
      removedRatio: removed / totalPixels,
      confidence: 'moderate',
      method: 'studio-vignette',
      message:
        'Applied smooth circular studio spotlight cutout. Use the Erase / Restore brush to fine-tune shoulder or hair edges.',
    };
  }

  // Auto mode: Compute grayscale + Sobel edge magnitude
  const luma = new Float32Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    luma[i] = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
  }

  const edges = new Float32Array(totalPixels);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx =
        -luma[idx - w - 1] +
        luma[idx - w + 1] -
        2 * luma[idx - 1] +
        2 * luma[idx + 1] -
        luma[idx + w - 1] +
        luma[idx + w + 1];
      const gy =
        -luma[idx - w - 1] -
        2 * luma[idx - w] -
        luma[idx - w + 1] +
        luma[idx + w - 1] +
        2 * luma[idx + w] +
        luma[idx + w + 1];
      edges[idx] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.45);
    }
  }

  // Sample perimeter background swatches along top & upper-left/right borders
  const swatches: [number, number, number][] = [];
  const stepX = Math.max(2, Math.floor(w / 24));
  const stepY = Math.max(2, Math.floor(h / 20));
  for (let x = 0; x < w; x += stepX) {
    const idx = x * 4;
    swatches.push([pixels[idx], pixels[idx + 1], pixels[idx + 2]]);
  }
  for (let y = 0; y < Math.floor(h * 0.72); y += stepY) {
    const idxL = (y * w) * 4;
    const idxR = (y * w + (w - 1)) * 4;
    swatches.push([pixels[idxL], pixels[idxL + 1], pixels[idxL + 2]]);
    swatches.push([pixels[idxR], pixels[idxR + 1], pixels[idxR + 2]]);
  }

  // Deduplicate similar swatches to keep fast palette (~12 clusters)
  const palette: [number, number, number][] = [];
  for (const s of swatches) {
    const exists = palette.some(
      (p) => Math.abs(p[0] - s[0]) + Math.abs(p[1] - s[1]) + Math.abs(p[2] - s[2]) < 24
    );
    if (!exists) {
      palette.push(s);
      if (palette.length >= 14) break;
    }
  }

  const distToPalette = (r: number, g: number, b: number) => {
    let best = 999;
    for (let k = 0; k < palette.length; k++) {
      const p = palette[k];
      const dr = r - p[0];
      const dg = g - p[1];
      const db = b - p[2];
      const d = Math.sqrt(dr * dr + dg * dg + db * db);
      if (d < best) best = d;
    }
    return best;
  };

  // BFS Flood fill from exterior perimeter
  const visited = new Uint8Array(totalPixels);
  const isBg = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let qHead = 0;
  let qTail = 0;

  const threshold = 22 + (sensitivity / 100) * 68; // ~28..90 RGB euclidean
  const localDiffLimit = 10 + (sensitivity / 100) * 26;
  const edgeStop = 32 + (100 - sensitivity) * 0.45;

  // Protected central face oval to avoid cutting through eyes/nose/skin on similar wall tones
  const isProtectedCore = (x: number, y: number) => {
    const dx = (x - w * 0.5) / (w * 0.16);
    const dy = (y - h * 0.36) / (h * 0.22);
    return dx * dx + dy * dy < 1;
  };

  const trySeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    const p = idx * 4;
    if (distToPalette(pixels[p], pixels[p + 1], pixels[p + 2]) <= threshold * 1.15) {
      isBg[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, 1);
  }
  for (let y = 0; y < Math.floor(h * 0.85); y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (qHead < qTail) {
    const curr = queue[qHead++];
    const cx = curr % w;
    const cy = Math.floor(curr / w);
    const cp = curr * 4;
    const cr = pixels[cp];
    const cg = pixels[cp + 1];
    const cb = pixels[cp + 2];

    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < w - 1 ? curr + 1 : -1,
      cy > 0 ? curr - w : -1,
      cy < h - 1 ? curr + w : -1,
    ];

    for (let n = 0; n < 4; n++) {
      const next = neighbors[n];
      if (next < 0 || visited[next]) continue;
      visited[next] = 1;

      const nx = next % w;
      const ny = Math.floor(next / w);
      if (isProtectedCore(nx, ny)) continue;

      const np = next * 4;
      const nr = pixels[np];
      const ng = pixels[np + 1];
      const nb = pixels[np + 2];

      const pDist = distToPalette(nr, ng, nb);
      const stepDist = Math.sqrt(
        (nr - cr) * (nr - cr) + (ng - cg) * (ng - cg) + (nb - cb) * (nb - cb)
      );
      const edgeVal = edges[next];

      // Allow strong match to border palette OR smooth gradient continuity behind weak edge
      if (
        (pDist <= threshold && edgeVal < edgeStop * 1.35) ||
        (pDist <= threshold * 1.32 && stepDist <= localDiffLimit && edgeVal < edgeStop)
      ) {
        isBg[next] = 1;
        queue[qTail++] = next;
      }
    }
  }

  // Smooth jagged mask edges with 3x3 majority/alpha filter
  const alphaOut = new Uint8ClampedArray(totalPixels);
  let removedCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      let fgNeighbors = 0;
      let count = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const yy = y + oy;
          const xx = x + ox;
          if (yy >= 0 && yy < h && xx >= 0 && xx < w) {
            count++;
            if (!isBg[yy * w + xx]) fgNeighbors++;
          }
        }
      }
      const alpha = isBg[idx]
        ? fgNeighbors >= 6
          ? 140
          : 0
        : fgNeighbors <= 2
        ? 90
        : 255;
      alphaOut[idx] = alpha;
      if (alpha < 128) removedCount++;
    }
  }

  const maskImg = mCtx.createImageData(w, h);
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    maskImg.data[p] = 255;
    maskImg.data[p + 1] = 255;
    maskImg.data[p + 2] = 255;
    maskImg.data[p + 3] = alphaOut[i];
  }
  mCtx.putImageData(maskImg, 0, 0);

  const removedRatio = removedCount / totalPixels;
  const cutoutDataUrl = await compositeCutoutPreview(sourceSrc, maskCanvas, featherPx);

  let confidence: SegmentationResult['confidence'] = 'high';
  let message = 'Background isolated cleanly. Fine-tune edge feather or use brush tools if needed.';

  if (removedRatio < 0.08) {
    confidence = 'low';
    message =
      'Automatic cutout removed very little background (<8%). Background may match clothing or have strong textures — increase Sensitivity, use the Erase brush, or switch to Studio Vignette fallback.';
  } else if (removedRatio > 0.82) {
    confidence = 'low';
    message =
      'Automatic cutout removed too much area (>82%). Lower Sensitivity or use the Restore brush to bring back shoulders/hair.';
  } else if (removedRatio < 0.18 || removedRatio > 0.68) {
    confidence = 'moderate';
    message =
      'Subject partially isolated. Adjust Sensitivity, Edge Softness, or touch up edges with the Restore/Erase brush.';
  }

  return {
    cutoutDataUrl,
    maskCanvas,
    removedRatio,
    confidence,
    method: 'auto-edge-flood',
    message,
  };
}
