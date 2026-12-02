import { NavLink, Outlet } from 'react-router-dom';
import { Home, Images, UserRound, Palette } from 'lucide-react';
const tabs = [{ to: '/client', title: 'Accueil', icon: Home }, { to: '/client/albums', title: 'Mes albums', icon: Images }, { to: '/client/profil', title: 'Mon profil', icon: UserRound }, { to: '/client/preferences', title: 'Préférences', icon: Palette }];
export default function ClientLayout() {
  return <div className="min-w-0 pb-20 sm:pb-0">
    <div className="studio-container pt-6">
      <nav aria-label="Navigation espace client" className="hidden w-fit max-w-full flex-wrap gap-1 rounded-2xl border bg-card p-1.5 sm:flex">
        {tabs.map(({ to, title, icon: Icon }) => <NavLink to={to} key={to} end className={({ isActive }) => 'flex min-w-0 flex-auto items-center justify-center gap-2 rounded-xl px-3 py-3 text-center text-sm lg:px-5 ' + (isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted')}><Icon size={16} className="shrink-0" /><span>{title}</span></NavLink>)}
      </nav>
    </div>
    <Outlet />
    <nav aria-label="Navigation mobile espace client" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
      {tabs.map(({ to, title, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => 'flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 px-2 text-center text-[10px] leading-tight ' + (isActive ? 'font-semibold text-primary' : 'text-muted-foreground')}><Icon size={20} className="shrink-0" /><span className="max-w-full">{title}</span></NavLink>)}
    </nav>
  </div>;
}
