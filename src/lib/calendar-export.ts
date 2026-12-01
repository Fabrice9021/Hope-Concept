import { bookingEnd, coverageLabels, locationLabels, prestationLabels, type Booking, type BusinessData } from '@/lib/bookings';
import type { StudioEvent } from '@/lib/delivery';
export function bookingsOnDay(bookings: Booking[], day: string) {
  const start = new Date(day + 'T00:00:00+02:00').getTime();
  return bookings.filter(b => b.statut !== 'annule' && new Date(b.date_heure).getTime() < start + 86400000 && new Date(bookingEnd(b)).getTime() > start).sort((a, b) => new Date(a.date_heure).getTime() - new Date(b.date_heure).getTime());
}
function escapeIcs(value: string) { return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,'); }
function utc(value: string) { return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'); }
function fold(line: string) {
  const encoder = new TextEncoder();
  let current = '', bytes = 0; const lines: string[] = [];
  for (const char of line) { const size = encoder.encode(char).length; if (bytes + size > 75) { lines.push(current); current = ' '; bytes = 1; } current += char; bytes += size; }
  lines.push(current); return lines.join('\r\n');
}
export function buildCalendarExport(bookings: Booking[], events: StudioEvent[], data: BusinessData, created = new Date()) {
  const stamp = utc(created.toISOString());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HOPE CONCEPT//Planning//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:HOPE CONCEPT'];
  for (const b of bookings.filter(b => b.statut === 'confirme')) {
    const client = data.clients.find(c => c.id === b.client_id);
    const title = [b.type_prestation ? prestationLabels[b.type_prestation] : b.service_nom, client?.nom_complet].filter(Boolean).join(' — ');
    const detail = ['Réservation confirmée', b.service_nom, b.couverture && coverageLabels[b.couverture], b.lieu_type && locationLabels[b.lieu_type]].filter(Boolean).join(' · ');
    lines.push('BEGIN:VEVENT', 'UID:booking-' + b.id + '@hope-concept', 'DTSTAMP:' + stamp, 'DTSTART:' + utc(b.date_heure), 'DTEND:' + utc(bookingEnd(b)), 'SUMMARY:' + escapeIcs(title), 'DESCRIPTION:' + escapeIcs(detail), 'LOCATION:' + escapeIcs(b.lieu), 'STATUS:CONFIRMED', 'TRANSP:OPAQUE', 'END:VEVENT');
  }
  for (const event of events) {
    const day = event.date.slice(0, 10);
    const end = new Date(new Date(day + 'T00:00:00Z').getTime() + 86400000).toISOString().slice(0, 10);
    lines.push('BEGIN:VEVENT', 'UID:gallery-' + event.id + '@hope-concept', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + day.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + end.replace(/-/g, ''), 'SUMMARY:' + escapeIcs('Galerie — ' + event.titre), 'DESCRIPTION:Événement de livraison uniquement. Ne constitue pas une réservation confirmée et ne bloque pas les ressources.', 'LOCATION:' + escapeIcs(event.lieu), 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR'); return lines.map(fold).join('\r\n') + '\r\n';
}
export function downloadCalendar(bookings: Booking[], events: StudioEvent[], data: BusinessData) {
  const url = URL.createObjectURL(new Blob([buildCalendarExport(bookings, events, data)], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'HOPE-CONCEPT-planning.ics'; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
