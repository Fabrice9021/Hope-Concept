import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ArrowUpRight, CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSession } from '@/components/SessionContext';
import { useBusinessData, bookingDate, useClientProfile } from '@/lib/bookings';
import { useEquipmentData } from '@/lib/equipment';
import { useDeliveryData, expiryDate } from '@/lib/delivery';
type Notice = { id: string; title: string; detail: string; path: string };
export default function Notifications() {
  const { session, profile } = useSession();
  if (!session || !profile?.actif) return null;
  return profile.role === 'client' ? <ClientNotices key={session.user.id} /> : <TeamNotices key={session.user.id} />;
}
function TeamNotices() {
  const { profile } = useSession();
  const manager = !!profile && ['admin', 'gestionnaire'].includes(profile.role);
  const equipment = useEquipmentData(), business = useBusinessData(true, manager), delivery = useDeliveryData();
  const items: Notice[] = [];
  for (const e of equipment.data?.equipment || []) if (['en_panne', 'endommage'].includes(e.etat)) items.push({ id: 'equipment:' + e.id + ':' + e.etat, title: e.nom, detail: e.etat === 'en_panne' ? 'Matériel en panne à suivre' : 'Matériel endommagé à vérifier', path: '/admin/materiel/' + e.id });
  if (manager) {
    for (const r of business.data?.requests || []) if (r.statut === 'nouvelle') items.push({ id: 'request:' + r.id, title: 'Nouvelle demande · ' + r.nom_complet, detail: bookingDate(r.date_heure), path: '/admin/reservations' });
    for (const b of business.data?.bookings || []) if (b.statut === 'confirme' && new Date(b.date_heure).getTime() >= Date.now() && new Date(b.date_heure).getTime() <= Date.now() + 86400000) items.push({ id: 'booking:' + b.id + ':' + b.date_heure, title: 'Prestation dans les prochaines 24 h', detail: b.service_nom + ' · ' + bookingDate(b.date_heure), path: '/admin/reservations' });
  }
  for (const a of delivery.data?.albums || []) if (a.statut === 'publie' && new Date(a.expire_at).getTime() > Date.now() && new Date(a.expire_at).getTime() <= Date.now() + 7 * 86400000) items.push({ id: 'expiry:' + a.id + ':' + a.expire_at, title: a.titre, detail: 'Accès se terminant le ' + expiryDate(a.expire_at), path: '/admin/' + (a.event_id ? 'evenements' : 'albums') + '?album=' + a.id });
  return <NoticeMenu items={items} loading={equipment.isPending || delivery.isPending || manager && business.isPending} error={equipment.isError || delivery.isError || manager && business.isError} retry={() => { void equipment.refetch(); void delivery.refetch(); if (manager) void business.refetch(); }} />;
}
function ClientNotices() {
  const business = useBusinessData(false), client = useClientProfile(true), delivery = useDeliveryData();
  const items: Notice[] = [];
  if (client.data) for (const b of business.data?.bookings || []) if (b.client_id === client.data.id && b.statut === 'confirme' && new Date(b.date_heure).getTime() >= Date.now()) items.push({ id: 'booking:' + b.id + ':' + b.date_heure, title: 'Votre prestation est confirmée', detail: b.service_nom + ' · ' + bookingDate(b.date_heure), path: '/client' });
  for (const a of delivery.data?.albums || []) if (a.statut === 'publie' && new Date(a.expire_at).getTime() > Date.now()) items.push({ id: 'album:' + a.id + ':' + a.published_at, title: a.titre + ' est disponible', detail: 'Vos médias sont accessibles jusqu’au ' + expiryDate(a.expire_at), path: '/client/albums?album=' + a.id });
  return <NoticeMenu items={items} loading={business.isPending || client.isPending || delivery.isPending} error={business.isError || client.isError || delivery.isError} retry={() => { void business.refetch(); void client.refetch(); void delivery.refetch(); }} />;
}
function NoticeMenu({ items, loading, error, retry }: { items: Notice[]; loading: boolean; error: boolean; retry: () => void }) {
  const { session } = useSession();
  const key = 'hope-notices-read:' + session!.user.id;
  const [read, setRead] = useState<string[]>(() => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value.filter(v => typeof v === 'string').slice(-200) : []; } catch { return []; } });
  const [open, setOpen] = useState(false);
  const unread = items.filter(item => !read.includes(item.id)).length;
  function mark(ids: string[]) { const next = [...new Set([...read, ...ids])].slice(-200); setRead(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* L’état lu reste disponible pendant la session. */ } }
  return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button variant="outline" size="icon" className="relative h-10 w-10 rounded-xl bg-card" aria-label={'Notifications, ' + unread + ' non lues'}><Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">{unread > 9 ? '9+' : unread}</span>}</Button></PopoverTrigger><PopoverContent align="end" className="w-[min(380px,calc(100vw-2rem))] rounded-3xl p-0"><div className="flex items-center justify-between gap-3 border-b p-5"><div><h2 className="font-semibold">Votre centre de suivi</h2><p className="mt-1 text-xs text-muted-foreground">Alertes issues des données du studio</p></div><Button type="button" variant="ghost" size="icon" className="rounded-xl" disabled={!unread} aria-label="Tout marquer comme lu" onClick={() => mark(items.map(item => item.id))}><CheckCheck size={18} /></Button></div><div className="max-h-[55dvh] overflow-y-auto p-2">{loading && <p role="status" className="p-4 text-sm text-muted-foreground">Chargement des alertes…</p>}{error && <div className="p-4"><p role="alert" className="text-xs text-destructive">Certaines alertes ne peuvent pas être vérifiées.</p><Button type="button" variant="link" className="h-auto px-0 text-xs" onClick={retry}>Réessayer</Button></div>}{items.slice(0, 30).map(item => <Link key={item.id} to={item.path} onClick={() => { mark([item.id]); setOpen(false); }} className={'flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-muted ' + (!read.includes(item.id) ? 'bg-primary/5' : '')}><span className="mt-1 rounded-xl bg-primary/10 p-2 text-primary"><CalendarClock size={16} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{item.title}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{item.detail}</span></span><ArrowUpRight size={14} className="mt-1 shrink-0 text-muted-foreground" /></Link>)}{!items.length && !loading && !error && <div className="p-7 text-center"><Bell size={28} className="mx-auto mb-3 text-primary" /><p className="text-sm font-semibold">Tout est à jour</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Aucun élément à suivre pour le moment.</p></div>}</div><p className="border-t px-5 py-3 text-[11px] leading-5 text-muted-foreground">L’état lu est conservé sur cet appareil. Aucun email ou message automatique n’est envoyé.</p></PopoverContent></Popover>;
}
