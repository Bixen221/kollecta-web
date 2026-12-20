// Page à rouvrir après connexion ou inscription (ex. un visiteur qui clique sur « Faire un don »)
const CLE = 'dieulo_suite';

export const retenirSuite = (chemin) => {
  try { if (chemin?.startsWith('/') && !chemin.startsWith('//')) sessionStorage.setItem(CLE, chemin); } catch {}
};

export const pageApresConnexion = () => {
  try {
    const chemin = sessionStorage.getItem(CLE);
    sessionStorage.removeItem(CLE);
    if (chemin?.startsWith('/') && !chemin.startsWith('//')) return chemin;
  } catch {}
  return '/';
};
