'use client';

import { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, PackageCheck, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import api from '@/services/api';

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const date = (d) => d ? new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';

// Bloc de paiement d'une vente terminée : pour le gagnant (payer, confirmer, signaler) et pour le vendeur (suivi)
export default function PaiementVente({ enchereId, role, montant }) {
  const [etat, setEtat] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [action, setAction] = useState('');
  const [erreur, setErreur] = useState('');
  const [litigeOuvert, setLitigeOuvert] = useState(false);
  const [motif, setMotif] = useState('');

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
    if (!window.confirm('Confirmer que tu as bien reçu l’objet ? Le vendeur sera payé.')) return;
    lancer('confirmer', () => api.post(`/paiements/${etat.paiement.id}/confirmer`));
  };
  const signaler = (e) => {
    e.preventDefault();
    lancer('litige', async () => { await api.post(`/paiements/${etat.paiement.id}/litige`, { motif }); setLitigeOuvert(false); });
  };

  if (chargement) return <div className="mt-5 h-20 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--card2)' }} />;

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
  const msgErreur = erreur && (
    <p className="mt-3 px-4 py-3 rounded-lg text-sm font-medium" role="alert" style={{ backgroundColor: 'var(--bordl)', color: 'var(--bord)' }}>{erreur}</p>
  );

  // ── VENDEUR ─────────────────────────────────────────────
  if (role === 'vendeur') {
    let contenu;
    if (!p || ['expire', 'echoue', 'annule'].includes(statut)) {
      contenu = delaiDepasse
        ? bloc('var(--card2)', 'var(--txt2)', Clock, 'Pas de paiement', 'L’acheteur n’a pas payé dans les délais.')
        : bloc('var(--card2)', 'var(--txt2)', Clock, 'En attente du paiement', `L’acheteur a jusqu’au ${date(limite)} pour payer.`);
    } else if (statut === 'en_attente') {
      contenu = bloc('var(--card2)', 'var(--txt2)', Clock, 'Paiement en cours', 'L’acheteur est en train de payer.');
    } else if (statut === 'bloque') {
      contenu = bloc('var(--grl)', 'var(--gr)', ShieldCheck, 'Paiement reçu, remets l’objet',
        `${fcfa(p.montant)} sont bloqués par Dieulo. Tu recevras ${fcfa(p.montant_vendeur)} sur ${p.telephone_versement || 'ton numéro'} dès que l’acheteur confirme la réception (au plus tard le ${date(p.liberation_auto_le)}).`);
    } else if (statut === 'confirme') {
      contenu = bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Réception confirmée', `Le versement de ${fcfa(p.montant_vendeur)} est en cours.`);
    } else if (statut === 'reverse') {
      contenu = bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Argent versé', `${fcfa(p.montant_vendeur)} versés le ${date(p.reverse_le)} (commission Dieulo : ${fcfa(p.commission)}).`);
    } else if (statut === 'litige') {
      contenu = bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Problème signalé par l’acheteur', 'L’argent reste bloqué pendant que l’équipe Dieulo vérifie. Elle va te contacter.');
    } else if (statut === 'rembourse') {
      contenu = bloc('var(--card2)', 'var(--txt2)', AlertTriangle, 'Acheteur remboursé', 'Après vérification, l’acheteur a été remboursé.');
    }
    return <>{contenu}{msgErreur}</>;
  }

  // ── ACHETEUR (gagnant) ──────────────────────────────────
  if (!p || ['expire', 'echoue', 'annule', 'en_attente'].includes(statut)) {
    if (delaiDepasse && statut !== 'en_attente') {
      return bloc('var(--card2)', 'var(--txt2)', Clock, 'Délai de paiement dépassé', 'Le délai de 48 h pour payer cette vente est passé.');
    }
    return (
      <div className="mt-5">
        {statut === 'echoue' && bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Le paiement n’a pas abouti', 'Tu peux réessayer.')}
        <button onClick={payer} disabled={!!action} className="mt-3 w-full py-3.5 rounded-xl font-bold text-white disabled:opacity-60" style={{ backgroundColor: 'var(--bord)' }}>
          {action === 'payer' ? 'Ouverture du paiement…' : statut === 'en_attente' ? 'Reprendre le paiement' : `Payer ${fcfa(p?.montant || montant)}`}
        </button>
        <p className="mt-2.5 flex gap-2 text-xs leading-relaxed" style={{ color: 'var(--txt2)' }}>
          <ShieldCheck size={16} className="shrink-0" style={{ color: 'var(--gr)' }} aria-hidden="true" />
          <span>Wave, Orange Money, Free Money ou carte. Ton argent reste bloqué par Dieulo jusqu&apos;à ce que tu confirmes avoir reçu l&apos;objet. À payer avant le {date(limite)}.</span>
        </p>
        {msgErreur}
      </div>
    );
  }

  if (statut === 'bloque') {
    return (
      <div>
        {bloc('var(--grl)', 'var(--gr)', ShieldCheck, 'Paiement bloqué en sécurité',
          `Récupère l’objet auprès du vendeur, vérifie-le, puis confirme. Sans réponse de ta part, le vendeur sera payé le ${date(p.liberation_auto_le)}.`)}
        <button onClick={confirmer} disabled={!!action} className="mt-3 w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60" style={{ backgroundColor: 'var(--gr)' }}>
          <PackageCheck size={18} aria-hidden="true" /> {action === 'confirmer' ? 'Confirmation…' : 'J’ai reçu l’objet'}
        </button>
        {!litigeOuvert ? (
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
        )}
        {msgErreur}
      </div>
    );
  }
  if (statut === 'litige') return bloc('var(--bordl)', 'var(--bord)', AlertTriangle, 'Problème signalé', 'L’argent reste bloqué. L’équipe Dieulo examine la situation et va te contacter.');
  if (statut === 'rembourse') return bloc('var(--card2)', 'var(--txt2)', CheckCircle2, 'Remboursé', `Tu as été remboursé de ${fcfa(p.montant)}.`);
  return bloc('var(--grl)', 'var(--gr)', CheckCircle2, 'Achat terminé', 'Tu as confirmé la réception. Merci !');
}
