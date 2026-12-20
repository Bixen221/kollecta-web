'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import api from '@/services/api';
import Icone from '@/components/Icone';
import { useParametres } from '@/context/ParametresContext';
import { imageParDefaut } from '@/lib/illustrations';

export default function ProfilPublicPage() {
  const { ventesActives: VENTES_ACTIVES } = useParametres();
  const { userId } = useParams();
  const searchParams = useSearchParams();
  const nom    = searchParams.get('nom')    || '';
  const prenom = searchParams.get('prenom') || '';

  const [evaluations, setEvaluations] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [dons,        setDons]        = useState([]);
  const [encheres,    setEncheres]    = useState([]);

  useEffect(() => {
    const charger = async () => {
      try {
        const res = await api.get(`/evaluations/utilisateur/${userId}`);
        setEvaluations(res.evaluations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    charger();

    const chargerAnnonces = async () => {
      try {
        const [resDons, resEncheres] = await Promise.all([
          api.get('/dons', { params: { proprietaire_id: userId } }),
          VENTES_ACTIVES ? api.get('/encheres', { params: { vendeur_id: userId } }) : { encheres: [] },
        ]);
        setDons(resDons.dons || []);
        setEncheres(resEncheres.encheres || []);
      } catch (err) {
        console.error(err);
      }
    };
    chargerAnnonces();
  }, [userId, VENTES_ACTIVES]);

  const noteMoyenne = evaluations.length > 0
    ? (evaluations.reduce((sum, e) => sum + e.note, 0) / evaluations.length).toFixed(1)
    : '0.0';

  const repartition = [5, 4, 3, 2, 1].map(n => ({
    note: n,
    nombre: evaluations.filter(e => e.note === n).length,
  }));

  const Etoiles = ({ note, taille = 16 }) => (
    <div className="flex">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={taille} fill={n <= note ? 'var(--or)' : 'none'} style={{ color: 'var(--or)', opacity: n <= note ? 1 : 0.3 }} />
      ))}
    </div>
  );

  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: 'calc(100vh - 73px)' }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold mb-6 hover:opacity-70" style={{ color: 'var(--txt2)' }}>
          <ArrowLeft size={16} /> Retour
        </Link>

        <div
          className="rounded-2xl border p-8 flex flex-col items-center text-center mb-6"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}
        >
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-extrabold border-2 mb-4"
            style={{ backgroundColor: 'var(--card2)', borderColor: 'var(--or)', color: 'var(--or)' }}
          >
            {prenom?.[0]}{nom?.[0]}
          </div>
          <h1 className="text-xl font-extrabold" style={{ color: 'var(--txt)' }}>{prenom} {nom}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Etoiles note={Math.round(noteMoyenne)} />
            <span className="text-sm font-bold" style={{ color: 'var(--or)' }}>{noteMoyenne}</span>
            <span className="text-xs" style={{ color: 'var(--txt2)' }}>({evaluations.length} avis)</span>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--txt2)' }}>Chargement...</p>
        ) : (
          <>
            {evaluations.length > 0 && (
              <div className="rounded-2xl border p-5 mb-6" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}>
                {repartition.map(({ note, nombre }) => {
                  const pourcent = evaluations.length > 0 ? (nombre / evaluations.length) * 100 : 0;
                  return (
                    <div key={note} className="flex items-center gap-2 mb-2">
                      <span className="text-xs w-3" style={{ color: 'var(--txt2)' }}>{note}</span>
                      <Icone nom="etoile" className="text-xs" />
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bd)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pourcent}%`, backgroundColor: 'var(--or)' }} />
                      </div>
                      <span className="text-xs w-5 text-right" style={{ color: 'var(--txt2)' }}>{nombre}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: 'var(--txt3)' }}>
              Avis reçus ({evaluations.length})
            </p>

            {evaluations.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: 'var(--txt2)' }}>Aucun avis pour le moment.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {evaluations.map((ev) => (
                  <div key={ev.id} className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: 'var(--bord)' }}>
                        {ev.prenom?.[0]}{ev.nom?.[0]}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold" style={{ color: 'var(--txt)' }}>{ev.prenom} {ev.nom}</p>
                        <p className="text-xs" style={{ color: 'var(--txt3)' }}>{new Date(ev.cree_le).toLocaleDateString('fr-SN')}</p>
                      </div>
                      <Etoiles note={ev.note} taille={13} />
                    </div>
                    {ev.titre_don && (
                      <p className="text-xs mb-1" style={{ color: 'var(--txt3)' }}>Don : {ev.titre_don}</p>
                    )}
                    {ev.commentaire && (
                      <p className="text-sm" style={{ color: 'var(--txt2)' }}>{ev.commentaire}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {(dons.length > 0 || encheres.length > 0) && (
          <div className="mt-8">
            <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: 'var(--txt3)' }}>
              Autres annonces ({dons.length + encheres.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {dons.map((don) => (
                <Link
                  key={`don-${don.id}`}
                  href={`/dons/${don.id}`}
                  className="rounded-xl overflow-hidden border hover:shadow-lg transition block"
                  style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}
                >
                  <div
                    className="h-24 flex items-center justify-center relative"
                    style={{ backgroundColor: don.type === 'nourriture' ? '#FFF8E8' : '#EAF5EE' }}
                  >
                    {don.photos?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={don.photos[0]} alt={don.titre} className="w-full h-full object-cover" />
                    ) : (
                      <img src={imageParDefaut(don.type)} alt="" className="w-full h-full object-cover" />
                    )}
                    <span
                      className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--orl)', color: 'var(--or)' }}
                    >
                      Don
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--txt)' }}>{don.titre}</p>
                  </div>
                </Link>
              ))}
              {encheres.map((enchere) => (
                <Link
                  key={`enchere-${enchere.id}`}
                  href={`/encheres/${enchere.id}`}
                  className="rounded-xl overflow-hidden border hover:shadow-lg transition block"
                  style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}
                >
                  <div className="h-24 flex items-center justify-center relative" style={{ backgroundColor: 'var(--card2)' }}>
                    {enchere.photos?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={enchere.photos[0]} alt={enchere.titre} className="w-full h-full object-cover" />
                    ) : (
                      <Icone nom="objet" className="text-3xl" />
                    )}
                    <span
                      className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: 'var(--bord)' }}
                    >
                      Vente
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--txt)' }}>{enchere.titre}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
