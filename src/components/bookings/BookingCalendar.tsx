import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { addDays, addMonths, format, parseISO, startOfMonth, startOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { bookingDate, bookingEnd, bookingTime, localDate, bookingLabels, coverageLabels, locationLabels, type Booking, type BusinessData } from '@/lib/bookings';

const todayAtStudio = () => parseISO(localDate(new Date().toISOString()));
export default function BookingCalendar({ data, onEdit, onCreate }: { data: BusinessData; onEdit: (booking: Booking) => void; onCreate: (date: string) => void }) {
  const [date, setDate] = useState(todayAtStudio), [view, setView] = useState<'mois' | 'semaine'>('mois');
  const first = startOfWeek(view === 'mois' ? startOfMonth(date) : date, { weekStartsOn: 1 });
  const days = Array.from({ length: view === 'mois' ? 42 : 7 }, (_, i) => addDays(first, i));
  const today = localDate(new Date().toISOString());
  const heading = view === 'mois' ? format(date, 'MMMM yyyy', { locale: fr }) : `${format(first, 'dd/MM/yyyy')} — ${format(addDays(first, 6), 'dd/MM/yyyy')}`;
  function rowsFor(day: Date) {
    const start = new Date(format(day, 'yyyy-MM-dd') + 'T00:00:00+02:00').getTime();
    return data.bookings.filter(b => b.statut !== 'annule' && new Date(b.date_heure).getTime() < start + 86400000 && new Date(bookingEnd(b)).getTime() > start).sort((a, b) => a.date_heure.localeCompare(b.date_heure));
  }
  function event(b: Booking, key: string) {
    const ends = bookingEnd(b);
    const beginsToday = localDate(b.date_heure) === key, endsToday = localDate(ends) === key;
    const time = beginsToday && endsToday ? `${bookingTime(b.date_heure)}–${bookingTime(ends)}` : beginsToday ? `${bookingTime(b.date_heure)} →` : endsToday ? `→ ${bookingTime(ends)}` : 'Toute la journée';
    return <button key={b.id} type="button" title={`${bookingDate(b.date_heure)} → ${bookingDate(ends)}`} className={'w-full rounded-lg border p-2 text-left text-xs leading-4 hover:border-primary ' + (b.statut === 'demande' ? 'border-border bg-muted/50' : 'border-primary/25 bg-primary/10')} onClick={() => onEdit(b)}>
      <strong className="tabular-nums">{time}</strong>
      <p className="mt-1 truncate font-medium">{data.clients.find(c => c.id === b.client_id)?.nom_complet}</p>
      <p className="truncate text-muted-foreground">{b.service_nom}</p>
      {(b.lieu_type || b.couverture) && <p className="mt-1 text-muted-foreground">{b.lieu_type && locationLabels[b.lieu_type]}{b.couverture && ' · ' + coverageLabels[b.couverture]}</p>}
      <span className="mt-1 block text-primary">{bookingLabels[b.statut]}</span>
    </button>;
  }
  return <section className="rounded-2xl border bg-card p-4 sm:p-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold capitalize">{heading}</h2>
      <div className="flex gap-2"><Button size="icon" variant="outline" className="rounded-xl" aria-label="Période précédente" onClick={() => setDate(view === 'mois' ? addMonths(date, -1) : addDays(date, -7))}><ChevronLeft size={17} /></Button><Button variant="outline" className="rounded-xl" onClick={() => setDate(todayAtStudio())}>Aujourd’hui</Button><Button size="icon" variant="outline" className="rounded-xl" aria-label="Période suivante" onClick={() => setDate(view === 'mois' ? addMonths(date, 1) : addDays(date, 7))}><ChevronRight size={17} /></Button></div>
      <div className="flex gap-2"><Button className="rounded-xl" variant={view === 'mois' ? 'default' : 'outline'} onClick={() => setView('mois')}>Mois</Button><Button className="rounded-xl" variant={view === 'semaine' ? 'default' : 'outline'} onClick={() => setView('semaine')}>Semaine</Button></div>
    </div>
    <p className="mb-4 text-xs leading-5 text-muted-foreground">JJ/MM/AAAA · horaires 24 h · Lubumbashi (UTC+2). Les prestations sur plusieurs jours apparaissent chaque jour couvert. Les demandes ne bloquent pas les ressources.</p>
    <div className="space-y-3 md:hidden">{days.filter(day => view === 'semaine' || day.getMonth() === date.getMonth()).map(day => { const key = format(day, 'yyyy-MM-dd'); const rows = rowsFor(day); return <div key={key} className={'rounded-xl border p-3 ' + (key === today ? 'border-primary/50 bg-primary/5' : '')}><div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-medium capitalize">{format(day, 'EEEE dd/MM/yyyy', { locale: fr })}</h3><Button size="icon" variant="ghost" className="h-8 w-8 rounded-xl text-primary" aria-label={'Réserver le ' + format(day, 'dd/MM/yyyy')} onClick={() => onCreate(key)}><Plus size={16} /></Button></div><div className="space-y-2">{rows.map(b => event(b, key))}{!rows.length && <p className="text-xs text-muted-foreground">Aucune prestation.</p>}</div></div>; })}</div>
    <div className="hidden overflow-x-auto md:block"><div className="grid min-w-[700px] grid-cols-7 gap-px overflow-hidden rounded-xl border bg-border">
      {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => <div key={day} className="bg-muted p-3 text-center text-xs font-medium">{day}</div>)}
      {days.map(day => { const key = format(day, 'yyyy-MM-dd'); return <div key={key} className={'min-h-32 p-2 ' + (key === today ? 'bg-accent' : 'bg-card') + (view === 'mois' && day.getMonth() !== date.getMonth() ? ' opacity-60' : '')}><div className="mb-2 flex items-center justify-between text-xs"><span className={key === today ? 'font-bold text-primary' : ''}>{format(day, 'dd/MM')}</span><Button size="icon" variant="ghost" className="h-6 w-6 rounded-md text-primary" aria-label={'Réserver le ' + format(day, 'dd/MM/yyyy')} onClick={() => onCreate(key)}><Plus size={13} /></Button></div><div className="space-y-2">{rowsFor(day).map(b => event(b, key))}</div></div>; })}
    </div></div>
  </section>;
}
