'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

const MOYENS = [
  { id: 'wave', nom: 'Wave' },
  { id: 'orange_money', nom: 'Orange Money' },
  { id: 'free_money', nom: 'Free Money' },
  { id: 'carte', nom: 'Carte bancaire' },
];
const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';

// Page de paiement en mode test : remplace la page du prestataire tant que le contrat n'est pas signé
export default function PaiementSimulation() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [paiement, setPaiement] = useState(null);
  const [moyen, setMoyen] = useState('wave');
  const [envoi, setEnvoi] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/connexion'); return; }
    api.get(`/paiements/${id}`).then((r) => setPaiement(r.paiement)).catch((e) => setErreur(e.message));
  }, [id, user, authLoading, router]);

  const simuler = async (resultat) => {
    setErreur(''); setEnvoi(resultat);
    try {
      await api.post(`/paiements/${id}/simulation`, { resultat, moyen });
      router.push(`/encheres/${paiement.enchere_id}`);
    } catch (e) { setErreur(e.message); setEnvoi(''); }
  };

  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: 'calc(100vh - 73px)' }}>
      <div className="max-w-md mx-auto px-4 py-8">
        {paiement && (
          <Link href={`/encheres/${paiement.enchere_id}`} className="inline-flex items-center gap-2 text-sm font-semibold mb-5 hover:opacity-70" style={{ color: 'var(--txt2)' }}>
            <ArrowLeft size={16} /> Retour à la vente
          </Link>
        )}
        <p className="mb-4 px-4 py-3 rounded-xl text-sm font-semibold" style={{ backgroundColor: 'var(--orl)', color: 'var(--or)' }}>
          Mode test : aucun argent réel n&apos;est débité.
        </p>

        <section className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--bd)' }}>
          {!paiement && !erreur && <div className="h-40 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--card2)' }} />}

          {paiement && (
            <>
              <p className="text-sm font-semibold" style={{ color: 'var(--txt2)' }}>{paiement.titre}</p>
              <p className="text-3xl font-extrabold mt-1" style={{ color: 'var(--bord)' }}>{fcfa(paiement.montant)}</p>

              {paiement.statut !== 'en_attente' ? (
                <p className="mt-5 text-sm" style={{ color: 'var(--txt2)' }}>Ce paiement a déjà été traité.</p>
              ) : (
                <>
                  <fieldset className="mt-6">
                    <legend className="text-sm font-bold mb-2" style={{ color: 'var(--txt)' }}>Payer avec</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {MOYENS.map((m) => (
                        <label key={m.id} className="cursor-pointer rounded-xl px-3 py-3 text-sm font-semibold text-center border-2"
                          style={{ borderColor: moyen === m.id ? 'var(--bord)' : 'var(--bd)', color: 'var(--txt)', backgroundColor: 'var(--bg)' }}>
                          <input type="radio" name="moyen" value={m.id} checked={moyen === m.id} onChange={() => setMoyen(m.id)} className="sr-only" />
                          {m.nom}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <button onClick={() => simuler('succes')} disabled={!!envoi} className="mt-6 w-full py-3.5 rounded-xl font-bold text-white disabled:opacity-60" style={{ backgroundColor: 'var(--gr)' }}>
                    {envoi === 'succes' ? 'Paiement…' : 'Simuler un paiement réussi'}
                  </button>
                  <button onClick={() => simuler('echec')} disabled={!!envoi} className="mt-2 w-full py-3 rounded-xl text-sm font-semibold disabled:opacity-60" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>
                    {envoi === 'echec' ? 'Envoi…' : 'Simuler un échec'}
                  </button>
                  <p className="mt-4 flex gap-2 text-xs leading-relaxed" style={{ color: 'var(--txt2)' }}>
                    <ShieldCheck size={16} className="shrink-0" style={{ color: 'var(--gr)' }} aria-hidden="true" />
                    L&apos;argent reste bloqué par Dieulo jusqu&apos;à ce que tu confirmes avoir reçu l&apos;objet.
                  </p>
                </>
              )}
            </>
          )}

          {erreur && <p className="mt-4 px-4 py-3 rounded-lg text-sm font-medium" role="alert" style={{ backgroundColor: 'var(--bordl)', color: 'var(--bord)' }}>{erreur}</p>}
        </section>
      </div>
    </main>
  );
}
