'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/services/api';
import { useReservations } from '@/context/ReservationsContext';
import { useAuth } from '@/context/AuthContext';
import useLocalite from '@/hooks/useLocalite';
import ChoixLocalite from '@/components/ChoixLocalite';
import BarreRecherche from '@/components/BarreRecherche';
import Icone from '@/components/Icone';
import { imageParDefaut } from '@/lib/illustrations';

export default function DonsPage() {
  const [dons,       setDons]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filtre,     setFiltre]     = useState('Tout');
  const [recherche,  setRecherche]  = useState('');
  const [page,       setPage]       = useState(1);
  const parPage = 50;
  const { estReserve, getReservation, charger: rechargerResas } = useReservations();
  const { user } = useAuth();
  const { localite, setLocalite, utiliserPosition, pret } = useLocalite();
  const [zone, setZone] = useState(null);
  const [changerLieu, setChangerLieu] = useState(false);
  // Un quartier qui porte le nom de la ville n'est pas proposé deux fois
  const quartierDistinct = localite?.quartier && localite.quartier.trim().toLowerCase() !== (localite.ville || '').trim().toLowerCase()
    ? localite.quartier : null;
  // Le lieu est un simple filtre : par défaut, on montre tout le Sénégal
  // Après « Changer de lieu », 'auto' applique le lieu choisi (quartier, sinon ville)
  const zoneActive = zone === 'auto'
    ? (quartierDistinct ? 'quartier' : localite?.ville ? 'ville' : 'partout')
    : (zone ?? 'partout');

  const filtres = ['Tout', 'Nourriture', 'Matériels', 'Urgent', 'Réservés'];

  useEffect(() => {
    const charger = async () => {
      setLoading(true);
      try {
        const params = { limite: 500 };
        if (filtre === 'Nourriture') params.type = 'nourriture';
        if (filtre === 'Matériels')  params.type = 'materiel';
        if (filtre === 'Urgent')     params.urgent = true;
        if (zoneActive !== 'partout' && localite?.ville) params.ville = localite.ville;
        if (zoneActive === 'quartier' && quartierDistinct) params.quartier = quartierDistinct;
        const res = await api.get('/dons', { params });
        setDons(res.dons || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (pret) charger();
  }, [filtre, pret, zoneActive, localite]);

  const handleAnnuler = async (donId, e) => {
    e.preventDefault();
    e.stopPropagation();
    const resa = getReservation(donId);
    if (!resa) return;
    if (!confirm('Voulez-vous annuler votre réservation ?')) return;
    try {
      await api.post(`/dons/reservations/${resa.id}/confirmer`, { role: 'annuler' });
      await rechargerResas();
    } catch (err) {
      alert(err.message);
    }
  };

  const donsFiltres = dons
    .filter(d => d.proprietaire_id !== user?.id)
    .filter(d => filtre === 'Réservés' ? estReserve(d.id) : !estReserve(d.id))
    .filter(d =>
      d.titre?.toLowerCase().includes(recherche.toLowerCase()) ||
      d.quartier?.toLowerCase().includes(recherche.toLowerCase()) ||
      d.categorie?.toLowerCase().includes(recherche.toLowerCase())
    );

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [page]);

  const totalPages = Math.max(1, Math.ceil(donsFiltres.length / parPage));
  const donsPage = donsFiltres.slice((page - 1) * parPage, page * parPage);

  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: 'calc(100vh - 73px)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-extrabold mb-2" style={{ color: 'var(--txt)' }}>Dons</h1>
        <p className="text-sm mb-6" style={{ color: 'var(--txt2)' }}>Trouvez un don près de chez vous</p>

        <div className="sticky z-40 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 mb-6" style={{ top: 'var(--hauteur-entete, 67px)', backgroundColor: 'var(--bg)' }}>
        <BarreRecherche
          marge="mb-0"
          recherche={recherche} onRecherche={(v) => { setRecherche(v); setPage(1); }} placeholder="Rechercher un don"
          zones={[
            ...(quartierDistinct ? [['quartier', quartierDistinct]] : []),
            ...(localite?.ville ? [['ville', quartierDistinct ? `Tout ${localite.ville}` : localite.ville]] : []),
            ['partout', 'Tout le Sénégal'],
          ]}
          zoneActive={zoneActive} onZone={(cle) => { setZone(cle); setPage(1); }}
          onChangerLieu={() => setChangerLieu(true)} libelleChanger={localite ? 'Changer de lieu' : 'Choisir mon quartier'}
          onglets={filtres} ongletActif={filtre} onOnglet={(f) => { setFiltre(f); setPage(1); }}
        />
        </div>
        {changerLieu && (
          <div className="-mt-4 mb-8">
            <ChoixLocalite
              localite={localite}
              onChoisir={(l) => { setLocalite(l); setZone('auto'); setChangerLieu(false); }}
              onPosition={async () => { await utiliserPosition(); setZone('auto'); setChangerLieu(false); }}
              onFermer={() => setChangerLieu(false)}
            />
          </div>
        )}

        {loading ? (
          <p style={{ color: 'var(--txt2)' }}>Chargement...</p>
        ) : donsFiltres.length === 0 ? (
          <p style={{ color: 'var(--txt2)' }}>
            {recherche ? `Aucun résultat pour "${recherche}"` : 'Aucun don disponible.'}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {donsPage.map((don) => {
              const reserve = estReserve(don.id);
              return (
                <Link
                  key={don.id}
                  href={`/dons/${don.id}`}
                  className="rounded-2xl overflow-hidden border hover:shadow-lg transition block"
                  style={{ backgroundColor: 'var(--card)', borderColor: reserve ? 'var(--gr)' : 'var(--bd)', borderWidth: reserve ? 2 : 1 }}
                >
                  <div
                    className="h-44 flex items-center justify-center relative"
                    style={{ backgroundColor: 'var(--card2)' }}
                  >
                    {don.photos?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={don.photos[0]} alt={don.titre} className="w-full h-full object-cover" />
                    ) : (
                      <img src={imageParDefaut(don.type)} alt="" className="w-full h-full object-cover" />
                    )}
                    {reserve && (
                      <span className="absolute top-3 right-3 text-white text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'var(--gr)' }}>
                        ✓ Réservé
                      </span>
                    )}
                    {don.urgent && (
                      <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        Urgent
                      </span>
                    )}
                    {!reserve && don.quantite_dispo <= 0 && (
                      <span className="absolute top-3 right-3 bg-gray-700 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        Indisponible
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold mb-1" style={{ color: 'var(--txt)' }}>{don.titre}</h3>
                    <p className="text-sm mb-2" style={{ color: 'var(--txt2)' }}>{don.quartier}, {don.ville}</p>
                    <p className="text-xs mb-3" style={{ color: 'var(--txt3)' }}>{don.prenom} {don.nom}</p>
                    {reserve && (
                      <button
                        onClick={(e) => handleAnnuler(don.id, e)}
                        className="w-full py-2 rounded-lg text-xs font-bold border"
                        style={{ backgroundColor: 'var(--grl)', borderColor: 'var(--gr)', color: 'var(--gr)' }}
                      >
                        Annuler la réservation
                      </button>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && donsFiltres.length > parPage && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="hover-surface flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-semibold disabled:opacity-40 transition"
              style={{ borderColor: 'var(--bd)', color: 'var(--txt2)' }}
            >
              <ChevronLeft size={16} /> Précédent
            </button>
            <span className="text-sm font-semibold" style={{ color: 'var(--txt2)' }}>
              Page {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="hover-surface flex items-center gap-1 px-3 py-2 rounded-lg border text-sm font-semibold disabled:opacity-40 transition"
              style={{ borderColor: 'var(--bd)', color: 'var(--txt2)' }}
            >
              Suivant <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
