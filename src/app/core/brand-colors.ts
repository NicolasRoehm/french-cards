import { Lab, hexToLab, labToHex } from '../ui/color';
import { Brand, findBrand } from './brands';

/**
 * Couleur d'une carte d'enseigne, équilibrée avec les autres cartes pour qu'on les distingue d'un coup d'œil.
 *
 * Ordre de préférence (le moins coûteux qui s'écarte assez des cartes déjà là gagne) :
 *  1. la couleur principale officielle telle quelle ;
 *  2. une nuance de la principale (luminosité surtout, teinte à ±6° au plus) ;
 *  3. une couleur secondaire officielle (jamais le blanc) ;
 *  4. une secondaire sombre nuancée (anthracite, chocolat, bordeaux noir…).
 * Une secondaire coûte plus cher quand plus de 20 % des cartes en portent déjà une : la grille garde les couleurs des marques.
 * Les distances sont mesurées en OKLab, où un même écart se voit autant quelle que soit la teinte.
 */
export type ColorKind = 'official' | 'shade' | 'secondary' | 'secondary-shade';

export interface ColorChoice {
  color: string;
  kind: ColorKind;
}

/** Écart minimal (OKLab) entre deux cartes. */
const MIN_DISTANCE = 0.075;
/** Part de cartes en couleur secondaire au-delà de laquelle une secondaire devient plus chère. */
const SECONDARY_SHARE = 0.2;

interface Option extends ColorChoice {
  cost: number;
}

type Lch = [l: number, c: number, h: number];

function toLch(hex: string): Lch {
  const [l, a, b] = hexToLab(hex) ?? [0, 0, 0];
  return [l, Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI];
}

function fromLch([l, c, h]: Lch): string {
  const rad = (h * Math.PI) / 180;
  return labToHex([l, c * Math.cos(rad), c * Math.sin(rad)]);
}

function distance(a: Lab, b: Lab): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Nuances de la principale : luminosité ±0,16, teinte ±6°, un peu désaturées quand elles foncent. */
function shades(primary: string): Option[] {
  const [l, c, h] = toLch(primary);
  const options: Option[] = [];
  for (let dh = -6; dh <= 6; dh += 2) {
    for (let step = -8; step <= 8; step++) {
      const dl = step / 50;
      const lightness = l + dl;
      if ((dh === 0 && step === 0) || lightness < 0.28 || lightness > 0.8) continue;
      const cost = (dh / 6) ** 2 * 0.25 + (dl / 0.16) ** 2 * 0.25;
      options.push({ cost, kind: 'shade', color: fromLch([lightness, c * (1 - Math.max(0, -dl) * 0.6), h + dh]) });
    }
  }
  return options;
}

/** Secondaires officielles, et pour les sombres (noir, brun) des variantes teintées de la même famille. */
function secondaries(brand: Brand, penalty: number): Option[] {
  const options: Option[] = [];
  const primaryHue = toLch(brand.primary)[2];
  for (const secondary of brand.secondary) {
    const [l, c, h] = toLch(secondary);
    if (l >= 0.93) continue;
    options.push({ cost: 0.45 + penalty, kind: 'secondary', color: secondary });
    if (l >= 0.4) continue;
    const hue = c > 0.02 ? h : primaryHue;
    for (let lightness = 0.24; lightness <= 0.45; lightness += 0.03) {
      for (const chroma of [0, 0.03, 0.06]) {
        const cost = 0.55 + penalty + Math.abs(lightness - l) + Math.abs(chroma - c);
        options.push({ cost, kind: 'secondary-shade', color: fromLch([lightness, chroma, hue]) });
      }
    }
  }
  return options;
}

/**
 * Meilleure couleur pour une enseigne, à côté des cartes déjà placées.
 * @param others - Couleurs des autres cartes.
 * @param secondaryShare - Part (0-1) des autres cartes déjà en couleur secondaire.
 */
export function balancedColor(brand: Brand, others: string[], secondaryShare = 0): ColorChoice {
  const placed = others.map((hex) => hexToLab(hex)).filter((lab): lab is Lab => lab !== null);
  const nearest = (hex: string) => {
    const lab = hexToLab(hex)!;
    return placed.reduce((min, other) => Math.min(min, distance(lab, other)), Infinity);
  };
  const penalty = Math.max(0, secondaryShare - SECONDARY_SHARE) * 3;
  const options: Option[] = [
    { cost: 0, kind: 'official' as const, color: brand.primary },
    ...shades(brand.primary),
    ...secondaries(brand, penalty),
  ].sort((a, b) => a.cost - b.cost);
  const best = options.find((option) => nearest(option.color) >= MIN_DISTANCE);
  return best ? { color: best.color, kind: best.kind } : { color: brand.primary, kind: 'official' };
}

/** Couleurs officielles d'une enseigne, pour le formulaire : la principale puis les secondaires (sans le blanc). */
export function officialColors(brand: Brand): string[] {
  return [brand.primary, ...brand.secondary.filter((hex) => toLch(hex)[0] < 0.93)];
}

export interface Harmonized<T> {
  card: T;
  brand?: Brand;
  color: string;
  kind: ColorKind | 'kept';
}

/**
 * Recalcule les couleurs de toute une collection, dans l'ordre d'ajout (les plus anciennes servent de repère).
 * Une carte d'enseigne inconnue garde sa couleur : c'est un choix de l'utilisateur, elle compte seulement comme voisine.
 */
export function harmonize<T extends { name: string; color: string; createdAt: number }>(cards: T[]): Harmonized<T>[] {
  const ordered = [...cards].sort((a, b) => a.createdAt - b.createdAt);
  const result: Harmonized<T>[] = [];
  for (const card of ordered) {
    const brand = findBrand(card.name);
    if (!brand) {
      result.push({ card, color: card.color, kind: 'kept' });
      continue;
    }
    const secondary = result.filter((item) => item.kind === 'secondary' || item.kind === 'secondary-shade').length;
    const others = [...result.map((item) => item.color), ...ordered.slice(result.length + 1).filter((other) => !findBrand(other.name)).map((other) => other.color)];
    const choice = balancedColor(brand, others, secondary / Math.max(1, result.length));
    result.push({ card, brand, ...choice });
  }
  return result;
}
