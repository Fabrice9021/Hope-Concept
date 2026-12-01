import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, Camera, ContactRound, Images } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { useSession } from '@/components/SessionContext';
import { modules } from '@/lib/modules';
import { useBusinessData } from '@/lib/bookings';
import { useEquipmentData } from '@/lib/equipment';
import { useDeliveryData } from '@/lib/delivery';
export default function WorkspaceSearch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen(value => !value); } };
    window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle);
  }, []);
  return <><Button type="button" variant="outline" onClick={() => setOpen(true)} className="h-10 gap-2 rounded-xl bg-card px-3 text-muted-foreground sm:min-w-48 sm:justify-start" aria-label="Rechercher dans mon espace"><Search size={17} /><span className="hidden text-xs sm:block">Rechercher…</span><kbd className="ml-auto hidden rounded-md border bg-muted px-1.5 py-0.5 text-[10px] lg:inline">Ctrl K</kbd></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-xl overflow-hidden rounded-3xl p-0"><DialogTitle className="sr-only">Recherche dans les modules autorisés</DialogTitle><DialogDescription className="sr-only">Recherchez une page, un client, du matériel ou un album accessible à votre compte.</DialogDescription>{open && <SearchResults close={() => setOpen(false)} />}</DialogContent></Dialog></>;
}
function SearchResults({ close }: { close: () => void }) {
  const { profile } = useSession();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const manager = !!profile && ['admin', 'gestionnaire'].includes(profile.role);
  const business = useBusinessData(true, manager), equipment = useEquipmentData(), delivery = useDeliveryData();
  const needle = search.trim().toLocaleLowerCase('fr');
  const matches = (text: string) => text.toLocaleLowerCase('fr').includes(needle);
  const go = (path: string) => { close(); navigate(path); };
  const pages = modules.filter(m => profile && m.roles.includes(profile.role));
  const clients = manager ? (business.data?.clients || []).filter(c => matches(c.nom_complet + ' ' + c.code_client + ' ' + c.telephone)).slice(0, 8) : [];
  const items = (equipment.data?.equipment || []).filter(e => matches(e.nom + ' ' + (e.marque || '') + ' ' + (e.modele || ''))).slice(0, 8);
  const albums = (delivery.data?.albums || []).filter(a => matches(a.titre)).slice(0, 8);
  const loading = equipment.isPending || delivery.isPending || manager && business.isPending;
  const error = equipment.isError || delivery.isError || manager && business.isError;
  return <Command className="rounded-3xl bg-card" shouldFilter={false}><CommandInput value={search} onValueChange={setSearch} placeholder="Nom, code client, équipement, page…" className="h-14 pr-9" /><CommandList className="max-h-[60dvh] p-2"><CommandEmpty>Aucun résultat accessible.</CommandEmpty><CommandGroup heading="Pages & raccourcis">{pages.filter(m => matches(m.title + ' ' + m.description)).map(m => <CommandItem key={m.path} value={'page-' + m.path} className="gap-3 rounded-xl p-3" onSelect={() => go(m.path ? '/admin/' + m.path : '/admin')}><m.icon size={17} className="text-primary" /><span className="flex-1">{m.title}</span><ArrowUpRight size={14} className="text-muted-foreground" /></CommandItem>)}{matches('mon profil apparence préférences sécurité') && <CommandItem value="account" className="rounded-xl p-3" onSelect={() => go('/admin/profil')}>Mon profil & préférences</CommandItem>}</CommandGroup>{clients.length > 0 && <CommandGroup heading="Clients">{clients.map(c => <CommandItem key={c.id} value={c.id} className="gap-3 rounded-xl p-3" onSelect={() => go('/admin/clients/' + c.id)}><ContactRound size={17} className="text-primary" /><span className="flex-1">{c.nom_complet}</span><span className="text-xs text-muted-foreground">{c.code_client}</span></CommandItem>)}</CommandGroup>}{items.length > 0 && <CommandGroup heading="Matériel">{items.map(e => <CommandItem key={e.id} value={e.id} className="gap-3 rounded-xl p-3" onSelect={() => go('/admin/materiel/' + e.id)}><Camera size={17} className="text-primary" />{e.nom}</CommandItem>)}</CommandGroup>}{albums.length > 0 && <CommandGroup heading="Albums">{albums.map(a => <CommandItem key={a.id} value={a.id} className="gap-3 rounded-xl p-3" onSelect={() => go('/admin/' + (a.event_id ? 'evenements' : 'albums') + '?album=' + a.id)}><Images size={17} className="text-primary" />{a.titre}</CommandItem>)}</CommandGroup>}</CommandList>{(loading || error) && <div className="border-t px-4 py-3 text-xs text-muted-foreground">{loading ? 'Chargement des résultats…' : 'Certains résultats sont indisponibles.'}{error && <Button type="button" variant="link" className="ml-2 h-auto p-0 text-xs" onClick={() => { void equipment.refetch(); void delivery.refetch(); if (manager) void business.refetch(); }}>Réessayer</Button>}</div>}<p className="border-t px-4 py-3 text-[11px] text-muted-foreground">Seuls les modules et les données autorisés par votre rôle sont recherchés.</p></Command>;
}
