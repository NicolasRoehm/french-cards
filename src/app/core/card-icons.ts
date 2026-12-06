/**
 * Icônes de commerce affichées en filigrane sur une carte : une seule bibliothèque (Phosphor, graisse « light »)
 * pour un trait identique partout. `keywords` sert à deviner l'icône d'après le nom de l'enseigne.
 */
export interface CardIcon {
  /** Nom Phosphor (classe `ph-<id>`). */
  id: string;
  label: string;
  keywords: string[];
}

export const DEFAULT_ICON = 'storefront';

export const CARD_ICONS: CardIcon[] = [
  { id: 'storefront', label: 'Commerce', keywords: ['boutique', 'magasin', 'commerce'] },
  { id: 'shopping-cart', label: 'Grande surface', keywords: [
    'carrefour', 'leclerc', 'e leclerc', 'auchan', 'intermarche', 'super u', 'hyper u', 'systeme u', 'magasins u', 'casino',
    'geant', 'cora', 'lidl', 'aldi', 'netto', 'match', 'leader price', 'costco', 'metro', 'hypermarche', 'supermarche',
    'grand frais', 'colruyt'] },
  { id: 'basket', label: 'Épicerie', keywords: [
    'epicerie', 'carrefour city', 'carrefour express', 'carrefour market', 'monoprix', 'franprix', 'monop', 'spar', 'proxi',
    'vival', 'coccinelle', 'marche', 'primeur', 'u express', 'intermarche express'] },
  { id: 'leaf', label: 'Bio', keywords: ['bio', 'biocoop', 'naturalia', 'la vie claire', 'bio c bon', 'satoriz', 'botanic bio'] },
  { id: 'snowflake', label: 'Surgelés', keywords: ['picard', 'thiriet', 'surgeles'] },
  { id: 'wine', label: 'Cave à vin', keywords: ['cave', 'vin', 'vins', 'nicolas', 'v and b', 'vandb', 'cavavin', 'repaire de bacchus'] },
  { id: 'beer-stein', label: 'Bar', keywords: ['bar', 'pub', 'brasserie', 'biere', 'bieres'] },
  { id: 'hamburger', label: 'Burger', keywords: [
    'burger', 'mcdonald', 'mcdonalds', 'mcdo', 'burger king', 'quick', 'five guys', 'kfc', 'o tacos', 'subway', 'big fernand'] },
  { id: 'pizza', label: 'Pizza', keywords: ['pizza', 'pizzeria', 'domino', 'dominos', 'pizza hut', 'del arte', 'le kiosque a pizzas'] },
  { id: 'fork-knife', label: 'Restaurant', keywords: [
    'restaurant', 'resto', 'buffalo grill', 'hippopotamus', 'flunch', 'courtepaille', 'leon', 'del taco', 'sushi', 'sushi shop'] },
  { id: 'coffee', label: 'Café', keywords: ['cafe', 'coffee', 'starbucks', 'columbus', 'nespresso', 'malongo', 'salon de the'] },
  { id: 'bread', label: 'Boulangerie', keywords: [
    'boulangerie', 'fournil', 'fournee', 'paul', 'marie blachere', 'ange', 'la mie caline', 'brioche doree', 'feuillette'] },
  { id: 'cake', label: 'Pâtisserie', keywords: ['patisserie', 'laduree', 'chocolat', 'chocolatier', 'jeff de bruges', 'de neuville'] },
  { id: 'ice-cream', label: 'Glacier', keywords: ['glace', 'glaces', 'glacier', 'amorino', 'ben jerry'] },
  { id: 'fish', label: 'Poissonnerie', keywords: ['poisson', 'poissonnerie', 'maree'] },
  { id: 'pill', label: 'Pharmacie', keywords: ['pharmacie', 'parapharmacie', 'pharma', 'sante'] },
  { id: 'sparkle', label: 'Beauté', keywords: [
    'beaute', 'parfum', 'parfumerie', 'sephora', 'marionnaud', 'nocibe', 'yves rocher', 'occitane', 'kiko', 'lush', 'rituals'] },
  { id: 'scissors', label: 'Coiffeur', keywords: ['coiffeur', 'coiffure', 'barbier', 'barber', 'salon', 'saint algue', 'franck provost'] },
  { id: 'eyeglasses', label: 'Opticien', keywords: [
    'optique', 'opticien', 'optic', 'afflelou', 'krys', 'optical center', 'grand optical', 'atol', 'lissac', 'general d optique'] },
  { id: 't-shirt', label: 'Mode', keywords: [
    'mode', 'vetements', 'zara', 'h m', 'hm', 'kiabi', 'celio', 'jules', 'uniqlo', 'primark', 'gemo', 'la halle', 'c a', 'pimkie',
    'promod', 'bershka', 'mango', 'devred', 'bonobo', 'cache cache', 'okaidi', 'jennyfer'] },
  { id: 'sneaker', label: 'Chaussures', keywords: [
    'chaussure', 'chaussures', 'foot locker', 'courir', 'eram', 'besson', 'chausport', 'san marina', 'andre', 'minelli'] },
  { id: 'shopping-bag', label: 'Grand magasin', keywords: [
    'galeries lafayette', 'printemps', 'bon marche', 'bhv', 'centre commercial', 'outlet'] },
  { id: 'barbell', label: 'Sport', keywords: [
    'sport', 'decathlon', 'intersport', 'go sport', 'sport 2000', 'fitness', 'basic fit', 'oxxa', 'keep cool', 'orange bleue',
    'fitness park', 'neoness', 'salle de sport', 'gym', 'crossfit'] },
  { id: 'bicycle', label: 'Vélo', keywords: ['velo', 'cycle', 'cycles', 'bike', 'alltricks', 'velib', 'velhop'] },
  { id: 'swimming-pool', label: 'Piscine', keywords: ['piscine', 'aquatique', 'natation', 'centre nautique'] },
  { id: 'hammer', label: 'Bricolage', keywords: [
    'bricolage', 'brico', 'leroy merlin', 'castorama', 'brico depot', 'bricomarche', 'mr bricolage', 'weldom', 'point p',
    'bricorama', 'brico leclerc'] },
  { id: 'plant', label: 'Jardin', keywords: [
    'jardin', 'jardinerie', 'truffaut', 'jardiland', 'botanic', 'gamm vert', 'villaverde', 'point vert'] },
  { id: 'flower-tulip', label: 'Fleuriste', keywords: ['fleur', 'fleurs', 'fleuriste', 'interflora', 'monceau fleurs', 'au nom de la rose'] },
  { id: 'couch', label: 'Maison & déco', keywords: [
    'ikea', 'but', 'conforama', 'maisons du monde', 'alinea', 'gifi', 'foir fouille', 'hema', 'action', 'casa', 'zodio',
    'maison', 'deco', 'meuble', 'meubles'] },
  { id: 'books', label: 'Livres & culture', keywords: [
    'librairie', 'livre', 'livres', 'cultura', 'furet', 'gibert', 'decitre', 'mediatheque', 'bibliotheque', 'fnac', 'relay'] },
  { id: 'film-strip', label: 'Cinéma', keywords: ['cinema', 'cine', 'pathe', 'gaumont', 'ugc', 'cgr', 'mk2', 'kinepolis', 'megarama'] },
  { id: 'ticket', label: 'Spectacles', keywords: ['spectacle', 'spectacles', 'theatre', 'concert', 'opera', 'musee', 'parc', 'zoo'] },
  { id: 'music-notes', label: 'Musique', keywords: ['musique', 'music', 'conservatoire', 'disques', 'woodbrass', 'thomann'] },
  { id: 'device-mobile', label: 'High-tech', keywords: [
    'darty', 'boulanger', 'apple', 'samsung', 'orange', 'sfr', 'bouygues', 'free', 'ldlc', 'materiel net', 'electro depot'] },
  { id: 'game-controller', label: 'Jeux vidéo', keywords: ['micromania', 'jeux video', 'game', 'games', 'gamecash'] },
  { id: 'puzzle-piece', label: 'Jouets', keywords: ['jouet', 'jouets', 'toys', 'king jouet', 'grande recre', 'joueclub', 'lego', 'oxybul'] },
  { id: 'baby', label: 'Bébé', keywords: ['bebe', 'aubert', 'orchestra', 'vertbaudet', 'natalys', 'bebe 9', 'autour de bebe'] },
  { id: 'paw-print', label: 'Animalerie', keywords: ['animalerie', 'animaux', 'maxi zoo', 'tom co', 'animalis', 'jardiland animaux', 'veterinaire'] },
  { id: 'gas-pump', label: 'Carburant', keywords: ['total', 'totalenergies', 'esso', 'shell', 'bp', 'avia', 'station', 'carburant'] },
  { id: 'car', label: 'Auto', keywords: ['auto', 'automobile', 'garage', 'norauto', 'feu vert', 'midas', 'speedy', 'point s', 'lavage'] },
  { id: 'train', label: 'Train', keywords: ['sncf', 'ouigo', 'tgv', 'ter', 'train', 'eurostar', 'trenitalia'] },
  { id: 'bus', label: 'Transports', keywords: ['bus', 'tram', 'metro ratp', 'ratp', 'navigo', 'cts', 'tcl', 'transports'] },
  { id: 'airplane-tilt', label: 'Voyage', keywords: [
    'air france', 'flying blue', 'easyjet', 'transavia', 'ryanair', 'voyage', 'voyages', 'aeroport', 'hotel', 'accor'] },
  { id: 'washing-machine', label: 'Pressing', keywords: ['pressing', 'laverie', 'blanchisserie', 'cordonnerie'] },
  { id: 'gift', label: 'Cadeaux', keywords: ['cadeau', 'cadeaux', 'carte cadeau', 'gift', 'nature et decouvertes'] },
  { id: 'tote', label: 'Autre boutique', keywords: [] },
];

const KNOWN = new Set(CARD_ICONS.map((icon) => icon.id));

/** Minuscules, sans accents, ponctuation → espaces, bordé d'espaces pour comparer des mots entiers. */
export function words(text: string): string {
  const plain = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return ` ${plain} `;
}

const INDEX = CARD_ICONS.flatMap((icon) => icon.keywords.map((keyword) => ({ id: icon.id, keyword: words(keyword) })));

/** Icône devinée d'après le nom : le mot-clé le plus long qui apparaît en mot entier gagne (« carrefour city » > « carrefour »). */
export function guessIcon(name: string): string {
  const haystack = words(name);
  let best = { id: DEFAULT_ICON, length: 0 };
  for (const { id, keyword } of INDEX) {
    if (keyword.length > best.length && haystack.includes(keyword)) best = { id, length: keyword.length };
  }
  return best.id;
}

/** Icône affichée : celle choisie si elle existe dans le catalogue, sinon celle devinée. */
export function iconOf(card: { name: string; icon?: string }): string {
  return card.icon && KNOWN.has(card.icon) ? card.icon : guessIcon(card.name);
}
