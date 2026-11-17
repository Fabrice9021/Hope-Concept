import { NavLink, Outlet } from 'react-router-dom';
import { Home, Images, UserRound } from 'lucide-react';

const tabs = [{ to: '/client', title: 'Accueil', icon: Home }, { to: '/client/albums', title: 'Mes albums', icon: Images }, { to: '/client/profil', title: 'Mon profil', icon: UserRound }];
export default function ClientLayout() {
  return <div className="pb-20 sm:pb-0"><div className="studio-container pt-6"><nav aria-label="Navigation espace client" className="hidden w-fit gap-1 rounded-full border bg-card p-1 sm:flex">{tabs.map(({ to, title, icon: Icon }) => <NavLink to={to} key={to} end className={({ isActive }) => `flex items-center gap-2 rounded-full px-5 py-2.5 text-xs ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}><Icon size={14} />{title}</NavLink>)}</nav></div><Outlet /><nav aria-label="Navigation mobile espace client" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-card pb-[env(safe-area-inset-bottom)] sm:hidden">{tabs.map(({ to, title, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => `flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[10px] ${isActive ? 'text-primary' : 'text-muted-foreground'}`}><Icon size={20} />{title}</NavLink>)}</nav></div>;
}
