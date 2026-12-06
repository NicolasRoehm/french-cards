import {
  siAldinord, siAuchan, siBoulanger, siBurgerking, siCarrefour, siCastorama, siCora, siCultura, siDarty, siEdotleclerc,
  siFnac, siFranprix, siGrandfrais, siHandm, siIkea, siIntermarche, siKfc, siLeaderprice, siLeroymerlin, siLidl,
  siMagasinsu, siMcdonalds, siMonoprix, siNetto, siPicardsurgeles, siRelay, siSncf, siStarbucks, siUniqlo, siZara,
  type SimpleIcon,
} from 'simple-icons';

import { words } from './card-icons';

/**
 * Catalogue des enseignes connues : couleur principale et couleurs secondaires officielles (relevées sur les logos et
 * les sites des marques), logo en filigrane (Simple Icons, CC0, une seule couleur) ou, sans logo, ses initiales.
 * Les couleurs secondaires servent à départager deux cartes trop proches (brand-colors.ts).
 */
export interface Brand {
  name: string;
  /** Mots-clés reconnus dans le nom de la carte (minuscules, sans accents). */
  keywords: string[];
  primary: string;
  /** Couleurs secondaires du logo, de la plus marquante à la moins marquante. Jamais le blanc. */
  secondary: string[];
  /** Tracé du logo (viewBox 0 0 24 24). Absent : les initiales. */
  logo?: string;
  /** Sans logo : initiales en filigrane (2 lettres). Ni logo ni initiales : l'icône de commerce. */
  initials?: string;
}

const path = (icon: SimpleIcon) => icon.path;

export const BRANDS: Brand[] = [
  // Grande distribution
  { name: 'Carrefour', keywords: ['carrefour'], primary: '#004e9f', secondary: ['#ed1c24'], logo: path(siCarrefour) },
  { name: 'Auchan', keywords: ['auchan'], primary: '#e30613', secondary: ['#1d1d1b'], logo: path(siAuchan) },
  { name: 'E.Leclerc', keywords: ['leclerc', 'e leclerc'], primary: '#0066cc', secondary: ['#f39200'], logo: path(siEdotleclerc) },
  { name: 'Intermarché', keywords: ['intermarche', 'inter marche'], primary: '#ed1d24', secondary: ['#1d1d1b'], logo: path(siIntermarche) },
  { name: 'Super U', keywords: ['super u', 'hyper u', 'u express', 'systeme u', 'magasins u', 'cooperative u'], primary: '#007ab0', secondary: ['#e71b34', '#54bbab'], logo: path(siMagasinsu) },
  { name: 'Lidl', keywords: ['lidl'], primary: '#0050aa', secondary: ['#fff000', '#e60a14'], logo: path(siLidl) },
  { name: 'Aldi', keywords: ['aldi'], primary: '#2490d7', secondary: ['#f39200', '#00005f'], logo: path(siAldinord) },
  { name: 'Monoprix', keywords: ['monoprix', 'monop'], primary: '#e30613', secondary: [], logo: path(siMonoprix) },
  { name: 'Franprix', keywords: ['franprix'], primary: '#ec6237', secondary: ['#00a650'], logo: path(siFranprix) },
  { name: 'Cora', keywords: ['cora'], primary: '#e61845', secondary: ['#1d1d1b'], logo: path(siCora) },
  { name: 'Grand Frais', keywords: ['grand frais'], primary: '#ed2d2f', secondary: ['#3aaa35'], logo: path(siGrandfrais) },
  { name: 'Netto', keywords: ['netto'], primary: '#ffe500', secondary: ['#e30613'], logo: path(siNetto) },
  { name: 'Leader Price', keywords: ['leader price'], primary: '#e50005', secondary: ['#ffd500'], logo: path(siLeaderprice) },
  { name: 'Picard', keywords: ['picard'], primary: '#0011ac', secondary: [], logo: path(siPicardsurgeles) },
  { name: 'Casino', keywords: ['casino', 'geant casino'], primary: '#e2001a', secondary: ['#009639'], initials: 'CA' },
  // Bricolage, maison, jardin
  { name: 'Leroy Merlin', keywords: ['leroy merlin'], primary: '#78be20', secondary: ['#1d1d1b'], logo: path(siLeroymerlin) },
  { name: 'Castorama', keywords: ['castorama', 'casto'], primary: '#0071b9', secondary: ['#ffdd00'], logo: path(siCastorama) },
  { name: 'Brico Dépôt', keywords: ['brico depot'], primary: '#e30613', secondary: ['#1d1d1b'], initials: 'BD' },
  { name: 'Bricomarché', keywords: ['bricomarche', 'brico marche'], primary: '#ed1d24', secondary: ['#372123'], initials: 'BM' },
  { name: 'Mr.Bricolage', keywords: ['mr bricolage', 'monsieur bricolage'], primary: '#eb0029', secondary: ['#43b02a'], initials: 'MB' },
  { name: 'IKEA', keywords: ['ikea'], primary: '#0058a3', secondary: ['#ffdb00'], logo: path(siIkea) },
  { name: 'Botanic', keywords: ['botanic'], primary: '#00594d', secondary: ['#cc2929'] },
  // Culture, high-tech
  { name: 'Fnac', keywords: ['fnac'], primary: '#e1a925', secondary: ['#1d1d1b'], logo: path(siFnac) },
  { name: 'Darty', keywords: ['darty'], primary: '#eb1b23', secondary: ['#1d1d1b'], logo: path(siDarty) },
  { name: 'Boulanger', keywords: ['boulanger'], primary: '#fd5300', secondary: ['#1d1d1b'], logo: path(siBoulanger) },
  { name: 'Cultura', keywords: ['cultura'], primary: '#1d2c54', secondary: ['#e6007e'], logo: path(siCultura) },
  { name: 'Relay', keywords: ['relay'], primary: '#f26b00', secondary: ['#1d1d1b'], logo: path(siRelay) },
  // Restauration
  { name: "McDonald's", keywords: ['mcdonald', 'mcdonalds', 'mcdo'], primary: '#264f36', secondary: ['#ffbc0d', '#db0007'], logo: path(siMcdonalds) },
  { name: 'Burger King', keywords: ['burger king'], primary: '#d62300', secondary: ['#ff8732', '#502314'], logo: path(siBurgerking) },
  { name: 'KFC', keywords: ['kfc'], primary: '#e4002b', secondary: ['#1d1d1b'], logo: path(siKfc) },
  { name: 'Starbucks', keywords: ['starbucks'], primary: '#006241', secondary: ['#1e3932'], logo: path(siStarbucks) },
  // Mode
  { name: 'H&M', keywords: ['h m', 'hm', 'h et m'], primary: '#e50010', secondary: [], logo: path(siHandm) },
  { name: 'Zara', keywords: ['zara'], primary: '#1d1d1b', secondary: [], logo: path(siZara) },
  { name: 'Uniqlo', keywords: ['uniqlo'], primary: '#ff0000', secondary: [], logo: path(siUniqlo) },
  // Transport
  { name: 'SNCF', keywords: ['sncf', 'sncf connect', 'carte avantage'], primary: '#ca0939', secondary: ['#1d1d1b'], logo: path(siSncf) },
  // Vins, sport
  { name: 'Nicolas', keywords: ['nicolas'], primary: '#94292e', secondary: ['#1d1d1b'] },
  { name: 'OXXA Fitness', keywords: ['oxxa'], primary: '#5f298f', secondary: ['#c9a8ff'] },
];

const INDEX = BRANDS.flatMap((brand) => brand.keywords.map((keyword) => ({ brand, keyword: words(keyword) })));

/** Enseigne reconnue d'après le nom de la carte : le mot-clé le plus long trouvé en mot entier gagne. */
export function findBrand(name: string): Brand | undefined {
  const haystack = words(name);
  let best: { brand?: Brand; length: number } = { length: 0 };
  for (const { brand, keyword } of INDEX) {
    if (keyword.length > best.length && haystack.includes(keyword)) best = { brand, length: keyword.length };
  }
  return best.brand;
}
