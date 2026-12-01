import { Link } from 'react-router-dom';
import { LogOut, Palette, ShieldCheck, UserRound, ChevronDown, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useSession } from '@/components/SessionContext';
import { useAccountDisplay } from '@/lib/account';
import { roleLabels } from '@/lib/modules';
import { usePwa } from '@/components/pwa/PwaProvider';
export default function AccountMenu({ expanded = false }: { expanded?: boolean }) {
  const { session, profile, signOut } = useSession();
  const { displayName, avatar, initials } = useAccountDisplay();
  const pwa = usePwa();
  if (!session || !profile?.actif) return null;
  const client = profile.role === 'client';
  const base = client ? '/client/preferences' : '/admin/profil';
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className={'h-auto min-h-11 gap-2 rounded-2xl p-1.5 hover:bg-primary/10 ' + (expanded ? 'w-full justify-start border bg-background/50 p-3' : '')} aria-label="Ouvrir le menu de mon compte"><Avatar className="h-9 w-9 shrink-0 rounded-xl"><AvatarImage src={avatar || undefined} alt="" /><AvatarFallback className="rounded-xl bg-primary/15 text-xs font-semibold text-primary">{initials}</AvatarFallback></Avatar>{expanded && <span className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold">{displayName}</span><span className="block text-xs font-normal text-muted-foreground">{roleLabels[profile.role]}</span></span>}<ChevronDown size={14} className="hidden shrink-0 text-muted-foreground sm:block" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-2xl p-2"><DropdownMenuLabel className="p-3"><span className="block truncate text-sm">{displayName}</span><span className="mt-1 flex items-center gap-1 text-xs font-normal text-muted-foreground"><ShieldCheck size={12} />{roleLabels[profile.role]}</span></DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem asChild className="rounded-xl p-3"><Link to={client ? '/client/profil' : base}><UserRound size={16} className="mr-2" />Mon profil</Link></DropdownMenuItem><DropdownMenuItem asChild className="rounded-xl p-3"><Link to={base + '?tab=appearance'}><Palette size={16} className="mr-2" />Apparence & préférences</Link></DropdownMenuItem><DropdownMenuItem asChild className="rounded-xl p-3"><Link to={client ? '/client/profil' : base + '?tab=security'}><ShieldCheck size={16} className="mr-2" />{client ? 'Sécurité & PIN' : 'Sécurité du compte'}</Link></DropdownMenuItem><DropdownMenuItem className="rounded-xl p-3" onSelect={pwa.openInstall}><Smartphone size={16} className="mr-2" />{pwa.installed ? 'Application & mises à jour' : 'Installer l’application'}</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem className="rounded-xl p-3 text-destructive focus:text-destructive" onSelect={() => void signOut()}><LogOut size={16} className="mr-2" />Se déconnecter</DropdownMenuItem></DropdownMenuContent></DropdownMenu>;
}
