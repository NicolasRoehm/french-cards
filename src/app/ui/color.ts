/** Texte noir ou blanc selon la luminance de la couleur de fond. */
export function readableText(hex: string): string {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match) return '#fff';
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.6 ? '#111827' : '#fff';
}

export interface Hsv {
  /** Teinte en degrés (0-360). */
  h: number;
  /** Saturation et luminosité (0-1). */
  s: number;
  v: number;
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((part) => Math.round(Math.min(255, Math.max(0, part))).toString(16).padStart(2, '0')).join('');
}

export function hsvOf(r: number, g: number, b: number): Hsv {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const delta = max - Math.min(rn, gn, bn);
  let h = 0;
  if (delta) {
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max };
}

export function hexToHsv(hex: string): Hsv {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match) return { h: 0, s: 0, v: 0 };
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16));
  return hsvOf(r, g, b);
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return rgbToHex(f(5), f(3), f(1));
}

// OKLab : une variation de luminosité perçue identique quelle que soit la teinte (le vert ne bouge pas plus que le bleu).
export type Lab = [number, number, number];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => 255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));

export function hexToLab(hex: string): Lab | null {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match) return null;
  const [r, g, b] = match.slice(1).map((part) => toLinear(parseInt(part, 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function labToHex([L, a, b]: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return rgbToHex(
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  );
}

/** Même teinte, luminosité OKLab décalée de `delta` (-1 à 1), chroma multipliée par `chroma`. */
export function shiftLightness(hex: string, delta: number, chroma = 1): string {
  const lab = hexToLab(hex);
  if (!lab) return hex;
  return labToHex([Math.min(0.98, Math.max(0.05, lab[0] + delta)), lab[1] * chroma, lab[2] * chroma]);
}

/** Couleur claire (luminosité OKLab > 0,72) : ses nuances se prennent vers le sombre. */
export function isLightColor(hex: string): boolean {
  return (hexToLab(hex)?.[0] ?? 0) > 0.72;
}

/**
 * Teintes de la finition « satin » d'une carte, dérivées de sa couleur : la lumière du haut (toujours plus claire,
 * jamais plus sombre), l'icône ton sur ton (même écart sur toutes les cartes, vers le clair sur une carte foncée et
 * vers le sombre sur une carte claire ; `tintTop` quand l'icône est posée dans la lumière du haut) et l'ombre portée.
 */
export function satinShades(hex: string): { light: string; tint: string; tintTop: string; shadow: string } {
  const toward = isLightColor(hex) ? -1 : 1;
  return {
    light: shiftLightness(hex, 0.07, 0.95),
    tint: shiftLightness(hex, toward * 0.07),
    // Icon placed in the lit top of the card (large face): the same step, taken from the light instead of the colour
    tintTop: shiftLightness(hex, 0.07 + toward * 0.08, 0.95),
    shadow: shiftLightness(hex, -0.25),
  };
}
