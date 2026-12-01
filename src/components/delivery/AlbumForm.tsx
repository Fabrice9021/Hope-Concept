import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { bookingDate, businessError, localDate, selectClass } from '@/lib/bookings';
import { useRefreshDelivery, type DeliveryDirectory } from '@/lib/delivery';
export default function AlbumForm({ directory, event = false, bookingId, onClose }: { directory: DeliveryDirectory; event?: boolean; bookingId?: string; onClose: () => void }) {
  const navigate = useNavigate(), refresh = useRefreshDelivery();
  const [booking, setBooking] = useState(bookingId || directory.bookings[0]?.id || ''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const selected = directory.bookings.find(b => b.id === booking);
  const defaults = useQuery({ queryKey: ['hope-album-default'], queryFn: async () => { const result = await supabase.rpc('hope_album_default_days'); if (result.error) throw result.error; return result.data as number; }, staleTime: 60000 });
  const initialExpiry = localDate(new Date(Date.now() + (!event && selected?.conservation_jours || defaults.data || 90) * 86400000).toISOString());
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); const f = new FormData(e.currentTarget);
    try {
      const result = await supabase.rpc('hope_create_delivery', { p_titre: f.get('titre'), p_expire: f.get('expire') + 'T23:59:59+02:00', p_booking: event ? null : booking, p_event_date: event ? f.get('date') : null, p_lieu: f.get('lieu') || '', p_clients: f.getAll('clients') });
      if (result.error) throw result.error;
      await refresh(); toast.success(event ? 'Événement créé en brouillon.' : 'Album créé en brouillon.'); onClose(); navigate('/admin/' + (event ? 'evenements' : 'albums') + '?album=' + result.data);
    } catch (e) { setError(businessError(e)); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-6"><DialogHeader><DialogTitle>{event ? 'Créer un événement' : 'Préparer une livraison'}</DialogTitle><DialogDescription>{event ? 'Seuls les clients sélectionnés auront accès. Un code invités peut être activé séparément.' : 'Un album privé par réservation. La publication nécessite une prestation réalisée.'}</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={save}><fieldset disabled={busy} className="space-y-4"><div className="space-y-2"><Label htmlFor="album-title">Titre</Label><Input id="album-title" name="titre" maxLength={150} required className="h-11 rounded-xl" /></div>{!event ? <div className="space-y-2"><Label htmlFor="album-booking">Réservation</Label><select id="album-booking" required className={selectClass} value={booking} onChange={e => setBooking(e.target.value)}><option value="">Choisir une prestation</option>{directory.bookings.map(b => <option key={b.id} value={b.id}>{b.client_nom} · {b.service_nom} · {bookingDate(b.date_heure)}</option>)}</select></div> : <><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="event-date">Date</Label><Input id="event-date" type="date" name="date" required className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="event-location">Lieu</Label><Input id="event-location" name="lieu" maxLength={250} className="h-11 rounded-xl" /></div></div><div><p className="mb-3 text-sm font-medium">Clients invités à la galerie privée</p><div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border p-3">{directory.clients.map(c => <label key={c.id} className="flex items-center gap-3 text-sm"><input type="checkbox" name="clients" value={c.id} className="h-4 w-4 accent-[hsl(var(--primary))]" />{c.nom_complet}</label>)}{!directory.clients.length && <p className="text-xs text-muted-foreground">Aucun compte client actif.</p>}</div></div></>}<div className="space-y-2"><Label htmlFor="album-expire">Dernier jour d’accès</Label><Input key={booking + String(defaults.data)} id="album-expire" name="expire" type="date" required min={localDate(new Date().toISOString())} defaultValue={initialExpiry} className="h-11 rounded-xl" /><p className="text-xs leading-6 text-muted-foreground">L’expiration bloque les accès ; elle ne supprime pas les fichiers du studio.</p></div></fieldset>{event && defaults.isError && <div><p role="alert" className="text-sm text-destructive">Durée par défaut indisponible.</p><Button type="button" variant="outline" className="mt-2 rounded-xl" onClick={() => void defaults.refetch()}>Réessayer</Button></div>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy || !event && !booking || event && !defaults.data} className="studio-button w-full">{busy ? 'Création…' : 'Créer le brouillon'}</Button></form></DialogContent></Dialog>;
}
