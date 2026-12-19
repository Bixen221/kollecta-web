import { NextResponse } from 'next/server';

// Tant que les ventes sont éteintes, leurs pages renvoient vers les dons
const ventesActives = process.env.NEXT_PUBLIC_VENTES_ACTIVES === 'true';

export function proxy(request) {
  if (ventesActives) return NextResponse.next();
  const { pathname } = request.nextUrl;
  const cible = pathname === '/publier' || pathname.startsWith('/publier/enchere') ? '/publier/don' : '/dons';
  return NextResponse.redirect(new URL(cible, request.url));
}

export const config = {
  matcher: ['/encheres', '/encheres/:path*', '/publier', '/publier/enchere', '/paiement/:path*', '/profil/mes-encheres'],
};
