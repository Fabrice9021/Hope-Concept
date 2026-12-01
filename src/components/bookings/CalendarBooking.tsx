import { CheckCircle2, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { bookingDate, bookingEnd, bookingTime, bookingLabels, coverageLabels, locationLabels, prestationLabels, localDate, type Booking, type BusinessData } from '@/lib/bookings';
export default function CalendarBooking({ booking: b, day, data, onEdit, onPrepare }: { booking: Booking; day: string; data: BusinessData; onEdit: (booking: Booking) => void; onPrepare: (booking: Booking) => void }) {
  const end = bookingEnd(b);
  const startsToday = localDate(b.date_heure) === day, endsToday = localDate(end) === day;
  const time = startsToday && endsToday ? `${bookingTime(b.date_heure)}–${bookingTime(end)}` : startsToday ? `${bookingTime(b.date_heure)} →` : endsToday ? `→ ${bookingTime(end)}` : 'Toute la journée';
  const confirmed = b.statut === 'confirme';
  const style = confirmed ? 'border-emerald-500/40 bg-emerald-500/10' : b.statut === 'demande' ? 'border-dashed bg-muted/40' : 'border-primary/25 bg-primary/5';
  const client = data.clients.find(c => c.id === b.client_id);
  return <article className={'overflow-hidden rounded-xl border ' + style}>
    <button type="button" className="w-full p-2.5 text-left text-xs leading-5 hover:bg-background/30" title={`${bookingDate(b.date_heure)} → ${bookingDate(end)}`} onClick={() => onEdit(b)}>
      <span className={'mb-1 flex items-center gap-1 text-[10px] font-semibold ' + (confirmed ? 'text-emerald-800 dark:text-emerald-300' : 'text-muted-foreground')}>{confirmed && <CheckCircle2 size={12} />}{confirmed ? 'CONFIRMÉ · À RÉALISER' : bookingLabels[b.statut]}</span>
      <strong className="tabular-nums">{time}</strong>
      <p className="mt-1 truncate font-semibold">{b.type_prestation ? prestationLabels[b.type_prestation] : b.service_nom}</p>
      <p className="truncate">{client?.nom_complet || 'Client'}</p>
      <p className="mt-1 truncate text-[10px] text-muted-foreground">{[b.lieu_type && locationLabels[b.lieu_type], b.couverture && coverageLabels[b.couverture]].filter(Boolean).join(' · ')}</p>
      {b.lieu && <p className="truncate text-[10px] text-muted-foreground">{b.lieu}</p>}
    </button>
    <Button type="button" variant="ghost" size="sm" className="h-7 w-full justify-start gap-1.5 rounded-none border-t border-border/40 px-2.5 text-[10px]" onClick={() => onPrepare(b)}><ClipboardList size={12} />Fiche & devis</Button>
  </article>;
}
