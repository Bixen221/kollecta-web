// Images d'illustration du site (générées pour Dieulo, scènes du quotidien sénégalais)
export const ILLUSTRATIONS_ACCUEIL = [
  { src: '/illustrations/repas.webp', alt: 'Thiéboudienne en assiette et en barquettes' },
  { src: '/illustrations/bebe.webp', alt: 'Robes en wax et chaussures de bébé' },
  { src: '/illustrations/denrees.webp', alt: 'Riz, huile, sucre, oignons et lait en poudre' },
];

// Image affichée quand un don n'a pas de photo
export const imageParDefaut = (type) =>
  type === 'nourriture' ? '/illustrations/repas.webp' : '/illustrations/objets.webp';
