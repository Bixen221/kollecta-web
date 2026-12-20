import GardeVentes from '@/components/GardeVentes';

// Page masquée tant qu'un admin n'a pas affiché les ventes
export default function PublierEnchereLayout({ children }) {
  return <GardeVentes vers="/publier/don">{children}</GardeVentes>;
}
