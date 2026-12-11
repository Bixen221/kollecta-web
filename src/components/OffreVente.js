'use client';

import { useState } from 'react';
import { Minus, Plus, Trophy, Info } from 'lucide-react';

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const chiffres = (v) => Number(String(v).replace(/\D/g, '')) || 0;

// Pas d'enchère adapté au prix : 1 000 FCFA pour un petit objet, 50 000 pour une voiture
export const pasPour = (prix) => {
  if (prix < 50000) return 1000;
  if (prix < 250000) return 5000;
  if (prix < 1000000) return 10000;
  if (prix < 5000000) return 25000;
  return 50000;
};

// Formulaire d'offre d'une vente en cours
export default function OffreVente({ prix, connecte, enTete, envoi, erreurServeur, onOffrir }) {
  const pas = pasPour(prix);
  const minimum = prix + 1;
  const [base, setBase] = useState(prix);
  const [saisie, setSaisie] = useState(prix + pas);
  const [aConfirmer, setAConfirmer] = useState(false);
  const [erreur, setErreur] = useState('');

  // Une nouvelle offre est arrivée : on repart de la nouvelle offre actuelle
  if (base !== prix) {
    setBase(prix);
    setSaisie(prix + pas);
    setAConfirmer(false);
    setErreur('');
  }

  const montant = chiffres(saisie);
  const changer = (valeur) => { setSaisie(valeur); setAConfirmer(false); setErreur(''); };
  const suggestions = [prix + pas, prix + 2 * pas, prix + 5 * pas];
  const tresHaut = montant > prix * 2 && montant - prix > 10 * pas;

  const envoyer = () => {
    if (!connecte) return onOffrir(null);
    if (montant < minimum) return setErreur(`Ton offre doit dépasser ${fcfa(prix)}.`);
    if (tresHaut && !aConfirmer) return setAConfirmer(true);
    setAConfirmer(false);
    onOffrir(montant);
  };

  return (
    <div className="mt-5" id="faire-offre">
      {enTete && (
        <p className="mb-3 flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold" style={{ backgroundColor: 'var(--orl)', color: 'var(--or)' }}>
          <Trophy size={16} aria-hidden="true" /> Tu as la meilleure offre
        </p>
      )}
      <label htmlFor="montant" className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--txt)' }}>
        {enTete ? 'Augmenter mon offre' : 'Ton offre'}
      </label>
      <div className="flex items-stretch rounded-xl overflow-hidden" style={{ border: `1px solid ${erreur ? 'var(--bord)' : 'var(--bd)'}`, backgroundColor: 'var(--bg)' }}>
        <button type="button" onClick={() => changer(Math.max(minimum, montant - pas))} disabled={montant - pas < minimum}
          aria-label={`Baisser de ${pas.toLocaleString('fr-FR')} FCFA`}
          className="w-12 flex items-center justify-center disabled:opacity-30" style={{ color: 'var(--txt)' }}>
          <Minus size={18} />
        </button>
        <div className="flex-1 flex items-baseline justify-center gap-1.5 py-2.5">
          <input id="montant" inputMode="numeric" autoComplete="off"
            value={montant ? montant.toLocaleString('fr-FR') : ''}
            onChange={(e) => changer(chiffres(e.target.value))}
            aria-describedby="aide-offre"
            className="w-full min-w-0 text-center bg-transparent outline-none font-extrabold text-2xl tabular-nums"
            style={{ color: 'var(--txt)' }} />
          <span className="text-sm font-semibold shrink-0" style={{ color: 'var(--txt2)' }}>FCFA</span>
        </div>
        <button type="button" onClick={() => changer(montant + pas)}
          aria-label={`Augmenter de ${pas.toLocaleString('fr-FR')} FCFA`}
          className="w-12 flex items-center justify-center" style={{ color: 'var(--txt)' }}>
          <Plus size={18} />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => changer(s)}
            className="py-2 rounded-lg text-sm font-semibold tabular-nums border"
            style={montant === s
              ? { backgroundColor: 'var(--bordl)', color: 'var(--bord)', borderColor: 'var(--bord)' }
              : { backgroundColor: 'var(--card2)', color: 'var(--txt)', borderColor: 'transparent' }}>
            {s.toLocaleString('fr-FR')}
          </button>
        ))}
      </div>

      {(erreur || erreurServeur) && (
        <p className="mt-2 text-sm font-medium" role="alert" style={{ color: 'var(--bord)' }}>{erreur || erreurServeur}</p>
      )}
      {aConfirmer && (
        <p className="mt-2 text-sm font-medium" role="alert" style={{ color: 'var(--bord)' }}>
          {fcfa(montant)}, c&apos;est {Math.round(montant / prix)} fois l&apos;offre actuelle. Vérifie le nombre de zéros, puis confirme.
        </p>
      )}

      <button onClick={envoyer} disabled={envoi}
        className="mt-4 w-full py-3.5 rounded-xl font-bold text-white transition disabled:opacity-60"
        style={{ backgroundColor: 'var(--bord)' }}>
        {envoi ? 'Envoi…' : !connecte ? 'Se connecter pour faire une offre' : aConfirmer ? `Oui, offrir ${fcfa(montant)}` : `Offrir ${fcfa(montant)}`}
      </button>
      <p id="aide-offre" className="mt-2.5 flex gap-1.5 text-xs leading-relaxed" style={{ color: 'var(--txt2)' }}>
        <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
        <span>Ton offre t&apos;engage à acheter si tu gagnes. Tu ne paies qu&apos;à la fin de la vente, et ton argent reste bloqué jusqu&apos;à la remise de l&apos;objet.</span>
      </p>
    </div>
  );
}
