'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParametres } from '@/context/ParametresContext';

// Tant que les ventes sont masquées, leurs pages renvoient vers les dons
export default function GardeVentes({ children, vers = '/dons' }) {
  const { ventesActives, pret } = useParametres();
  const router = useRouter();
  useEffect(() => { if (pret && !ventesActives) router.replace(vers); }, [pret, ventesActives, router, vers]);
  if (!pret || !ventesActives) return null;
  return children;
}
