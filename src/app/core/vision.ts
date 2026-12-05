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
  minLineCount: 2,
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

/** Format BarcodeDetector (qr_code, ean_13…) → nom zxing (QRCode, EAN13…), que normalizeFormat sait relire. */
const NATIVE_FORMATS: Record<string, string> = {
  code_128: 'Code128', code_39: 'Code39', code_93: 'Code93', codabar: 'Codabar', ean_13: 'EAN13', ean_8: 'EAN8',
  itf: 'ITF', upc_a: 'UPCA', upc_e: 'UPCE', qr_code: 'QRCode', data_matrix: 'DataMatrix', pdf417: 'PDF417', aztec: 'Aztec',
};

interface NativeDetector {
  detect(source: ImageBitmapSource): Promise<{ rawValue: string; format: string }[]>;
}

let native: Promise<NativeDetector | null> | undefined;

/** Détecteur du système (ML Kit sur Android), bien plus tolérant au flou que zxing. null s'il n'existe pas. */
function nativeDetector(): Promise<NativeDetector | null> {
  native ??= (async () => {
    const Detector = (globalThis as { BarcodeDetector?: { new (options: { formats: string[] }): NativeDetector; getSupportedFormats(): Promise<string[]> } }).BarcodeDetector;
    if (!Detector) return null;
    const formats = (await Detector.getSupportedFormats().catch(() => [] as string[])).filter((format) => format in NATIVE_FORMATS);
    return formats.length ? new Detector({ formats }) : null;
  })();
  return native;
}

/** Nom du moteur de lecture utilisé (affiché dans le diagnostic du viseur). */
export async function decoderName(): Promise<string> {
  return (await nativeDetector()) ? 'natif + zxing' : 'zxing';
}

export async function decode(image: ImageData): Promise<DecodedCode | null> {
  const detector = await nativeDetector();
  if (detector) {
    const [found] = await detector.detect(image).catch(() => []);
    if (found?.rawValue && NATIVE_FORMATS[found.format]) return { value: found.rawValue, format: NATIVE_FORMATS[found.format] };
  }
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
