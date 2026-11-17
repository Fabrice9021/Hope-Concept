import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X, MapPin, LockKeyhole, UserRound, ArrowUpRight } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/Brand';
import { useSession } from '@/components/SessionContext';
import { useStudioSettings, studioDefaults } from '@/lib/admin-settings';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</Button>;
}
export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { session, profile, recovery } = useSession();
  const location = useLocation();
  const studio = useStudioSettings().data || studioDefaults;
  const staff = session && profile?.actif && profile.role !== 'client';
  if (session && recovery && location.pathname !== '/reset-password') return <Navigate to="/reset-password" replace />;
  return <div className="min-h-screen">
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md"><div className="studio-container flex min-h-[88px] flex-wrap items-center justify-between gap-4 py-4">
      <Brand /><nav aria-label="Navigation principale" className="hidden items-center gap-6 text-xs lg:flex"><NavLink to="/" end className={({ isActive }) => isActive ? 'text-primary' : 'text-muted-foreground'}>Application</NavLink><NavLink to="/studio" className={({ isActive }) => isActive ? 'text-primary' : 'text-muted-foreground'}>Site du studio</NavLink><Link to="/evenement" className="text-muted-foreground">Événements</Link></nav>
      <div className="flex items-center gap-2"><ThemeToggle /><Button asChild variant="outline" className="studio-button hidden h-10 bg-transparent px-3 text-xs sm:inline-flex"><Link to="/client/login"><UserRound size={14} /> Clients</Link></Button><Button asChild className="studio-button h-10 px-3 text-xs"><Link to={staff ? '/admin' : '/admin/login'}><LockKeyhole size={14} /> {staff ? 'Mon espace équipe' : 'Personnel'}</Link></Button><Button variant="ghost" size="icon" className="rounded-xl lg:hidden" aria-expanded={open} aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div>
    </div>{open && <nav aria-label="Navigation mobile" onClick={() => setOpen(false)} className="studio-container flex flex-col gap-4 border-t py-5 text-sm lg:hidden"><Link to="/">Portail de l’application</Link><Link to="/admin/login">Connexion du personnel</Link><Link to="/client/login">Espace client</Link><Link to="/evenement">Code événement</Link><Link to="/studio">Site du studio</Link><a href="/studio#contact">Contacter le studio</a></nav>}</header>
    <main><Outlet /></main>
    <footer className="border-t bg-card/50"><div className="studio-container flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between"><Brand /><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin size={14} className="text-primary" /> {studio.adresse}</p><div className="flex flex-wrap gap-5 text-xs text-muted-foreground"><Link to="/">Accès à l’application</Link><Link to="/confidentialite">Confidentialité</Link><Link to="/studio">Site du studio <ArrowUpRight size={12} className="inline" /></Link></div></div></footer>
  </div>;
}
