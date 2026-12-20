'use client';

import { useState } from 'react';
import { Tag } from 'lucide-react';
import api from '@/services/api';
import { useParametres } from '@/context/ParametresContext';

// Interrupteur admin : afficher ou masquer la partie ventes (Vider) sur le site
export default function ReglageVentes() {
  const { ventesActives, pret, setParametres } = useParametres();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const basculer = async () => {
    const valeur = !ventesActives;
    const message = valeur
      ? 'Afficher les ventes sur le site ? Le menu Vider, les ventes et la publication de ventes deviennent visibles pour tous.'
      : 'Masquer les ventes ? Le site ne montrera plus que les dons. Les ventes en cours restent en base.';
    if (!window.confirm(message)) return;
    setEnvoi(true); setErreur('');
    try { setParametres((await api.put('/parametres/ventes_actives', { valeur })).parametres); }
    catch (e) { setErreur(e.message); }
    finally { setEnvoi(false); }
  };

  return (
    <div className="mb-8 rounded-2xl border p-5 flex items-center gap-4" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--card2)' }}>
        <Tag size={18} style={{ color: 'var(--txt)' }} aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p id="libelle-ventes" className="font-bold" style={{ color: 'var(--txt)' }}>Ventes (Vider)</p>
        <p className="text-sm" style={{ color: 'var(--txt2)' }}>
          {ventesActives ? 'Visibles sur le site : menu, accueil, publication et paiement.' : 'Masquées : le site ne montre que les dons.'}
        </p>
        {erreur && <p className="text-sm mt-1" role="alert" style={{ color: 'var(--bord)' }}>{erreur}</p>}
      </div>
      <button type="button" role="switch" aria-checked={ventesActives} aria-labelledby="libelle-ventes"
        onClick={basculer} disabled={!pret || envoi}
        className="relative w-14 h-8 rounded-full transition-colors shrink-0 disabled:opacity-50"
        style={{ backgroundColor: ventesActives ? 'var(--bleu)' : 'var(--bd)' }}>
        <span className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform"
          style={{ transform: ventesActives ? 'translateX(24px)' : 'translateX(0)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
      </button>
    </div>
  );
}
