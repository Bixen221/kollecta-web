'use client';

import { useState, useEffect } from 'react';
import { LocateFixed, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { VILLES } from '@/lib/localites';

// Demande la localité : position du téléphone, ou choix de la ville et du quartier.
export default function ChoixLocalite({ localite, onChoisir, onPosition, onPlusTard, onFermer }) {
  const [ville, setVille] = useState(localite?.ville || 'Dakar');
  const [quartier, setQuartier] = useState(localite?.quartier || '');
  const [connues, setConnues] = useState([]);
  const [recherche, setRecherche] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    api.get('/dons/localites').then((r) => setConnues(r.localites || [])).catch(() => {});
  }, []);

  const villes = [...new Set([...connues.map((l) => l.ville), ...VILLES.map(([n]) => n)])];
  const quartiers = [...new Set(connues.filter((l) => l.ville?.toLowerCase() === ville.toLowerCase() && l.quartier).map((l) => l.quartier))];

  const parPosition = async () => {
    setErreur(''); setRecherche(true);
    try { await onPosition(); }
    catch { setErreur('Ta position n’est pas disponible. Choisis ta ville dans la liste.'); }
    finally { setRecherche(false); }
  };

  return (
    <div className="rounded-2xl p-6 sm:p-8 mb-6" style={{ backgroundColor: 'var(--card)', border: '2px solid var(--or)' }}>
      <h3 className="text-xl font-extrabold" style={{ color: 'var(--txt)' }}>Où es-tu ?</h3>
      <p className="mt-1" style={{ color: 'var(--txt2)' }}>Pour te montrer d&apos;abord les dons et les enchères de ton quartier.</p>

      <button type="button" onClick={parPosition} disabled={recherche} className="dl-btn mt-5 w-full sm:w-auto" style={{ backgroundColor: 'var(--gr)', color: '#FFFFFF' }}>
        {recherche ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={20} aria-hidden="true" />}
        Utiliser ma position
      </button>
      {erreur && <p className="mt-3 text-sm font-semibold" role="alert" style={{ color: 'var(--bord)' }}>{erreur}</p>}

      <form
        className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] items-end"
        onSubmit={(e) => { e.preventDefault(); onChoisir({ ville, quartier: quartier.trim(), source: 'choix' }); }}
      >
        <label className="block">
          <span className="block text-sm font-semibold mb-1" style={{ color: 'var(--txt2)' }}>Ville</span>
          <select value={ville} onChange={(e) => { setVille(e.target.value); setQuartier(''); }} className="w-full h-12 rounded-xl px-3" style={{ backgroundColor: 'var(--inp, var(--card2))', color: 'var(--txt)', border: '1px solid var(--bd)' }}>
            {villes.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-semibold mb-1" style={{ color: 'var(--txt2)' }}>Quartier (facultatif)</span>
          <input list="dl-quartiers" value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex. Mermoz" className="w-full h-12 rounded-xl px-3" style={{ backgroundColor: 'var(--inp, var(--card2))', color: 'var(--txt)', border: '1px solid var(--bd)' }} />
          <datalist id="dl-quartiers">{quartiers.map((q) => <option key={q} value={q} />)}</datalist>
        </label>
        <button type="submit" className="dl-btn" style={{ backgroundColor: 'var(--txt)', color: 'var(--bg)' }}>Valider</button>
      </form>

      <div className="mt-4">
        {onFermer ? (
          <button type="button" onClick={onFermer} className="text-sm underline underline-offset-4" style={{ color: 'var(--txt2)' }}>Annuler</button>
        ) : (
          <button type="button" onClick={onPlusTard} className="text-sm underline underline-offset-4" style={{ color: 'var(--txt2)' }}>Plus tard, montre-moi tout le Sénégal</button>
        )}
      </div>
    </div>
  );
}
