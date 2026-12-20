'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, ChevronDown, SlidersHorizontal, X, Check } from 'lucide-react';

// Barre unique : recherche + lieu (menu) + filtres éventuels, et onglets de catégories en dessous
export default function BarreRecherche({
  recherche, onRecherche, placeholder,
  zones, zoneActive, onZone, onChangerLieu, libelleChanger,
  onFiltres, filtresActifs,
  onglets, ongletActif, onOnglet,
  marge = 'mb-8',
}) {
  const [menu, setMenu] = useState(false);
  const boite = useRef(null);
  const zone = zones?.find(([cle]) => cle === zoneActive);

  useEffect(() => {
    if (!menu) return;
    const fermer = (e) => { if (!boite.current?.contains(e.target)) setMenu(false); };
    const echap = (e) => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('mousedown', fermer);
    document.addEventListener('keydown', echap);
    return () => { document.removeEventListener('mousedown', fermer); document.removeEventListener('keydown', echap); };
  }, [menu]);

  return (
    <div className={marge}>
      <div className="flex items-center h-14 w-full sm:max-w-2xl rounded-full border pl-5 pr-2 gap-2"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <Search size={18} className="shrink-0" style={{ color: 'var(--txt3)' }} aria-hidden="true" />
        <input type="search" placeholder={placeholder} value={recherche} onChange={(e) => onRecherche(e.target.value)}
          aria-label={placeholder}
          className="flex-1 min-w-0 h-full outline-none bg-transparent text-[15px]" style={{ color: 'var(--txt)' }} />
        {recherche && (
          <button type="button" onClick={() => onRecherche('')} aria-label="Effacer la recherche" className="shrink-0 p-1 rounded-full" style={{ color: 'var(--txt3)' }}>
            <X size={16} />
          </button>
        )}

        {zones && (
          <div className="relative shrink-0" ref={boite}>
            <button type="button" onClick={() => setMenu((v) => !v)} aria-haspopup="menu" aria-expanded={menu}
              className="flex items-center gap-1.5 h-10 pl-3 pr-2.5 rounded-full text-sm font-semibold max-w-[11rem]"
              style={{ backgroundColor: 'var(--card2)', color: 'var(--txt)' }}>
              <MapPin size={15} className="shrink-0" style={{ color: 'var(--bleu)' }} aria-hidden="true" />
              <span className="truncate">{zone ? zone[1] : 'Lieu'}</span>
              <ChevronDown size={15} className="shrink-0" style={{ color: 'var(--txt3)' }} aria-hidden="true" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 top-12 z-30 w-60 rounded-2xl border p-1.5"
                style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)', boxShadow: '0 12px 32px rgba(0,0,0,0.12)' }}>
                {zones.map(([cle, label]) => (
                  <button key={cle} type="button" role="menuitemradio" aria-checked={zoneActive === cle}
                    onClick={() => { onZone(cle); setMenu(false); }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm text-left hover:bg-[var(--card2)]"
                    style={{ color: 'var(--txt)', fontWeight: zoneActive === cle ? 700 : 500 }}>
                    <span className="truncate">{label}</span>
                    {zoneActive === cle && <Check size={16} style={{ color: 'var(--bleu)' }} aria-hidden="true" />}
                  </button>
                ))}
                <div className="my-1 h-px" style={{ backgroundColor: 'var(--bd)' }} />
                <button type="button" role="menuitem" onClick={() => { setMenu(false); onChangerLieu(); }}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-left font-semibold hover:bg-[var(--card2)]" style={{ color: 'var(--bleu)' }}>
                  {libelleChanger}
                </button>
              </div>
            )}
          </div>
        )}

        {onFiltres && (
          <button type="button" onClick={onFiltres} aria-label="Filtres"
            className="relative shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: filtresActifs ? 'var(--bleu)' : 'var(--card2)', color: filtresActifs ? '#FFFFFF' : 'var(--txt)' }}>
            <SlidersHorizontal size={17} />
          </button>
        )}
      </div>

      {onglets && (
        <div className="mt-5 flex gap-6 overflow-x-auto border-b [scrollbar-width:none]" role="tablist" style={{ borderColor: 'var(--bd)' }}>
          {onglets.map((o) => {
            const actif = o === ongletActif;
            return (
              <button key={o} type="button" role="tab" aria-selected={actif} onClick={() => onOnglet(o)}
                className="shrink-0 pb-3 -mb-px text-[15px] border-b-2 transition-colors"
                style={{ borderColor: actif ? 'var(--bleu)' : 'transparent', color: actif ? 'var(--txt)' : 'var(--txt2)', fontWeight: actif ? 700 : 500 }}>
                {o}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
