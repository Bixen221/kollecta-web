'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Gift, Tag, MapPin, Clock, Plus, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import Icone from '@/components/Icone';
import { useParametres } from '@/context/ParametresContext';
import { ILLUSTRATIONS_ACCUEIL, imageParDefaut } from '@/lib/illustrations';

function tempsRestant(fin) {
  const ms = new Date(fin) - new Date();
  if (ms <= 0) return 'Terminée';
  const h = Math.floor(ms / 3600000);
  if (h >= 24) return `Se termine dans ${Math.floor(h / 24)} j`;
  if (h >= 1) return `Se termine dans ${h} h`;
  return `Se termine dans ${Math.max(1, Math.floor(ms / 60000))} min`;
}

function Vignette({ src, alt, type }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="w-full h-full object-cover" />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imageParDefaut(type)} alt="" className="w-full h-full object-cover" />;
}

export default function Accueil() {
  const { ventesActives: VENTES_ACTIVES } = useParametres();
  const [dons, setDons] = useState([]);
  const [encheres, setEncheres] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;
    const charger = async () => {
      setChargement(true);
      try {
        const [d, e] = await Promise.all([
          api.get('/dons', { params: { limite: 8 } }),
          VENTES_ACTIVES ? api.get('/encheres', { params: { statut: 'en_cours', limite: 8 } }) : { encheres: [] },
        ]);
        if (!actif) return;
        setDons(d.dons || []); setEncheres(e.encheres || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (actif) setChargement(false);
      }
    };
    charger();
    return () => { actif = false; };
  }, [VENTES_ACTIVES]);


  return (
    <main className="dl-accueil" style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      {/* HAUT DE PAGE : la calebasse remplie des dons du moment */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-16 grid gap-12 lg:grid-cols-[1.1fr_1fr] items-center">
        <div>
          <h1 className="dl-titre" style={{ color: 'var(--txt)' }}>
            Donne ce qui dort chez toi. Prends ce dont tu as besoin.
          </h1>
          <p className="mt-6 text-lg leading-relaxed max-w-[34rem]" style={{ color: 'var(--txt2)' }}>
            Nourriture, vêtements, objets de la maison : à Dakar et partout au Sénégal, des voisins les donnent gratuitement{VENTES_ACTIVES ? ' ou les vendent' : ''}.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <Link href="/dons" className="btn-action dl-btn" style={{ color: '#FFFFFF' }}>
              <Gift size={20} aria-hidden="true" /> Voir les dons
            </Link>
            <Link href="/publier" className="dl-btn dl-btn-ligne" style={{ borderColor: 'var(--txt)', color: 'var(--txt)' }}>
              <Plus size={20} aria-hidden="true" /> Donner quelque chose
            </Link>
          </div>
        </div>

        <div className="dl-calebasse" aria-label="Exemples de dons : repas, habits de bébé, denrées">
          <div className="dl-photos">
            {ILLUSTRATIONS_ACCUEIL.map((img, i) => (
              <Link key={img.src} href="/dons" className={`dl-rond dl-rond-${i}`} aria-label="Voir les dons">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
              </Link>
            ))}
          </div>
          <div className="dl-bol" style={{ backgroundColor: 'var(--or)' }} />
        </div>
      </section>

      {/* DEUX PORTES : don gratuit ou vente */}
      {VENTES_ACTIVES && (
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20 grid gap-4 md:grid-cols-2">
        <Link href="/dons" className="dl-porte" style={{ backgroundColor: 'var(--grl)', color: 'var(--txt)' }}>
          <span className="dl-porte-icone" style={{ backgroundColor: 'var(--gr)' }}><Gift size={30} color="#FFFFFF" aria-hidden="true" /></span>
          <span>
            <span className="block text-2xl font-extrabold">Dons</span>
            <span className="block mt-1" style={{ color: 'var(--txt2)' }}>Gratuit. Tu demandes, le donateur choisit à qui donner.</span>
          </span>
        </Link>
        <Link href="/encheres" className="dl-porte" style={{ backgroundColor: 'var(--bordl)', color: 'var(--txt)' }}>
          <span className="dl-porte-icone" style={{ backgroundColor: 'var(--bord)' }}><Tag size={30} color="#FFFFFF" aria-hidden="true" /></span>
          <span>
            <span className="block text-2xl font-extrabold">Vider</span>
            <span className="block mt-1" style={{ color: 'var(--txt2)' }}>Payant. La meilleure offre remporte l&apos;objet à la fin du temps.</span>
          </span>
        </Link>
      </section>
      )}

      {/* DONS DU MOMENT */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="dl-h2" style={{ color: 'var(--txt)' }}>Disponibles en ce moment</h2>
          </div>
          <Link href="/dons" className="font-semibold text-sm underline underline-offset-4 shrink-0" style={{ color: 'var(--or)' }}>
            Tous les dons
          </Link>
        </div>

        {chargement ? (
          <p style={{ color: 'var(--txt2)' }}>Chargement des dons…</p>
        ) : dons.length === 0 ? (
          <p style={{ color: 'var(--txt2)' }}>Aucun don pour le moment.</p>
        ) : (
          <div className="dl-rail">
            {dons.map((don) => (
              <Link key={don.id} href={`/dons/${don.id}`} className="dl-carte" style={{ backgroundColor: 'var(--card)' }}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <Vignette src={don.photos?.[0]} alt={don.titre} type={don.type} />
                  {don.urgent && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'var(--bord)', color: '#FFFFFF' }}>
                      <AlertCircle size={13} aria-hidden="true" /> Urgent
                    </span>
                  )}
                </div>
                <div className="pt-3 px-1">
                  <h3 className="font-bold leading-snug line-clamp-1" style={{ color: 'var(--txt)' }}>{don.titre}</h3>
                  <p className="mt-1 text-sm inline-flex items-center gap-1" style={{ color: 'var(--txt2)' }}>
                    <MapPin size={14} aria-hidden="true" /> {don.quartier}, {don.ville}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ENCHERES EN COURS */}
      {VENTES_ACTIVES && (
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="dl-h2" style={{ color: 'var(--txt)' }}>Ventes en cours</h2>
          <Link href="/encheres" className="font-semibold text-sm underline underline-offset-4 shrink-0" style={{ color: 'var(--or)' }}>
            Toutes les ventes
          </Link>
        </div>

        {chargement ? (
          <p style={{ color: 'var(--txt2)' }}>Chargement des ventes…</p>
        ) : encheres.length === 0 ? (
          <div className="rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6" style={{ backgroundColor: 'var(--card)' }}>
            <div>
              <p className="text-xl font-bold" style={{ color: 'var(--txt)' }}>Aucune vente en cours pour l&apos;instant.</p>
              <p className="mt-1" style={{ color: 'var(--txt2)' }}>Mets en vente un objet que tu n&apos;utilises plus : les mises arrivent pendant la durée que tu choisis.</p>
            </div>
            <Link href="/publier/enchere" className="btn-action dl-btn shrink-0" style={{ color: '#FFFFFF' }}>
              <Tag size={20} aria-hidden="true" /> Vider un objet
            </Link>
          </div>
        ) : (
          <div className="dl-rail">
            {encheres.map((e) => (
              <Link key={e.id} href={`/encheres/${e.id}`} className="dl-carte" style={{ backgroundColor: 'var(--card)' }}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <Vignette src={e.photos?.[0]} alt={e.titre} type="materiel" />
                </div>
                <div className="pt-3 px-1">
                  <h3 className="font-bold leading-snug line-clamp-1" style={{ color: 'var(--txt)' }}>{e.titre}</h3>
                  <p className="mt-1 text-lg font-extrabold" style={{ color: 'var(--bord)' }}>
                    {Number(e.offre_actuelle || e.prix_depart || 0).toLocaleString('fr-FR')} FCFA
                  </p>
                  <p className="mt-0.5 text-sm inline-flex items-center gap-1" style={{ color: 'var(--txt2)' }}>
                    <Clock size={14} aria-hidden="true" /> {tempsRestant(e.fin_le)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      )}

      {/* COMMENT CA MARCHE : vraie sequence, donc numerotee */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-24">
        <h2 className="dl-h2 mb-8" style={{ color: 'var(--txt)' }}>Comment donner</h2>
        <ol className="grid gap-8 md:grid-cols-3">
          {[
            ['Prends une photo', 'Publie ton don en une minute, avec ton quartier.'],
            ['Choisis qui reçoit', 'Les personnes intéressées te le demandent. Tu choisis, vous discutez par message.'],
            ['Remets-le en main propre', 'Vous vous retrouvez, et le don change de mains.'],
          ].map(([titre, texte], i) => (
            <li key={titre} className="flex gap-4">
              <span className="dl-num" style={{ backgroundColor: 'var(--or)', color: '#FFFFFF' }}>{i + 1}</span>
              <span>
                <span className="block font-bold text-lg" style={{ color: 'var(--txt)' }}>{titre}</span>
                <span className="block mt-1" style={{ color: 'var(--txt2)' }}>{texte}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
