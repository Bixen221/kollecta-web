import GardeVentes from '@/components/GardeVentes';

// Page masquée tant qu'un admin n'a pas affiché les ventes
export default function MesEncheresLayout({ children }) {
  return <GardeVentes vers="/profil">{children}</GardeVentes>;
}
