import { Aperture } from 'lucide-react';
import { Link } from 'react-router-dom';
import { logoUrl, studioDefaults, useStudioSettings } from '@/lib/admin-settings';
export function StudioName() { return <>{useStudioSettings().data?.nom || studioDefaults.nom}</>; }
export function Brand({ compact = false }: { compact?: boolean }) {
  const studio = useStudioSettings().data || studioDefaults;
  const logo = logoUrl(studio.logo_path);
  return (
    <Link to="/" aria-label={studio.nom + ', accueil'} className="inline-flex min-w-0 max-w-full items-center gap-3">
      {logo ? <img src={logo} alt="" className={compact ? 'h-10 w-10 shrink-0 object-contain' : 'h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16'} /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary"><Aperture size={25} strokeWidth={1.5} /></span>}
      {!compact && <span className="min-w-0"><span className="block max-w-48 break-words font-[Manrope] text-sm font-extrabold uppercase tracking-[.1em] text-foreground">{studio.nom}<span className="text-primary">.</span></span><span className="mt-1 block max-w-48 break-words text-[8px] font-medium uppercase tracking-[.18em] text-muted-foreground">{studio.slogan}</span></span>}
    </Link>
  );
}
