'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Wallet, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import api from '@/services/api';

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
const jour = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';

// Paiements à traiter par un admin : versements non confirmés à J+7 et litiges
export default function AdminPaiements() {
  const [liste, setListe] = useState([]);
  const [action, setAction] = useState('');
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try { setListe((await api.get('/paiements/admin/liste?filtre=a_traiter')).paiements || []); }
    catch (e) { setErreur(e.message); }
  }, []);
  useEffect(() => { charger(); }, [charger]);

  const agir = async (p, type) => {
    const question = type === 'liberer'
      ? `Verser ${fcfa(p.montant_vendeur)} à ${p.vendeur_prenom} ${p.vendeur_nom} pour « ${p.titre} » ?`
      : `Rembourser ${fcfa(p.montant)} à ${p.acheteur_prenom} ${p.acheteur_nom} pour « ${p.titre} » ?`;
    if (!window.confirm(question)) return;
    setErreur(''); setAction(p.id + type);
    try { await api.post(`/paiements/admin/${p.id}/${type}`); await charger(); }
    catch (e) { setErreur(e.message); }
    finally { setAction(''); }
  };

  if (!liste.length && !erreur) return null;

  return (
    <div className="mb-8">
      <p className="text-xs font-bold uppercase tracking-wide mb-3 flex items-center gap-2" style={{ color: 'var(--txt3)' }}>
        <Wallet size={13} /> Paiements à traiter ({liste.length})
      </p>
      {erreur && <p className="mb-3 px-4 py-3 rounded-lg text-sm font-medium" role="alert" style={{ backgroundColor: 'var(--bordl)', color: 'var(--bord)' }}>{erreur}</p>}
      <div className="flex flex-col gap-2">
        {liste.map((p) => {
          const litige = p.statut === 'litige';
          return (
            <div key={p.id} className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3" style={{ backgroundColor: 'var(--card)', borderColor: litige ? 'var(--bord)' : 'var(--bd)' }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: litige ? 'var(--bordl)' : 'var(--orl)' }}>
                {litige ? <AlertTriangle size={16} style={{ color: 'var(--bord)' }} /> : <Wallet size={16} style={{ color: 'var(--or)' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/encheres/${p.enchere_id}`} className="text-sm font-bold hover:underline" style={{ color: 'var(--txt)' }}>{p.titre}</Link>
                <p className="text-xs" style={{ color: 'var(--txt2)' }}>
                  {litige ? 'Litige' : 'Réception non confirmée'} · payé {fcfa(p.montant)} le {jour(p.paye_le)} · vendeur : {fcfa(p.montant_vendeur)}
                </p>
                <p className="text-xs" style={{ color: 'var(--txt3)' }}>
                  Acheteur : {p.acheteur_prenom} {p.acheteur_nom} ({p.acheteur_whatsapp}) · Vendeur : {p.vendeur_prenom} {p.vendeur_nom}
                </p>
                {litige && p.motif_litige && <p className="text-xs mt-1" style={{ color: 'var(--bord)' }}>Motif : {p.motif_litige}</p>}
                {p.derniere_erreur && <p className="text-xs mt-1" style={{ color: 'var(--bord)' }}>Dernier versement en échec : {p.derniere_erreur}</p>}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => agir(p, 'liberer')} disabled={!!action}
                  className="hover-surface flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border disabled:opacity-50"
                  style={{ borderColor: 'var(--gr)', color: 'var(--gr)' }}>
                  <CheckCircle2 size={14} /> {action === p.id + 'liberer' ? 'Versement…' : 'Valider le versement'}
                </button>
                <button onClick={() => agir(p, 'rembourser')} disabled={!!action}
                  className="hover-surface flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border disabled:opacity-50"
                  style={{ borderColor: 'var(--bd)', color: 'var(--txt2)' }}>
                  <RotateCcw size={14} /> {action === p.id + 'rembourser' ? 'Remboursement…' : 'Rembourser'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
