import { Aperture } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to="/" aria-label="HOPE CONCEPT, accueil" className="inline-flex shrink-0 items-center gap-3">
    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary"><Aperture size={25} strokeWidth={1.5} /></span>
    {!compact && <span><span className="block font-[Manrope] text-sm font-extrabold tracking-[.13em]">HOPE CONCEPT<span className="text-primary">.</span></span><span className="mt-0.5 block text-[8px] font-medium uppercase tracking-[.28em] text-muted-foreground">Studio photo & vidéo</span></span>}
  </Link>;
}
