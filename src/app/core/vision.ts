import type { ReaderOptions } from 'zxing-wasm/reader';

import { hsvOf, rgbToHex } from '../ui/color';

export interface DecodedCode {
  value: string;
  format: string;
}

/** Formats que l'app sait redessiner (bwip-js). */
const READER_OPTIONS: ReaderOptions = {
  formats: ['Code128', 'EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code39', 'Code93', 'ITF', 'Codabar', 'QRCode', 'DataMatrix', 'PDF417', 'Aztec'],
  tryHarder: true,
  // Un code linéaire doit être confirmé par plusieurs lignes de l'image : évite les lectures tronquées.
  minLineCount: 3,
  maxNumberOfSymbols: 1,
  textMode: 'Plain',
};

let reader: Promise<typeof import('zxing-wasm/reader')> | undefined;

/** zxing-wasm chargé à la demande, binaire WASM servi par l'app (pas de CDN). */
function loadReader(): Promise<typeof import('zxing-wasm/reader')> {
  reader ??= import('zxing-wasm/reader').then((module) => {
    module.prepareZXingModule({
      overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? `wasm/${path}` : prefix + path) },
    });
    return module;
  });
  return reader;
}

export async function decode(image: ImageData): Promise<DecodedCode | null> {
  const { readBarcodes } = await loadReader();
  const [result] = await readBarcodes(image, READER_OPTIONS);
  if (!result?.isValid || !result.text) return null;
  return { value: result.text, format: result.format };
}

/**
 * Couleur dominante d'une image : les pixels gris, blancs et noirs sont écartés, les teintes sont regroupées
 * par tranches de 15° et pondérées par leur saturation. Sans couleur franche (carte blanche, noire, grise),
 * renvoie la couleur moyenne, ou null si `strict`.
 */
export function dominantColor({ data }: ImageData, strict = false): string | null {
  const buckets = new Map<number, { weight: number; r: number; g: number; b: number }>();
  let total = { r: 0, g: 0, b: 0, n: 0 };
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    total = { r: total.r + r, g: total.g + g, b: total.b + b, n: total.n + 1 };
    const { h, s, v } = hsvOf(r, g, b);
    if (s < 0.28 || v < 0.18) continue;
    const key = Math.round(h / 15) % 24;
    const weight = s * v;
    const bucket = buckets.get(key) ?? { weight: 0, r: 0, g: 0, b: 0 };
    buckets.set(key, { weight: bucket.weight + weight, r: bucket.r + r * weight, g: bucket.g + g * weight, b: bucket.b + b * weight });
  }
  const best = [...buckets.values()].sort((a, b) => b.weight - a.weight)[0];
  // Presque aucun pixel coloré : carte blanche, noire ou grise.
  if (!best || best.weight < total.n * 0.03) {
    if (strict) return null;
    return rgbToHex(total.r / total.n, total.g / total.n, total.b / total.n);
  }
  return rgbToHex(best.r / best.weight, best.g / best.weight, best.b / best.weight);
}

/** Couleur moyenne d'un petit carré autour d'un point (touche sur l'image). */
export function colorAt({ data, width, height }: ImageData, x: number, y: number, radius = 4): string {
  let [r, g, b, n] = [0, 0, 0, 0];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const px = Math.min(width - 1, Math.max(0, Math.round(x) + dx));
      const py = Math.min(height - 1, Math.max(0, Math.round(y) + dy));
      const i = (py * width + px) * 4;
      [r, g, b, n] = [r + data[i], g + data[i + 1], b + data[i + 2], n + 1];
    }
  }
  return rgbToHex(r / n, g / n, b / n);
}
