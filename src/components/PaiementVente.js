'use client';

import { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, PackageCheck, AlertTriangle, CheckCircle2, Clock, KeyRound } from 'lucide-react';
import api from '@/services/api';

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const jour = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';

// Bloc de paiement d'une vente terminée : pour le gagnant (payer, confirmer, signaler) et pour le vendeur (suivi)
export default function PaiementVente({ enchereId, role, montant, gagnant }) {
  const [etat, setEtat] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [action, setAction] = useState('');
  const [erreur, setErreur] = useState('');
  const [litigeOuvert, setLitigeOuvert] = useState(false);
  const [motif, setMotif] = useState('');
  const [code, setCode] = useState('');

  const charger = useCallback(async () => {
    try { setEtat(await api.get(`/paiements/ventes/${enchereId}`)); }
    catch (e) { setErreur(e.message); }
    finally { setChargement(false); }
  }, [enchereId]);

  useEffect(() => { charger(); }, [charger]);

  const lancer = async (nom, fn) => {
    setErreur(''); setAction(nom);
    try { await fn(); await charger(); }
    catch (e) { setErreur(e.message); }
    finally { setAction(''); }
  };

  const payer = () => lancer('payer', async () => {
    const res = await api.post(`/paiements/ventes/${enchereId}`);
    if (res.url_paiement) window.location.href = res.url_paiement;
  });
  const confirmer = () => {
    if (!window.confirm('Confirmer que tu as bien reçu l’objet et qu’il correspond à l’annonce ?')) return;
    lancer('confirmer', () => api.post(`/paiements/${etat.paiement.id}/confirmer`));
  };
  const saisirCode = (e) => {
    e.preventDefault();
    lancer('code', async () => { await api.post(`/paiements/${etat.paiement.id}/remise`, { code }); setCode(''); });
  };
  const signaler = (e) => {
    e.preventDefault();
    lancer('litige', async () => { await api.post(`/paiements/${etat.paiement.id}/litige`, { motif }); setLitigeOuvert(false); });
  };

  if (chargement) return (role === 'vendeur' || gagnant) && <div className="mt-5 h-20 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--card2)' }} />;

  const p = etat?.paiement;
  const statut = p?.statut;
  const limite = etat?.limite_paiement;
  const delaiDepasse = limite && new Date(limite) <= new Date();
  const bloc = (fond, couleur, Ic, titre, texte) => (
    <div className="mt-5 rounded-xl px-4 py-3.5 flex gap-3" style={{ backgroundColor: fond }}>
      <Ic size={20} className="shrink-0 mt-0.5" style={{ color: couleur }} aria-hidden="true" />
      <div>
        <p className="font-bold text-sm" style={{ color: 'var(--txt)' }}>{titre}</p>
        {texte && <p className="text-sm mt-0.5 leading-relaxed" style={{ color: 'var(--txt2)' }}>{texte}</p>}
      </div>
    </div>
  );
  const formLitige = () => !litigeOuvert ? (
    <button onClick={() => setLitigeOuvert(true)} className="mt-2 w-full py-2.5 text-sm font-semibold underline" style={{ color: 'var(--txt2)' }}>
      Signaler un problème
    </button>
  ) : (
    <form onSubmit={signaler} className="mt-3">
      <label htmlFor="motif" className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--txt)' }}>Quel est le problème ?</label>
      <textarea id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} rows={3} required minLength={5}
        placeholder="Objet non remis, différent de l'annonce, abîmé…"
        className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--bd)', color: 'var(--txt)' }} />
      <div className="mt-2 flex gap-2">
        <button type="submit" disabled={!!action} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60" style={{ backgroundColor: 'var(--bord)' }}>
          {action === 'litige' ? 'Envoi…' : 'Envoyer à Dieulo'}
        </button>
        <button type="button" onClick={() => setLitigeOuvert(false)} className="px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>Annuler</button>
      </div>
    </form>
  );
  const msgErreur = erreur && (
    <p className="mt-3 px-4 py-3 rounded-lg text-sm font-medium" role="alert" style={{ backgroundColor: 'var(--bordl)', color: 'var(--bord)' }}>{erreur}</p>
  );

  // ── VENDEUR ─────────────────────────────────────────────
  if (role === 'vendeur') {
    const enVerification = statut === 'bloque' && p.versement_prevu_le && new Date(p.versement_prevu_le) <= new Date();
    let contenu;
    if (etat?.sans_acheteur) {
      contenu = bloc('var(--card2)', 'var(--txt2)', Clock, 'Pas d’acheteur', 'Aucun offrant n’a payé. Tu peux remettre l’objet en vente.');
    } else if (!p || ['expire', 'echoue', 'annule', 'en_attente'].includes(statut)) {
      contenu = bloc('var(--card2)', 'var(--txt2)', Clock, 'En attente du paiement', 'L’acheteur doit payer avant que tu lui remettes l’objet.');
    } else if (statut === 'bloque') {
      contenu = (
        <div>
          {enVerification
            ? bloc('var(--orl)', 'var(--or)', Clock, 'Versement en vérification',
              `La remise n’a pas été confirmée. L’équipe Dieulo vérifie avant de te verser ${fcfa(p.montant_vendeur)}. Si tu as remis l’objet, saisis le code de l’acheteur.`)
            : bloc('var(--grl)', 'var(--gr)', ShieldCheck, 'Paiement reçu, remets l’objet',
              `${fcfa(p.montant)} sont bloqués par Dieulo. En remettant l’objet, demande à l’acheteur son code de remise et saisis-le ici. Tu recevras ${fcfa(p.montant_vendeur)} sur ${p.telephone_versement || 'ton numéro'} 3 jours après.`)}
          {p.essais_code_restants > 0 ? (
            <form onSubmit={saisirCode} className="mt-3">
              <label htmlFor="code-remise" className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--txt)' }}>Code de remise de l&apos;acheteur</label>
              <div className="flex gap-2">
                <input id="code-remise" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric" autoComplete="one-time-code" placeholder="6 chiffres" required minLength={6} maxLength={6}
                  className="flex-1 min-w-0 rounded-xl px-3 py-3 text-lg font-bold tracking-[0.3em] outline-none tabular-nums"
                  style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--bd)', color: 'var(--txt)' }} />
                <button type="submit" disabled={!!action || code.length !== 6} className="px-4 rounded-xl text-sm font-bold text-white disabled:opacity-50" style={{ backgroundColor: 'var(--gr)' }}>
                  {action === 'code' ? 'Vérification…' : 'Valider'}
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-3 text-sm" style={{ color: 'var(--txt2)' }}>Trop de codes erronés : l&apos;acheteur doit confirmer la réception lui-même.</p>
          )}
        </div>
      );
    } else if (statut === 'confirme') {
      contenu = bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Remise confirmée', `Tu recevras ${fcfa(p.montant_vendeur)} le ${jour(p.versement_prevu_le)}.`);
    } else if (statut === 'reverse') {
      contenu = bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Argent versé', `${fcfa(p.montant_vendeur)} versés le ${jour(p.reverse_le)} (commission Dieulo : ${fcfa(p.commission)}).`);
    } else if (statut === 'litige') {
      contenu = bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Problème signalé par l’acheteur', 'L’argent reste bloqué pendant que l’équipe Dieulo vérifie. Elle va te contacter.');
    } else if (statut === 'rembourse') {
      contenu = bloc('var(--card2)', 'var(--txt2)', AlertTriangle, 'Acheteur remboursé', 'Après vérification, l’acheteur a été remboursé.');
    }
    return <>{contenu}{msgErreur}</>;
  }

  // ── OFFRANT QUI N'EST PLUS GAGNANT ─────────────────────────
  if (etat && etat.limite_paiement === undefined) {
    return etat.defaillant
      ? bloc('var(--card2)', 'var(--txt2)', Clock, 'Vente proposée à un autre acheteur', 'Tu n’as pas payé à temps.')
      : null;
  }

  // ── GAGNANT ─────────────────────────────────────────────
  if (!p || ['expire', 'echoue', 'annule', 'en_attente'].includes(statut)) {
    if (delaiDepasse && statut !== 'en_attente') {
      return bloc('var(--card2)', 'var(--txt2)', Clock, 'Délai de paiement dépassé', 'La vente va être proposée à un autre acheteur.');
    }
    return (
      <div className="mt-5">
        {statut === 'echoue' && bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Le paiement n’a pas abouti', 'Tu peux réessayer.')}
        <button onClick={payer} disabled={!!action} className="mt-3 w-full py-3.5 rounded-xl font-bold text-white disabled:opacity-60" style={{ backgroundColor: 'var(--bord)' }}>
          {action === 'payer' ? 'Ouverture du paiement…' : statut === 'en_attente' ? 'Reprendre le paiement' : `Payer ${fcfa(p?.montant || montant)}`}
        </button>
        <p className="mt-2.5 flex gap-2 text-xs leading-relaxed" style={{ color: 'var(--txt2)' }}>
          <ShieldCheck size={16} className="shrink-0" style={{ color: 'var(--gr)' }} aria-hidden="true" />
          <span>Wave, Orange Money, Free Money ou carte. Ton argent reste bloqué par Dieulo jusqu&apos;à ce que tu confirmes avoir reçu l&apos;objet.</span>
        </p>
        {msgErreur}
      </div>
    );
  }

  if (statut === 'bloque') {
    return (
      <div>
        <div className="mt-5 rounded-xl px-4 py-4" style={{ backgroundColor: 'var(--grl)' }}>
          <p className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--txt)' }}>
            <KeyRound size={18} style={{ color: 'var(--gr)' }} aria-hidden="true" /> Ton code de remise
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-[0.3em] tabular-nums" style={{ color: 'var(--gr)' }}>{p.code_remise}</p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--txt2)' }}>
            Donne-le au vendeur seulement quand tu as l&apos;objet en main et que tu l&apos;as vérifié. Ton argent reste bloqué jusque-là.
          </p>
        </div>
        <button onClick={confirmer} disabled={!!action} className="mt-3 w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>
          <PackageCheck size={18} aria-hidden="true" /> {action === 'confirmer' ? 'Confirmation…' : 'J’ai reçu l’objet'}
        </button>
        {formLitige()}
        {msgErreur}
      </div>
    );
  }
  if (statut === 'confirme') {
    return (
      <div>
        {bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Objet remis',
          `Le vendeur sera payé le ${jour(p.versement_prevu_le)}. Un problème avec l’objet ? Signale-le avant cette date.`)}
        {formLitige()}
        {msgErreur}
      </div>
    );
  }
  if (statut === 'litige') return bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Problème signalé', 'L’argent reste bloqué. L’équipe Dieulo examine la situation et va te contacter.');
  if (statut === 'rembourse') return bloc('var(--card2)', 'var(--txt2)', CheckCircle2, 'Remboursé', `Tu as été remboursé de ${fcfa(p.montant)}.`);
  return bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Achat terminé', 'Le vendeur a été payé. Merci pour ton achat !');
}
