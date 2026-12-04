'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Gift, Hammer, User, Plus, Search, Bell, MessageCircle } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useState as useStateReact, useEffect } from 'react';
import api from '@/services/api';
import Logo from '@/components/Logo';

export default function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [rechercheOuverte, setRechercheOuverte] = useState(false);
  const [requete, setRequete] = useState('');
  const [notifsNonLues, setNotifsNonLues] = useStateReact(0);
  const [messagesNonLus, setMessagesNonLus] = useStateReact(0);
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const surPageRecherche = pathname === '/recherche';

  useEffect(() => {
    if (!user) { setNotifsNonLues(0); setMessagesNonLus(0); return; }
    const charger = async () => {
      try {
        const res = await api.get('/notifications');
        const nonLues = (res.notifications || []).filter(n => !n.lu).length;
        setNotifsNonLues(nonLues);
      } catch (err) {
        console.error(err);
      }
      try {
        const resConv = await api.get('/messages/conversations');
        const total = (resConv.conversations || []).reduce((acc, c) => acc + Number(c.non_lus || 0), 0);
        setMessagesNonLus(total);
      } catch (err) {
        console.error(err);
      }
    };
    charger();
    const interval = setInterval(charger, 30000);
    return () => clearInterval(interval);
  }, [user, pathname]);

  const handleRecherche = (e) => {
    e.preventDefault();
  };

  const handleChangeRequete = (val) => {
    setRequete(val);
    if (val.trim()) {
      router.push(`/recherche?q=${encodeURIComponent(val)}`);
    }
  };

  const liens = [
    { href: '/dons', label: 'Dons', icon: Gift },
    { href: '/encheres', label: 'Enchères', icon: Hammer },
  ];

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center" aria-label="Dieulo, accueil">
          <Logo height={34} />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {liens.map(({ href, label, icon: Icon }) => {
            const actif = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`${actif ? '' : 'hover-bleu'} flex items-center gap-1.5 text-sm font-semibold transition px-3 py-1.5 rounded-lg`}
                style={actif ? { color: 'var(--or)', backgroundColor: 'var(--orl)' } : undefined}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
          {!loading && user && (
            <Link
              href="/publier"
              className="hover-bleu flex items-center gap-1.5 text-sm font-semibold transition px-3 py-1.5 rounded-lg"
            >
              <Plus size={16} />
              Publier
            </Link>
          )}
          {!surPageRecherche && (
            <button
              onClick={() => setRechercheOuverte(!rechercheOuverte)}
              className="hover-contour p-2 rounded-lg transition"
              style={{ color: 'var(--txt2)' }}
            >
              <Search size={18} />
            </button>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!loading && user && (
            <Link
              href="/messages"
              className="hover-surface relative p-2 rounded-lg transition"
              style={{ color: 'var(--txt2)' }}
            >
              <MessageCircle size={18} />
              {messagesNonLus > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                  style={{ backgroundColor: 'var(--bord)' }}
                >
                  {messagesNonLus > 9 ? '9+' : messagesNonLus}
                </span>
              )}
            </Link>
          )}
          {!loading && user && (
            <Link
              href="/profil/notifications"
              className="hover-surface relative p-2 rounded-lg transition"
              style={{ color: 'var(--txt2)' }}
            >
              <Bell size={18} />
              {notifsNonLues > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                  style={{ backgroundColor: 'var(--bord)' }}
                >
                  {notifsNonLues > 9 ? '9+' : notifsNonLues}
                </span>
              )}
            </Link>
          )}
          {!loading && user ? (
            <Link
              href="/profil"
              className="hover-surface flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg transition"
              style={{ color: 'var(--txt)' }}
            >
              <User size={16} />
              {user.prenom}
            </Link>
          ) : !loading ? (
            <>
              <Link
                href="/connexion"
                className="hover-surface text-sm font-semibold px-4 py-2 rounded-lg transition"
                style={{ color: 'var(--txt2)' }}
              >
                Connexion
              </Link>
              <Link
                href="/inscription"
                className="btn-hover-fade text-sm font-bold px-4 py-2 rounded-lg text-white transition"
                style={{ backgroundColor: 'var(--bord)' }}
              >
                S'inscrire
              </Link>
            </>
          ) : null}
        </div>

        <div className="md:hidden flex items-center gap-1">
          {!surPageRecherche && (
            <button
              onClick={() => setRechercheOuverte(!rechercheOuverte)}
              className="hover-surface rounded-lg p-1.5"
              style={{ color: 'var(--txt)' }}
            >
              <Search size={20} />
            </button>
          )}
          <button
            className="hover-surface rounded-lg p-1.5"
            onClick={() => setMenuOuvert(!menuOuvert)}
            style={{ color: 'var(--txt)' }}
          >
            {menuOuvert ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {rechercheOuverte && !surPageRecherche && (
        <form onSubmit={handleRecherche} className="px-4 pb-4 flex items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--bd)' }}>
          <Search size={16} style={{ color: 'var(--txt3)' }} />
          <input
            type="text"
            placeholder="Rechercher un don ou une enchère..."
            value={requete}
            onChange={(e) => handleChangeRequete(e.target.value)}
            className="flex-1 outline-none bg-transparent text-sm"
            style={{ color: 'var(--txt)' }}
            autoFocus
          />
        </form>
      )}

      {menuOuvert && (
        <div className="md:hidden border-t px-4 py-4 flex flex-col gap-3" style={{ borderColor: 'var(--bd)' }}>
          {liens.map(({ href, label, icon: Icon }) => {
            const actif = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOuvert(false)}
                className={`${actif ? '' : 'hover-contour'} flex items-center gap-2 text-sm font-semibold py-2 px-2 rounded-lg`}
                style={actif ? { color: 'var(--or)', backgroundColor: 'var(--orl)' } : { color: 'var(--txt2)' }}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
          {!loading && user && (
            <Link
              href="/publier"
              onClick={() => setMenuOuvert(false)}
              className="hover-contour flex items-center gap-2 text-sm font-semibold py-2 px-2 rounded-lg"
              style={{ color: 'var(--txt2)' }}
            >
              <Plus size={18} />
              Publier
            </Link>
          )}
          {!loading && user ? (
            <Link
              href="/profil"
              onClick={() => setMenuOuvert(false)}
              className="hover-lien flex items-center gap-2 text-sm font-semibold py-2 px-2 rounded-lg"
              style={{ color: 'var(--txt2)' }}
            >
              <User size={18} />
              {user.prenom}
            </Link>
          ) : !loading ? (
            <>
              <Link
                href="/connexion"
                onClick={() => setMenuOuvert(false)}
                className="hover-lien text-sm font-semibold py-2 px-2 rounded-lg"
                style={{ color: 'var(--txt2)' }}
              >
                Connexion
              </Link>
              <Link
                href="/inscription"
                onClick={() => setMenuOuvert(false)}
                className="btn-hover-fade text-sm font-bold py-3 rounded-lg text-white text-center"
                style={{ backgroundColor: 'var(--bord)' }}
              >
                S'inscrire
              </Link>
            </>
          ) : null}
        </div>
      )}
    </header>
  );
}
