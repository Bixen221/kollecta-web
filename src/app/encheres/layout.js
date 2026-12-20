import GardeVentes from '@/components/GardeVentes';

export const metadata = {
  title: "Vider — Dieulo | Achetez au meilleur prix au Sénégal",
  description: "Achetez et videz vos affaires en temps réel sur Dieulo. Vendez ou achetez au meilleur prix dans la communauté sénégalaise.",
  openGraph: {
    title: "Vider — ventes en direct sur Dieulo",
    description: "Achetez au meilleur prix au Sénégal.",
    type: "website",
  },
};

export default function EncheresLayout({ children }) {
  return <GardeVentes>{children}</GardeVentes>;
}
