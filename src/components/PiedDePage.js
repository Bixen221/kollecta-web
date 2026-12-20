import { MessageCircle, Mail } from 'lucide-react';
import Logo from '@/components/Logo';
import { CONTACT } from '@/lib/contact';

export default function PiedDePage() {
  return (
    <footer className="border-t mt-12" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--bd)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <Logo height={28} />
          <p className="text-sm mt-2" style={{ color: 'var(--txt2)' }}>Une question ou un problème ? Écrivez-nous.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <a href={CONTACT.lienWhatsapp} target="_blank" rel="noopener noreferrer"
            className="hover-surface flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition"
            style={{ borderColor: 'var(--bd)', color: 'var(--txt)' }}>
            <MessageCircle size={17} style={{ color: '#25D366' }} />
            WhatsApp : {CONTACT.whatsapp}
          </a>
          <a href={`mailto:${CONTACT.email}`}
            className="hover-surface flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition"
            style={{ borderColor: 'var(--bd)', color: 'var(--txt)' }}>
            <Mail size={17} style={{ color: 'var(--bleu)' }} />
            {CONTACT.email}
          </a>
        </div>
      </div>
      <p className="text-xs text-center pb-6" style={{ color: 'var(--txt3)' }}>© {new Date().getFullYear()} Dieulo, par SENECOP</p>
    </footer>
  );
}
