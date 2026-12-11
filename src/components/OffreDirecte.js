'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { X, Info, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '@/services/api';
import { pasPour } from '@/components/OffreVente';

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const chiffres = (v) => Number(String(v).replace(/\D/g, '')) || 0;
const heure = (d) => new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const arrondir = (n, pas) => Math.round(n / pas) * pas;

// Fenêtre « Faire une offre » inspirée d'eBay : prix immédiat en référence, montant en grand, 3 montants proposés
function FenetreOffre({ prixImmediat, offreActuelle, onFermer, onEnvoyee, enchereId }) {
  const pas = pasPour(prixImmediat);
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const champ = useRef(null);

  useEffect(() => {
    champ.current?.focus();
    const echap = (e) => { if (e.key === 'Escape') onFermer(); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [onFermer]);

  const montant = chiffres(saisie);
  const suggestions = [0.85, 0.9, 0.95]
    .map((r) => arrondir(prixImmediat * r, pas))
    .filter((m, i, t) => m > offreActuelle && m < prixImmediat && t.indexOf(m) === i);
  const valide = montant > offreActuelle && montant < prixImmediat;
  const aide = !montant ? '' : montant <= offreActuelle
    ? `Ton offre doit dépasser l’enchère actuelle de ${fcfa(offreActuelle)}.`
    : montant >= prixImmediat ? `À ce prix, achète directement au prix immédiat.` : '';

  const envoyer = async (e) => {
    e.preventDefault();
    if (!valide) return;
    setEnvoi(true); setErreur('');
    try {
      await api.post(`/offres-directes/ventes/${enchereId}`, { montant, message });
      onEnvoyee();
    } catch (err) { setErreur(err.message); }
    finally { setEnvoi(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onFermer(); }}>
      <form onSubmit={envoyer} role="dialog" aria-modal="true" aria-labelledby="titre-offre"
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 max-h-[92vh] overflow-y-auto" style={{ backgroundColor: 'var(--card)' }}>
        <div className="relative flex items-center justify-center">
          <h2 id="titre-offre" className="text-xl font-extrabold" style={{ color: 'var(--txt)' }}>Faire une offre</h2>
          <button type="button" onClick={onFermer} aria-label="Fermer" className="absolute right-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>
            <X size={20} />
          </button>
        </div>
        <p className="mt-3 text-center text-sm font-bold" style={{ color: 'var(--txt)' }}>Achat immédiat : {fcfa(prixImmediat)}</p>
        <p className="text-center text-xs" style={{ color: 'var(--txt2)' }}>Enchère actuelle : {fcfa(offreActuelle)}</p>

        <label htmlFor="montant-offre" className="mt-6 block text-center text-sm font-semibold" style={{ color: 'var(--txt2)' }}>Ton offre</label>
        <div className="mt-1 flex items-baseline justify-center gap-2 pb-2" style={{ borderBottom: `2px solid ${aide ? 'var(--bord)' : 'var(--bd)'}` }}>
          <input id="montant-offre" ref={champ} inputMode="numeric" autoComplete="off" placeholder="Montant"
            value={montant ? montant.toLocaleString('fr-FR') : ''} onChange={(e) => setSaisie(e.target.value)}
            className="w-full min-w-0 text-center bg-transparent outline-none font-extrabold text-4xl tabular-nums placeholder:font-semibold placeholder:text-2xl"
            style={{ color: 'var(--txt)' }} />
          <span className="text-lg font-bold shrink-0" style={{ color: 'var(--txt2)' }}>FCFA</span>
        </div>
        <p className="mt-2 min-h-5 text-center text-sm" role="alert" style={{ color: 'var(--bord)' }}>{aide}</p>

        {suggestions.length > 0 && (
          <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${suggestions.length}, minmax(0, 1fr))` }}>
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => setSaisie(String(s))}
                className="py-2.5 rounded-full text-sm font-semibold border tabular-nums"
                style={montant === s ? { backgroundColor: 'var(--bleu)', borderColor: 'var(--bleu)', color: '#FFFFFF' } : { borderColor: 'var(--bleu)', color: 'var(--bleu)' }}>
                {s.toLocaleString('fr-FR')}
              </button>
            ))}
          </div>
        )}

        <label htmlFor="message-offre" className="sr-only">Message au vendeur (facultatif)</label>
        <textarea id="message-offre" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 250))} rows={3}
          placeholder="Message au vendeur (facultatif)"
          className="mt-5 w-full rounded-xl px-3 py-2.5 text-sm outline-none resize-y" style={{ backgroundColor: 'var(--card2)', border: '1px solid var(--bd)', color: 'var(--txt)' }} />
        <div className="flex justify-between text-xs" style={{ color: 'var(--txt3)' }}>
          <span>Les chiffres sont masqués pour le vendeur.</span><span>{message.length}/250</span>
        </div>

        {erreur && <p className="mt-3 text-sm font-medium" role="alert" style={{ color: 'var(--bord)' }}>{erreur}</p>}
        <button type="submit" disabled={!valide || envoi} className="btn-action mt-5 w-full py-3.5 rounded-full font-bold disabled:opacity-40">
          {envoi ? 'Envoi…' : valide ? `Envoyer mon offre de ${fcfa(montant)}` : 'Envoyer mon offre'}
        </button>
        <p className="mt-3 flex gap-1.5 text-xs leading-relaxed" style={{ color: 'var(--txt2)' }}>
          <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>Ton offre t&apos;engage à acheter si le vendeur l&apos;accepte. Il a 48 h pour répondre, et la vente s&apos;arrête dès qu&apos;il accepte.</span>
        </p>
      </form>
    </div>
  );
}

// Bloc acheteur : achat immédiat, faire une offre, suivi de son offre
export default function OffreDirecte({ enchereId, prixImmediat, offreActuelle, connecte, onAchat, onConnexion }) {
  const [ouverte, setOuverte] = useState(false);
  const [mesOffres, setMesOffres] = useState([]);
  const [action, setAction] = useState('');
  const [erreur, setErreur] = useState('');
  const [confirmerAchat, setConfirmerAchat] = useState(false);

  const charger = useCallback(async () => {
    if (!connecte) return;
    try { setMesOffres((await api.get(`/offres-directes/ventes/${enchereId}`)).offres || []); } catch { /* rien */ }
  }, [enchereId, connecte]);
  useEffect(() => { charger(); }, [charger]);

  const derniere = mesOffres[0];
  const lancer = async (nom, fn) => {
    setErreur(''); setAction(nom);
    try { await fn(); await charger(); } catch (e) { setErreur(e.message); } finally { setAction(''); }
  };
  const acheter = () => {
    if (!connecte) return onConnexion();
    if (!confirmerAchat) return setConfirmerAchat(true);
    lancer('achat', async () => { await api.post(`/offres-directes/ventes/${enchereId}/achat-immediat`); onAchat(); });
  };
  const fermer = useCallback(() => setOuverte(false), []);

  if (!prixImmediat || offreActuelle >= prixImmediat) return null;

  return (
    <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--bd)' }}>
      <button type="button" onClick={acheter} disabled={!!action} className="btn-action w-full py-3.5 rounded-xl font-bold disabled:opacity-60">
        {action === 'achat' ? 'Achat…' : confirmerAchat ? `Oui, acheter à ${fcfa(prixImmediat)}` : `Acheter maintenant à ${fcfa(prixImmediat)}`}
      </button>
      {confirmerAchat && (
        <p className="mt-2 text-xs" style={{ color: 'var(--txt2)' }}>La vente s&apos;arrête et tu t&apos;engages à payer {fcfa(prixImmediat)}. <button type="button" className="underline" onClick={() => setConfirmerAchat(false)}>Annuler</button></p>
      )}

      {derniere?.statut === 'contre_offre' ? (
        <div className="mt-3 rounded-xl px-4 py-3.5" style={{ backgroundColor: 'var(--orl)' }}>
          <p className="font-bold text-sm" style={{ color: 'var(--txt)' }}>Le vendeur te propose {fcfa(derniere.contre_montant)}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--txt2)' }}>Ton offre : {fcfa(derniere.montant)} · réponds avant le {heure(derniere.expire_le)}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={!!action} onClick={() => lancer('accepter', async () => { await api.post(`/offres-directes/${derniere.id}/accepter-contre-offre`); onAchat(); })}
              className="btn-action flex-1 py-2.5 rounded-xl text-sm font-bold disabled:opacity-60">{action === 'accepter' ? 'Envoi…' : 'Accepter'}</button>
            <button type="button" disabled={!!action} onClick={() => lancer('refuser', () => api.post(`/offres-directes/${derniere.id}/refuser-contre-offre`))}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>Refuser</button>
          </div>
        </div>
      ) : derniere?.statut === 'en_attente' ? (
        <div className="mt-3 rounded-xl px-4 py-3 flex gap-2.5" style={{ backgroundColor: 'var(--card2)' }}>
          <Clock size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--txt2)' }} aria-hidden="true" />
          <div className="text-sm">
            <p className="font-bold" style={{ color: 'var(--txt)' }}>Offre de {fcfa(derniere.montant)} envoyée</p>
            <p style={{ color: 'var(--txt2)' }}>Le vendeur a jusqu&apos;au {heure(derniere.expire_le)} pour répondre.</p>
            <button type="button" onClick={() => setOuverte(true)} className="mt-1 underline font-semibold" style={{ color: 'var(--txt2)' }}>Faire une autre offre</button>
          </div>
        </div>
      ) : (
        <>
          {derniere && ['refusee', 'expiree'].includes(derniere.statut) && (
            <p className="mt-3 flex gap-2 text-sm" style={{ color: 'var(--txt2)' }}>
              <AlertTriangle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              {derniere.statut === 'refusee' ? `Ton offre de ${fcfa(derniere.montant)} a été refusée.` : `Ton offre de ${fcfa(derniere.montant)} a expiré.`}
            </p>
          )}
          <button type="button" onClick={() => (connecte ? setOuverte(true) : onConnexion())}
            className="mt-2 w-full py-3 rounded-xl font-bold border-2" style={{ borderColor: 'var(--bleu)', color: 'var(--bleu)' }}>
            Faire une offre
          </button>
        </>
      )}
      {erreur && <p className="mt-2 text-sm font-medium" role="alert" style={{ color: 'var(--bord)' }}>{erreur}</p>}

      {ouverte && (
        <FenetreOffre enchereId={enchereId} prixImmediat={prixImmediat} offreActuelle={offreActuelle}
          onFermer={fermer} onEnvoyee={() => { setOuverte(false); charger(); }} />
      )}
    </div>
  );
}

// Bloc vendeur : offres reçues, à accepter, refuser ou contrer
export function OffresRecues({ enchereId, prixImmediat, onVendu }) {
  const [offres, setOffres] = useState([]);
  const [action, setAction] = useState('');
  const [contre, setContre] = useState({});
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try { setOffres((await api.get(`/offres-directes/ventes/${enchereId}`)).offres || []); } catch { /* rien */ }
  }, [enchereId]);
  useEffect(() => { charger(); const t = setInterval(charger, 30000); return () => clearInterval(t); }, [charger]);

  const lancer = async (cle, fn) => {
    setErreur(''); setAction(cle);
    try { await fn(); await charger(); } catch (e) { setErreur(e.message); } finally { setAction(''); }
  };

  if (!offres.length) return null;

  return (
    <div className="mt-5">
      <p className="text-sm font-extrabold" style={{ color: 'var(--txt)' }}>Offres reçues ({offres.length})</p>
      <div className="mt-2 flex flex-col gap-2">
        {offres.map((o) => (
          <div key={o.id} className="rounded-xl p-3.5" style={{ backgroundColor: 'var(--card2)' }}>
            <div className="flex justify-between gap-2">
              <p className="font-extrabold tabular-nums" style={{ color: 'var(--txt)' }}>{fcfa(o.montant)}</p>
              <p className="text-xs" style={{ color: 'var(--txt2)' }}>{o.acheteur?.prenom} {o.acheteur?.nom}</p>
            </div>
            {o.message && <p className="mt-1 text-sm italic" style={{ color: 'var(--txt2)' }}>« {o.message} »</p>}
            {o.statut === 'contre_offre' ? (
              <p className="mt-2 text-xs flex gap-1.5" style={{ color: 'var(--txt2)' }}>
                <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" /> Contre-offre de {fcfa(o.contre_montant)} envoyée, réponse avant le {heure(o.expire_le)}
              </p>
            ) : (
              <>
                <p className="mt-1 text-xs" style={{ color: 'var(--txt3)' }}>À traiter avant le {heure(o.expire_le)}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button type="button" disabled={!!action}
                    onClick={() => { if (window.confirm(`Vendre à ${fcfa(o.montant)} ? La vente s’arrête pour tout le monde.`)) lancer(o.id + 'a', async () => { await api.post(`/offres-directes/${o.id}/accepter`); onVendu(); }); }}
                    className="btn-action px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-60">Accepter</button>
                  <button type="button" disabled={!!action} onClick={() => lancer(o.id + 'r', () => api.post(`/offres-directes/${o.id}/refuser`))}
                    className="px-4 py-2 rounded-lg text-sm font-bold" style={{ backgroundColor: 'var(--card)', color: 'var(--txt)', border: '1px solid var(--bd)' }}>Refuser</button>
                  <div className="flex gap-1.5">
                    <input inputMode="numeric" placeholder="Contre-offre" aria-label="Montant de la contre-offre"
                      value={contre[o.id] ? Number(contre[o.id]).toLocaleString('fr-FR') : ''}
                      onChange={(e) => setContre((c) => ({ ...c, [o.id]: chiffres(e.target.value) }))}
                      className="w-32 rounded-lg px-2.5 py-2 text-sm outline-none tabular-nums" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--bd)', color: 'var(--txt)' }} />
                    <button type="button" disabled={!!action || !contre[o.id]}
                      onClick={() => lancer(o.id + 'c', () => api.post(`/offres-directes/${o.id}/contre-offre`, { montant: contre[o.id] }))}
                      className="btn-action px-3 py-2 rounded-lg text-sm font-bold disabled:opacity-40">Proposer</button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs" style={{ color: 'var(--txt3)' }}>Ton prix d&apos;achat immédiat : {fcfa(prixImmediat)}.</p>
      {erreur && <p className="mt-2 text-sm font-medium" role="alert" style={{ color: 'var(--bord)' }}>{erreur}</p>}
    </div>
  );
}
