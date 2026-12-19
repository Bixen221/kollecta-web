// Interrupteur de la partie ventes (Vider). Éteint par défaut : le site ne montre que les dons.
// Pour l'allumer : variable NEXT_PUBLIC_VENTES_ACTIVES=true sur Vercel, puis redéployer.
export const VENTES_ACTIVES = process.env.NEXT_PUBLIC_VENTES_ACTIVES === 'true';
