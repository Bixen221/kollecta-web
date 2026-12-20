'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/services/api';

// Réglages du site choisis par un admin (ex. afficher ou masquer les ventes)
const ParametresContext = createContext({ ventesActives: false, pret: false, recharger: () => {} });

export function ParametresProvider({ children }) {
  const [parametres, setParametres] = useState({ ventes_actives: false });
  const [pret, setPret] = useState(false);

  const recharger = useCallback(async () => {
    try { setParametres((await api.get('/parametres')).parametres || {}); }
    catch { /* en cas d'erreur, les ventes restent masquées */ }
    finally { setPret(true); }
  }, []);

  useEffect(() => { recharger(); }, [recharger]);

  return (
    <ParametresContext.Provider value={{ ventesActives: parametres.ventes_actives === true, pret, recharger, setParametres }}>
      {children}
    </ParametresContext.Provider>
  );
}

export const useParametres = () => useContext(ParametresContext);
