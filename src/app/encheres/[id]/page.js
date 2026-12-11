'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin, Star, ChevronRight, MessageCircle, Clock, Users, Trophy } from 'lucide-react';
import BoutonPartager from '@/components/BoutonPartager';
import { io } from 'socket.io-client';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import Icone from '@/components/Icone';
import PaiementVente from '@/components/PaiementVente';
import OffreVente from '@/components/OffreVente';
import OffreDirecte, { OffresRecues } from '@/components/OffreDirecte';

const API_URL = 'https://kollecta-backend.onrender.com';

const getTempsRestant = (fin_le) => {
  const diff = new Date(fin_le) - new Date();
  if (diff <= 0) return { texte: 'Terminée', urgent: false };
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  if (h >= 24) return { texte: Math.floor(h / 24) + ' j ' + (h % 24) + ' h', urgent: false };
  if (h >= 1) return { texte: h + ' h ' + String(m).padStart(2, '0') + ' min', urgent: false };
  return { texte: m + ' min ' + String(s).padStart(2, '0') + ' s', urgent: true };
};

export default function DetailEncherePage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [enchere,  setEnchere]  = useState(null);
  const [offres,   setOffres]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [placing,  setPlacing]  = useState(false);
  const [temps,    setTemps]    = useState(null);
  const [erreur,   setErreur]   = useState('');
  const [photoActive, setPhotoActive] = useState(0);
  const socketRef = useRef(null);

  useEffect(() => {
    charger();
    connecterSocket();
    return () => { if (socketRef.current) socketRef.current.disconnect(); };
  }, [id]);

  useEffect(() => {
    if (!enchere) return;
    const interval = setInterval(() => setTemps(getTempsRestant(enchere.fin_le)), 1000);
    return () => clearInterval(interval);
  }, [enchere]);

  const charger = async () => {
    try {
      const res = await api.get(`/encheres/${id}`);
      setEnchere(res.enchere);
      setOffres(res.offres || []);
      setTemps(getTempsRestant(res.enchere.fin_le));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const connecterSocket = () => {
    try {
      const token = localStorage.getItem('kollecta_token');
      const socket = io(API_URL, { auth: { token }, transports: ['websocket'] });
      socket.on('connect', () => socket.emit('rejoindre_enchere', id));
      socket.on('nouvelle_offre', (data) => {
        setEnchere(prev => ({ ...prev, offre_actuelle: data.montant, meilleur_offrant_id: data.offreur.id, nb_offres: (prev.nb_offres || 0) + 1 }));
        setOffres(prev => [{ ...data, nom: data.offreur.nom, prenom: data.offreur.prenom }, ...prev]);
      });
      socket.on('vente_terminee', () => { charger(); });
      socket.on('erreur_offre', (data) => { setErreur(data.message); setPlacing(false); });
      socketRef.current = socket;
    } catch (err) { console.error('Socket error:', err); }
  };

  const handlePlacerOffre = async (montantNum) => {
    if (!user || !montantNum) return router.push('/connexion');
    setErreur('');
    setPlacing(true);
    try {
      if (socketRef.current?.connected) {
        socketRef.current.emit('placer_offre', { enchere_id: id, montant: montantNum });
      } else {
        await api.post(`/encheres/${id}/offrir`, { montant: montantNum });
        charger();
      }
    } catch (err) {
      setErreur(err.message);
    } finally {
      setPlacing(false);
    }
  };

  const handleContacter = async () => {
    if (!user) return router.push('/connexion');
    setErreur('');
    try {
      const res = await api.post('/messages/demarrer', { entite_type: 'enchere', entite_id: id });
      router.push(`/messages/${res.conversation.id}`);
    } catch (err) {
      setErreur(err.message);
    }
  };

  if (loading) {
    return (
      <main className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 73px)', backgroundColor: 'var(--bg)' }}>
        <p style={{ color: 'var(--txt2)' }}>Chargement...</p>
      </main>
    );
  }

  if (!enchere) {
    return (
      <main className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 73px)', backgroundColor: 'var(--bg)' }}>
        <p style={{ color: 'var(--txt2)' }}>Cette vente n'existe pas ou a été supprimée.</p>
      </main>
    );
  }

  const photos = enchere.photos?.filter(Boolean) || [];
  const estVendeur = user?.id === enchere.vendeur_id;
  const estTerminee = enchere.statut === 'termine' || new Date(enchere.fin_le) <= new Date();
  const estEnCours = enchere.statut === 'en_cours' && !estTerminee;
  const estGagnant = enchere.meilleur_offrant_id === user?.id;
  const nbOffres = Number(enchere.nb_offres || 0);
  const prix = Number(enchere.offre_actuelle || enchere.prix_depart || 0);
  const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA';
  const dateFin = new Date(enchere.fin_le).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: 'calc(100vh - 73px)' }}>
      <div className={`max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 ${!estVendeur && estEnCours ? 'pb-28 md:pb-8' : ''}`}>
        <div className="flex items-center justify-between mb-5">
          <Link href="/encheres" className="inline-flex items-center gap-2 text-sm font-semibold hover:opacity-70" style={{ color: 'var(--txt2)' }}>
            <ArrowLeft size={16} /> Retour aux ventes
          </Link>
          <BoutonPartager titre={enchere?.titre} texte={`Découvrez cette vente sur Dieulo : ${enchere?.titre}`} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-x-10 gap-y-5 items-start">
          {/* 1. TITRE ET DETAILS (au-dessus des photos) */}
          <div className="md:col-start-1 flex flex-col gap-4">
            {/* TITRE */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight" style={{ color: 'var(--txt)' }}>{enchere.titre}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" style={{ color: 'var(--txt2)' }}>
                <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden="true" /> {enchere.quartier}, {enchere.ville}</span>
                {enchere.numero && <span style={{ color: 'var(--txt3)' }}>Réf. {String(enchere.numero).padStart(5, '0')}</span>}
              </p>
            </div>


          </div>

          {/* 2. PHOTOS */}
          <div className="md:col-start-1">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden flex items-center justify-center relative" style={{ backgroundColor: 'var(--card2)' }}>
              {photos.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photos[photoActive]} alt={enchere.titre} className="w-full h-full object-cover" />
              ) : (
                <Icone nom="objet" className="text-7xl" />
              )}
              <span
                className="absolute top-3 left-3 text-xs font-bold px-3 py-1.5 rounded-full"
                style={estEnCours ? { backgroundColor: 'var(--bord)', color: '#FFFFFF' } : { backgroundColor: 'var(--card)', color: 'var(--txt2)' }}
              >
                {estEnCours ? 'En direct' : estTerminee ? 'Terminée' : 'À venir'}
              </span>
            </div>
            {photos.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {photos.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setPhotoActive(i)}
                    aria-label={`Photo ${i + 1}`}
                    className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border-2"
                    style={{ borderColor: i === photoActive ? 'var(--or)' : 'transparent' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DESCRIPTION (sous les photos) */}
          {enchere.description && (
            <section className="md:col-start-1">
              <h2 className="font-extrabold mb-1.5" style={{ color: 'var(--txt)' }}>Description</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--txt2)' }}>{enchere.description}</p>
            </section>
          )}

          {/* 3. CARTE PRIX : a droite sur ordinateur, apres les photos sur mobile */}
          <div className="md:col-start-2 md:row-start-1 md:row-span-4 md:sticky md:top-24">
            {/* CARTE D'ACTION : prix, chrono, offres, formulaire */}
            <section className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--bd)' }} aria-label="Offre">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--txt2)' }}>
                    {estTerminee ? (nbOffres ? 'Vendu à' : 'Prix de départ') : nbOffres ? 'Offre actuelle' : 'Prix de départ'}
                  </p>
                  <p className="text-3xl sm:text-4xl font-extrabold mt-0.5" style={{ color: 'var(--bord)' }}>{fcfa(prix)}</p>
                </div>
                {estGagnant && nbOffres > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold" style={{ backgroundColor: 'var(--orl)', color: 'var(--or)' }}>
                    <Trophy size={14} aria-hidden="true" /> {estTerminee ? 'Vous avez gagné' : 'Vous menez'}
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl px-3 py-2.5" style={{ backgroundColor: estEnCours && temps?.urgent ? 'var(--bordl)' : 'var(--card2)' }}>
                  <p className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--txt2)' }}><Clock size={14} aria-hidden="true" /> {estEnCours ? 'Se termine dans' : 'Fin'}</p>
                  <p className="mt-0.5 font-extrabold text-lg tabular-nums" style={{ color: estEnCours && temps?.urgent ? 'var(--bord)' : 'var(--txt)' }}>
                    {estEnCours ? temps?.texte : 'Terminée'}
                  </p>
                </div>
                <div className="rounded-xl px-3 py-2.5" style={{ backgroundColor: 'var(--card2)' }}>
                  <p className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--txt2)' }}><Users size={14} aria-hidden="true" /> Offres</p>
                  <p className="mt-0.5 font-extrabold text-lg" style={{ color: 'var(--txt)' }}>{nbOffres} {nbOffres > 1 ? 'offres' : 'offre'}</p>
                </div>
              </div>
              {estEnCours && <p className="mt-2 text-xs" style={{ color: 'var(--txt3)' }}>Fin le {dateFin}</p>}
              {estEnCours && enchere.prix_immediat && prix < enchere.prix_immediat && (
                <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--txt)' }}>Achat immédiat : {fcfa(enchere.prix_immediat)}</p>
              )}

              {erreur && !(estEnCours && !estVendeur) && (
                <p className="mt-4 px-4 py-3 rounded-lg text-sm font-medium" role="alert" style={{ backgroundColor: 'var(--bordl)', color: 'var(--bord)' }}>{erreur}</p>
              )}

              {!estVendeur && estEnCours && (
                <>
                  <OffreVente prix={prix} connecte={!!user} enTete={estGagnant && nbOffres > 0}
                    envoi={placing} erreurServeur={erreur} onOffrir={handlePlacerOffre} />
                  <OffreDirecte enchereId={id} prixImmediat={enchere.prix_immediat} offreActuelle={prix}
                    connecte={!!user} onAchat={charger} onConnexion={() => router.push('/connexion')} />
                </>
              )}

              {estVendeur && !estTerminee && (
                <p className="mt-5 px-4 py-3 rounded-xl text-sm font-semibold text-center" style={{ backgroundColor: 'var(--card2)', color: 'var(--txt2)' }}>
                  C&apos;est ta vente : tu verras les offres arriver ici.
                </p>
              )}
              {estVendeur && estEnCours && enchere.prix_immediat && (
                <OffresRecues enchereId={id} prixImmediat={enchere.prix_immediat} onVendu={charger} />
              )}

              {estTerminee && nbOffres > 0 && user && (
                <PaiementVente enchereId={id} role={estVendeur ? 'vendeur' : 'acheteur'} montant={prix} gagnant={estGagnant} />
              )}

              {!estVendeur && estTerminee && estGagnant && (
                <button
                  onClick={handleContacter}
                  className="mt-3 w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}
                >
                  <MessageCircle size={18} aria-hidden="true" /> Contacter le vendeur
                </button>
              )}
            </section>

          </div>

          {/* 4. VENDEUR ET 5. HISTORIQUE (sous les photos) */}
          <div className="md:col-start-1 flex flex-col gap-5">
            {/* VENDEUR */}
            <Link
              href={`/profil-public/${enchere.vendeur_id}?nom=${encodeURIComponent(enchere.nom)}&prenom=${encodeURIComponent(enchere.prenom)}`}
              className="flex items-center gap-3 rounded-2xl p-4 hover:opacity-90 transition"
              style={{ backgroundColor: 'var(--card)', border: '1px solid var(--bd)' }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: 'var(--or)' }}>
                {enchere.prenom?.[0]}{enchere.nom?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold" style={{ color: 'var(--txt2)' }}>Vendu par</p>
                <p className="font-bold truncate" style={{ color: 'var(--txt)' }}>{enchere.prenom} {enchere.nom}</p>
                <p className="flex items-center gap-1 text-xs" style={{ color: 'var(--txt2)' }}>
                  <Star size={12} fill="currentColor" aria-hidden="true" style={{ color: 'var(--or)' }} />
                  {Number(enchere.note_moyenne) > 0 ? Number(enchere.note_moyenne).toFixed(1) : 'Pas encore noté'}
                </p>
              </div>
              <span className="text-sm font-semibold inline-flex items-center gap-1" style={{ color: 'var(--bord)' }}>Profil <ChevronRight size={16} aria-hidden="true" /></span>
            </Link>

            {/* HISTORIQUE */}
            <section>
              <h2 className="font-extrabold mb-3" style={{ color: 'var(--txt)' }}>Historique des offres</h2>
              {offres.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--txt2)' }}>{estEnCours ? 'Aucune offre pour l’instant. Fais la première !' : 'Aucune offre.'}</p>
              ) : (
                <ol className="flex flex-col gap-2">
                  {offres.map((o, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ backgroundColor: i === 0 ? 'var(--orl)' : 'var(--card)' }}
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: 'var(--card2)', color: 'var(--or)' }}>
                        {o.prenom?.[0]}{o.nom?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--txt)' }}>{o.prenom} {o.nom?.[0]}.</p>
                        <p className="text-xs" style={{ color: 'var(--txt2)' }}>{new Date(o.cree_le).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <p className="font-bold tabular-nums" style={{ color: i === 0 ? 'var(--bord)' : 'var(--txt2)' }}>{fcfa(o.montant)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      </div>
      {/* Barre fixe sur mobile : prix, temps restant et accès direct au formulaire d'offre */}
      {!estVendeur && estEnCours && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-3"
          style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--bd)' }}>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold" style={{ color: 'var(--txt2)' }}>
              {nbOffres ? 'Offre actuelle' : 'Prix de départ'} · {temps?.texte}
            </p>
            <p className="text-lg font-extrabold tabular-nums truncate" style={{ color: 'var(--bord)' }}>{fcfa(prix)}</p>
          </div>
          <button type="button"
            onClick={() => { const f = document.getElementById('faire-offre'); f?.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => document.getElementById('montant')?.focus({ preventScroll: true }), 400); }}
            className="btn-action px-5 py-3 rounded-xl font-bold text-white shrink-0" >
            {estGagnant && nbOffres > 0 ? 'Surenchérir' : 'Faire une offre'}
          </button>
        </div>
      )}
    </main>
  );
}
