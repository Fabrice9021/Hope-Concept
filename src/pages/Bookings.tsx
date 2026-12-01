import { useState } from 'react';
import { Plus, CalendarDays, Bell, MessagesSquare, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { addMonths, format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBusinessData, bookingLabels, bookingEnd, localDate, selectClass, type Booking } from '@/lib/bookings';
import { useDeliveryData } from '@/lib/delivery';
import BookingForm from '@/components/bookings/BookingForm';
import BookingTable from '@/components/bookings/BookingTable';
import BookingCalendar from '@/components/bookings/BookingCalendar';
import BookingPreparation from '@/components/bookings/BookingPreparation';
import CommercialFollowup from '@/components/bookings/CommercialFollowup';
import ServicesPanel from '@/components/bookings/ServicesPanel';
import RequestsPanel from '@/components/bookings/RequestsPanel';
export default function Bookings() {
  const query = useBusinessData(), delivery = useDeliveryData();
  const [edit, setEdit] = useState<Booking | 'new' | null>(null), [date, setDate] = useState<string | undefined>();
  const [preparedId, setPreparedId] = useState<string | null>(null);
  const [status, setStatus] = useState('tous'), [month, setMonth] = useState(localDate(new Date().toISOString()).slice(0, 7));
  if (query.isPending) return <p role="status" className="rounded-2xl border p-8">Chargement des réservations…</p>;
  if (query.isError || !query.data) return <div><p role="alert" className="mb-4 text-destructive">Impossible de charger les réservations.</p><Button className="studio-button" onClick={() => void query.refetch()}>Réessayer</Button></div>;
  const data = query.data, pending = data.requests.filter(r => r.statut === 'nouvelle').length;
  const monthStart = new Date(month + '-01T00:00:00+02:00').getTime();
  const nextMonth = format(addMonths(parseISO(month + '-01'), 1), 'yyyy-MM');
  const monthEnd = new Date(nextMonth + '-01T00:00:00+02:00').getTime();
  const rows = data.bookings.filter(b => (status === 'tous' || b.statut === status) && new Date(b.date_heure).getTime() < monthEnd && new Date(bookingEnd(b)).getTime() > monthStart);
  const displayedMonth = parseISO(month + '-01');
  const prepared = data.bookings.find(b => b.id === preparedId);
  const prepare = (b: Booking) => setPreparedId(b.id);
  return <div className="reveal space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow mb-3 text-primary">HOPE CONCEPT / Planning du studio</p><h1 className="text-3xl font-semibold">Réservations & prestations</h1><p className="mt-3 text-sm text-muted-foreground">Confirmations, préparation, devis imprimables et suivi commercial.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" className="studio-button bg-transparent" disabled={query.isFetching || delivery.isFetching} onClick={() => { void query.refetch(); void delivery.refetch(); }}><RefreshCw size={16} />Actualiser</Button><Button className="studio-button" onClick={() => { setDate(undefined); setEdit('new'); }}><Plus size={16} />Nouvelle réservation</Button></div></header>
    <Tabs defaultValue="planning" className="space-y-6"><div className="overflow-x-auto"><TabsList className="h-auto w-max justify-start gap-2 rounded-2xl bg-muted/50 p-2"><TabsTrigger className="rounded-xl p-3" value="planning"><CalendarDays size={15} className="mr-2" />Calendrier</TabsTrigger><TabsTrigger className="rounded-xl p-3" value="journal">Prestations</TabsTrigger><TabsTrigger className="rounded-xl p-3" value="demandes"><Bell size={15} className="mr-2" />Demandes{pending > 0 && <span className="ml-2 rounded-full bg-primary px-2 text-primary-foreground">{pending}</span>}</TabsTrigger><TabsTrigger className="rounded-xl p-3" value="suivi"><MessagesSquare size={15} className="mr-2" />Suivi & relances</TabsTrigger><TabsTrigger className="rounded-xl p-3" value="services">Services</TabsTrigger></TabsList></div>
      <TabsContent value="planning" className="space-y-4">{delivery.isPending && <p role="status" className="text-xs text-muted-foreground">Chargement des galeries d’événements… Les réservations sont déjà visibles.</p>}{delivery.isError && <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4"><p role="alert" className="text-sm text-destructive">Les galeries d’événements n’ont pas pu être chargées. Le calendrier affiche uniquement les réservations disponibles.</p><Button type="button" variant="link" className="h-auto px-0 text-xs" onClick={() => void delivery.refetch()}>Réessayer</Button></div>}<BookingCalendar data={data} events={delivery.data?.events || []} albums={delivery.data?.albums || []} onEdit={setEdit} onPrepare={prepare} onCreate={d => { setDate(d); setEdit('new'); }} /></TabsContent>
      <TabsContent value="journal" className="space-y-4"><div className="flex flex-wrap gap-3"><div className="flex items-center gap-2"><Button type="button" variant="outline" className="h-11 rounded-xl" aria-label="Mois précédent" onClick={() => setMonth(format(addMonths(displayedMonth, -1), 'yyyy-MM'))}>←</Button><span className="min-w-36 text-center text-sm capitalize">{format(displayedMonth, 'MMMM yyyy', { locale: fr })}</span><Button type="button" variant="outline" className="h-11 rounded-xl" aria-label="Mois suivant" onClick={() => setMonth(format(addMonths(displayedMonth, 1), 'yyyy-MM'))}>→</Button></div><select aria-label="Statut des réservations" className={selectClass + ' max-w-52'} value={status} onChange={e => setStatus(e.target.value)}><option value="tous">Tous les statuts</option>{Object.entries(bookingLabels).map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></div><BookingTable rows={rows} data={data} onEdit={setEdit} /></TabsContent>
      <TabsContent value="demandes"><RequestsPanel data={data} /></TabsContent><TabsContent value="suivi"><CommercialFollowup data={data} onPrepare={prepare} /></TabsContent><TabsContent value="services"><ServicesPanel services={data.services} /></TabsContent>
    </Tabs>
    {edit && <BookingForm booking={edit === 'new' ? undefined : edit} data={data} date={date} onClose={() => setEdit(null)} />}
    {prepared && <BookingPreparation booking={prepared} data={data} onClose={() => setPreparedId(null)} onEdit={setEdit} />}
  </div>;
}
