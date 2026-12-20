// Les ventes n'apparaissent dans le plan du site que si un admin les a affichées
const ventesActives = async () => {
  try {
    const r = await fetch('https://kollecta-backend.onrender.com/api/parametres', { next: { revalidate: 3600 } });
    return (await r.json()).parametres?.ventes_actives === true;
  } catch { return false; }
};

export default async function sitemap() {
  const VENTES_ACTIVES = await ventesActives();
  const baseUrl = 'https://kollecta-web-teal.vercel.app';

  return [
    { url: baseUrl,                     lastModified: new Date(), changeFrequency: 'daily',  priority: 1 },
    { url: `${baseUrl}/dons`,           lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    ...(VENTES_ACTIVES ? [{ url: `${baseUrl}/encheres`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 }] : []),
    { url: `${baseUrl}/connexion`,      lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/inscription`,    lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ];
}
