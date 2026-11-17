import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { Brand } from '@/components/Brand';
import { ThemeToggle } from '@/components/PublicLayout';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/SessionContext';
import { modules, roleLabels } from '@/lib/modules';

export default function AdminLayout() {
  const { profile, session, signOut, error } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const location = useLocation();
  const visible = modules.filter(item => profile && item.roles.includes(profile.role));
  const current = modules.find(item => item.path ? location.pathname.startsWith('/admin/' + item.path) : location.pathname === '/admin');
  const name = profile?.nom_complet || session?.user.email || 'Membre de l’équipe';
  return <div className="flex min-h-screen bg-background">
    {mobile && <button aria-label="Fermer la navigation" className="fixed inset-0 z-40 bg-[#142333]/80 lg:hidden" onClick={() => setMobile(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-card transition-all lg:sticky lg:top-0 lg:h-screen ${collapsed ? 'lg:w-20' : 'lg:w-64'} ${mobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} w-64`}>
      <div className="flex h-[88px] items-center justify-between gap-1 border-b px-5"><Brand compact={collapsed} /><Button variant="ghost" size="icon" aria-label="Fermer le menu" className="rounded-xl lg:hidden" onClick={() => setMobile(false)}><X size={18} /></Button></div>
      <div className="flex-1 overflow-y-auto px-3 py-7">{!collapsed && <p className="eyebrow mb-4 px-3">Gestion du studio</p>}<nav aria-label="Modules administration" className="space-y-1">{visible.map(({ title, icon: Icon, path, step }) => <NavLink key={path} to={path ? '/admin/' + path : '/admin'} end={!path} title={collapsed ? title : undefined} onClick={() => setMobile(false)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-xs transition-colors ${isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'} ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}><Icon size={18} strokeWidth={1.6} className="shrink-0" />{!collapsed && <><span className="flex-1">{title}</span>{step > 6 ? <span className="text-[8px] text-muted-foreground">À venir</span> : step > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-label="Module opérationnel" />}</>}</NavLink>)}</nav></div>
      <div className="border-t p-3"><Button variant="ghost" onClick={() => setCollapsed(!collapsed)} className="mb-3 hidden w-full justify-start rounded-xl text-xs text-muted-foreground lg:flex">{collapsed ? <ChevronRight size={17} /> : <><ChevronLeft size={17} /> Replier le menu</>}</Button><div className={`flex items-center gap-3 rounded-xl bg-muted p-3 ${collapsed ? 'lg:justify-center' : ''}`}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">{name.slice(0, 1).toUpperCase()}</span>{!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{name}</p><p className="mt-1 text-[9px] text-muted-foreground">{profile && roleLabels[profile.role]}</p></div>}</div><Button variant="ghost" className="mt-2 w-full justify-start rounded-xl text-xs text-muted-foreground" title="Se déconnecter" onClick={() => void signOut()}><LogOut size={16} />{!collapsed && 'Se déconnecter'}</Button></div>
    </aside>
    <div className="min-w-0 flex-1"><header className="flex h-[88px] items-center justify-between gap-4 border-b bg-background/95 px-5 sm:px-8"><div className="flex items-center gap-3"><Button variant="ghost" size="icon" aria-label="Ouvrir le menu" className="rounded-xl lg:hidden" onClick={() => setMobile(true)}><Menu size={19} /></Button><div><p className="eyebrow mb-1">Espace équipe</p><p className="text-sm font-medium">{current?.title || 'Administration'}</p></div></div><div className="flex items-center gap-3"><span className="hidden items-center gap-2 rounded-full border px-3 py-2 text-[10px] text-muted-foreground sm:flex"><ShieldCheck size={13} className="text-primary" /> Accès sécurisé</span><ThemeToggle /><Button asChild variant="outline" className="studio-button h-9 px-3 text-xs"><Link to="/studio">Voir le site <ArrowUpRight size={13} /></Link></Button></div></header>{error && <p role="alert" className="border-b bg-destructive/10 px-8 py-3 text-sm text-destructive">{error}</p>}<main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10"><Outlet /></main></div>
  </div>;
}
