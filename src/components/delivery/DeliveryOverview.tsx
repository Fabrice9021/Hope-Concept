import { Link } from 'react-router-dom';
import { Images, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeliveryData } from '@/lib/delivery';
export default function DeliveryOverview() {
  const query = useDeliveryData();
  const now = Date.now(), albums = query.data?.albums || [];
  return <section className="my-7 rounded-3xl border bg-card p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="flex items-center gap-3 text-lg font-semibold"><Images size={22} className="text-primary" />Livraison & événements</h2><Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/admin/albums">Ouvrir les albums <ArrowUpRight size={15} /></Link></Button></div>{query.isPending ? <p role="status" className="text-sm text-muted-foreground">Chargement des livraisons…</p> : query.isError ? <p role="alert" className="text-sm text-destructive">Indicateurs de livraison indisponibles.</p> : <div className="grid gap-4 sm:grid-cols-3">{[['En préparation', albums.filter(a => a.statut === 'brouillon').length], ['Disponibles', albums.filter(a => a.statut === 'publie' && new Date(a.expire_at).getTime() > now).length], ['Expiration sous 7 jours', albums.filter(a => a.statut === 'publie' && new Date(a.expire_at).getTime() > now && new Date(a.expire_at).getTime() <= now + 7 * 86400000).length]].map(([label,count]) => <div key={label} className="rounded-2xl bg-muted/40 p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-semibold text-primary">{count}</p></div>)}</div>}</section>;
}
