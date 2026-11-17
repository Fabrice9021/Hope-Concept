import { Aperture } from 'lucide-react';
import { Link } from 'react-router-dom';
import { logoUrl, studioDefaults, useStudioSettings } from '@/lib/admin-settings';
export function StudioName() { return <>{useStudioSettings().data?.nom || studioDefaults.nom}</>; }
export function Brand({ compact = false }: { compact?: boolean }) {
  const studio=useStudioSettings().data || studioDefaults;
  const logo=logoUrl(studio.logo_path);
  return <Link to="/" aria-label={studio.nom+', accueil'} className="inline-flex shrink-0 items-center gap-3"><span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-primary/40 bg-primary/10 text-primary">{logo?<img src={logo} alt="" className="h-full w-full bg-white object-contain p-1"/>:<Aperture size={25} strokeWidth={1.5}/>}</span>{!compact&&<span><span className="block max-w-48 truncate font-[Manrope] text-sm font-extrabold tracking-[.13em]">{studio.nom}<span className="text-primary">.</span></span><span className="mt-0.5 block max-w-48 truncate text-[8px] font-medium uppercase tracking-[.18em] text-muted-foreground">{studio.slogan}</span></span>}</Link>;
}
