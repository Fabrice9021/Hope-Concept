import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, MapPin, LockKeyhole, UserRound, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/Brand';
import { useSession } from '@/components/SessionContext';
import { useStudioSettings, studioDefaults } from '@/lib/admin-settings';
import ThemeMenu from '@/components/preferences/ThemeMenu';
import AccountMenu from '@/components/account/AccountMenu';
import Notifications from '@/components/workspace/Notifications';
import { PwaInstallLink } from '@/components/pwa/PwaInstallation';

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { session, profile, recovery } = useSession();
  const location = useLocation();
  const studio = useStudioSettings().data || studioDefaults;
  const active = !!session && !!profile?.actif;
  const staff = active && profile?.role !== 'client';
  if (session && recovery && location.pathname !== '/reset-password') return <Navigate to="/reset-password" replace />;
  return <div className="min-h-dvh"><header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md"><div className="studio-container flex min-h-20 flex-wrap items-center justify-between gap-3 py-3"><Brand /><nav aria-label="Navigation principale" className="hidden items-center gap-1 text-xs lg:flex">{[{ to: '/', label: 'Application' }, { to: '/studio', label: 'Le studio' }, { to: '/evenement', label: 'Événements' }].map(item => <NavLink key={item.to} to={item.to} end className={({ isActive }) => 'rounded-full px-4 py-2.5 ' + (isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted')}>{item.label}</NavLink>)}</nav><div className="flex items-center gap-2">{active && <Notifications />}<ThemeMenu />{active ? <><Button asChild variant="outline" className="hidden h-10 rounded-xl bg-card px-3 text-xs sm:inline-flex"><Link to={staff ? '/admin' : '/client'}>{staff ? 'Mon studio' : 'Mon espace'}</Link></Button><AccountMenu /></> : <><Button asChild variant="outline" className="hidden h-10 rounded-xl bg-card px-3 text-xs sm:inline-flex"><Link to="/client/login"><UserRound size={14} />Clients</Link></Button><Button asChild className="h-10 rounded-xl px-3 text-xs"><Link to="/admin/login"><LockKeyhole size={14} /><span className="hidden min-[400px]:inline">Connexion</span></Link></Button></>}<Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl lg:hidden" aria-expanded={open} aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen(value => !value)}>{open ? <X size={20} /> : <Menu size={20} />}</Button></div></div>{open && <nav aria-label="Navigation mobile" onClick={() => setOpen(false)} className="studio-container grid gap-2 border-t py-4 text-sm"><Link className="rounded-xl p-3 hover:bg-muted" to={active ? staff ? '/admin' : '/client' : '/admin/login'}>{active ? 'Mon espace personnel' : 'Connexion à l’application'}</Link>{!active && <Link className="rounded-xl p-3 hover:bg-muted" to="/client/login">Espace client · connexion PIN</Link>}<Link className="rounded-xl p-3 hover:bg-muted" to="/studio">Découvrir le studio</Link><Link className="rounded-xl p-3 hover:bg-muted" to="/evenement">Accéder à un événement</Link><a className="rounded-xl p-3 hover:bg-muted" href="/studio#contact">Contacter le studio</a></nav>}</header><main><Outlet /></main><footer className="border-t bg-card/50"><div className="studio-container flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between"><Brand /><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin size={14} className="text-primary" />{studio.adresse}</p><div className="flex flex-wrap gap-5 text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">Accès à l’application</Link><Link to="/confidentialite" className="hover:text-primary">Confidentialité</Link><PwaInstallLink /><Link to="/studio" className="hover:text-primary">Site du studio<ArrowUpRight size={12} className="ml-1 inline" /></Link></div></div></footer></div>;
}
