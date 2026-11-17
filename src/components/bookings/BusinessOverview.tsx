import { Link } from 'react-router-dom';
import { CalendarDays, Bell, ContactRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBusinessData, bookingDate } from '@/lib/bookings';
export default function BusinessOverview() {
  const query = useBusinessData();
  if (query.isPending) return <p role="status" className="my-6 text-sm text-muted-foreground">Chargement du planning et des clients…</p>;
  if (query.isError || !query.data) return <div className="my-6 rounded-2xl border p-5"><p role="alert" className="text-sm text-destructive">Planning indisponible.</p><Button className="mt-3 rounded-xl" onClick={() => void query.refetch()}>Réessayer</Button></div>;
  const data = query.data, requests = data.requests.filter(r => r.statut === 'nouvelle'), upcoming = data.bookings.filter(b => b.statut === 'confirme' && new Date(b.date_heure) >= new Date()).slice(0, 4);
  return <section className="my-7 grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border bg-card p-6"><h2 className="mb-4 flex items-center gap-3 text-lg font-semibold"><ContactRound className="text-primary" size={22} />Clients & réservations</h2><p className="text-sm">{data.clients.filter(c => c.actif).length} comptes clients actifs</p><p className="mt-3 flex gap-2 text-sm text-primary"><Bell size={17} />{requests.length} nouvelle(s) demande(s) reçue(s)</p><div className="mt-5 flex flex-wrap gap-3"><Button asChild className="studio-button"><Link to="/admin/clients">Clients</Link></Button><Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/admin/reservations">Planning & demandes</Link></Button></div></div><div className="rounded-2xl border bg-card p-6"><h2 className="mb-4 flex items-center gap-3 text-lg font-semibold"><CalendarDays className="text-primary" size={22} />Prochaines prestations</h2>{upcoming.map(b => <p key={b.id} className="border-b py-3 text-xs last:border-0">{bookingDate(b.date_heure)} · {data.clients.find(c => c.id === b.client_id)?.nom_complet}</p>)}{!upcoming.length && <p className="text-sm text-muted-foreground">Aucune prestation confirmée à venir.</p>}</div></section>;
}
