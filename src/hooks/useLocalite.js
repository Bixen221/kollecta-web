'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { localiteDepuisPosition } from '@/lib/localites';

const CLE = 'dieulo_localite';

function lire() {
  try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch { return null; }
}
function ecrire(v) {
  try { v ? localStorage.setItem(CLE, JSON.stringify(v)) : localStorage.removeItem(CLE); } catch {}
}

// Localité de l'utilisateur : choix enregistré sur cet appareil, sinon celle du profil.
// `aDemander` est vrai pour un visiteur qui n'a encore rien choisi ni refusé.
export default function useLocalite() {
  const { user, loading } = useAuth();
  const [localite, setLocaliteState] = useState(null);
  const [pret, setPret] = useState(false);
  const [refuse, setRefuse] = useState(false);

  // localStorage n'existe que dans le navigateur : on le lit après le premier rendu.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (loading) return;
    const enregistree = lire();
    if (enregistree?.ville) setLocaliteState(enregistree);
    else if (user?.ville) setLocaliteState({ ville: user.ville, quartier: user.quartier || '', source: 'profil' });
    setRefuse(enregistree?.refuse === true);
    setPret(true);
  }, [user, loading]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const setLocalite = useCallback((v) => {
    const val = v ? { ville: v.ville, quartier: v.quartier || '', source: v.source || 'choix' } : null;
    ecrire(val); setLocaliteState(val); setRefuse(false);
  }, []);

  const plusTard = useCallback(() => { ecrire({ refuse: true }); setRefuse(true); }, []);

  const utiliserPosition = useCallback(() => new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('indisponible'));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { ...localiteDepuisPosition(pos.coords.latitude, pos.coords.longitude), source: 'position' };
        setLocalite(loc); resolve(loc);
      },
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }), [setLocalite]);

  return { localite, setLocalite, utiliserPosition, plusTard, pret, aDemander: pret && !localite && !refuse };
}
