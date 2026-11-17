import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X, MapPin, LockKeyhole } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/Brand';
import { useSession } from '@/components/SessionContext';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</Button>;
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { session, recovery } = useSession();
  const location = useLocation();
  if (session && recovery && location.pathname !== '/reset-password') return <Navigate to="/reset-password" replace />;
  return <div className="min-h-screen">
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
      <div className="studio-container flex h-[88px] items-center justify-between gap-6">
        <Brand />
        <nav aria-label="Navigation principale" className="hidden items-center gap-7 text-[12px] font-medium lg:flex">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}>Accueil</NavLink>
          <a href="/#services" className="text-muted-foreground hover:text-foreground">Nos services</a>
          <a href="/#studio" className="text-muted-foreground hover:text-foreground">Le studio</a>
          <Link to="/evenement" className="text-muted-foreground hover:text-foreground">Retrouver mes photos</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3"><ThemeToggle /><Button asChild variant="outline" className="studio-button hidden border-border bg-transparent sm:inline-flex"><Link to="/client/login"><LockKeyhole size={14} /> Espace client</Link></Button><Button asChild className="studio-button hidden md:inline-flex"><a href="/#contact">Parlons de votre projet <ArrowUpRight size={16} /></a></Button><Button variant="ghost" size="icon" className="rounded-xl lg:hidden" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div>
      </div>
      {open && <nav className="studio-container flex flex-col gap-4 border-t py-5 text-sm lg:hidden" aria-label="Navigation mobile" onClick={() => setOpen(false)}><Link to="/">Accueil</Link><a href="/#services">Nos services</a><a href="/#studio">Le studio</a><Link to="/evenement">Retrouver mes photos</Link><Link to="/client/login">Espace client</Link><a href="/#contact">Nous contacter</a></nav>}
    </header>
    <main><Outlet /></main>
    <footer className="border-t bg-card/50"><div className="studio-container flex flex-col gap-7 py-9 md:flex-row md:items-center md:justify-between"><Brand /><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin size={14} className="text-primary" /> Lubumbashi, RD Congo</p><div className="flex gap-5 text-xs text-muted-foreground"><Link to="/confidentialite" className="hover:text-foreground">Confidentialité</Link><Link to="/admin/login" className="hover:text-foreground">Accès équipe <ArrowUpRight size={12} className="inline" /></Link></div></div><div className="studio-container border-t py-5 text-[10px] text-muted-foreground">© {new Date().getFullYear()} HOPE CONCEPT. Chaque instant mérite d’être raconté.</div></footer>
  </div>;
}
