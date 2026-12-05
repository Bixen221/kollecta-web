import {
  Gift, Tag, Utensils, Package, MessageCircle, Bell, Search, AlertCircle, Hourglass, Timer, Camera,
  Smartphone, CheckCircle, PartyPopper, XCircle, Trophy, Star, Sprout, Moon, Sun, Eye, EyeOff, Lock,
  ShieldCheck, ClipboardList, Trash2, Pencil, Settings, MapPin, Circle, Users, Image as ImageIcon,
  Link as LinkIcon, Zap, Wrench,
} from 'lucide-react';

// Icônes du site (remplacent les anciens emojis). `nom` est un nom simple en français.
const NOMS = {
  cadeau: Gift, vente: Tag, repas: Utensils, objet: Package, message: MessageCircle, cloche: Bell,
  recherche: Search, urgent: AlertCircle, attente: Hourglass, chrono: Timer, photo: Camera,
  telephone: Smartphone, valide: CheckCircle, fete: PartyPopper, annule: XCircle, trophee: Trophy,
  etoile: Star, pousse: Sprout, lune: Moon, soleil: Sun, oeil: Eye, oeilBarre: EyeOff, cadenas: Lock,
  bouclier: ShieldCheck, document: ClipboardList, corbeille: Trash2, crayon: Pencil, reglages: Settings,
  lieu: MapPin, direct: Circle, offres: Users, image: ImageIcon, lien: LinkIcon, eclair: Zap, outils: Wrench,
};

// Taille déduite de l'ancienne classe de texte (text-4xl…) pour garder les mêmes proportions.
const TAILLES = { 'text-xs': 12, 'text-sm': 14, 'text-lg': 18, 'text-xl': 20, 'text-2xl': 24, 'text-3xl': 30, 'text-4xl': 36, 'text-5xl': 48, 'text-6xl': 60, 'text-7xl': 72 };

export default function Icone({ nom, size, className = '', color, strokeWidth = 1.75 }) {
  const Comp = NOMS[nom] || Package;
  const taille = size || TAILLES[className.split(' ').find((c) => TAILLES[c])] || 18;
  const fill = nom === 'etoile' ? 'currentColor' : 'none';
  return <Comp size={taille} strokeWidth={strokeWidth} fill={fill} aria-hidden="true" style={{ color: color || 'var(--txt3)', display: 'inline-block', verticalAlign: 'middle' }} />;
}
