import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { bookingLabels, bookingEnd, businessError, coverageLabels, locationLabels, prestationLabels, localDateInput, overlappingBookings, selectClass, startDate, useRefreshBusiness, type Booking, type BusinessData } from '@/lib/bookings';
import StudioDateTime from './StudioDateTime';

export default function BookingForm({ booking, data, clientId, date, onClose }: { booking?: Booking; data: BusinessData; clientId?: string; date?: string; onClose: () => void }) {
  const [serviceId, setServiceId] = useState(booking?.service_id || data.services.find(s => s.actif)?.id || '');
  const initial = data.services.find(s => s.id === serviceId);
  const [amount, setAmount] = useState(String(booking?.montant_total ?? initial?.prix ?? 0));
  const [currency, setCurrency] = useState(booking?.devise || initial?.devise || 'USD');
  const [begin, setBegin] = useState(booking ? localDateInput(booking.date_heure) : date ? date + 'T09:00' : localDateInput(new Date().toISOString()));
  const [end, setEnd] = useState(booking ? localDateInput(bookingEnd(booking)) : localDateInput(new Date(new Date(startDate(begin)).getTime() + (initial?.duree_minutes || 60) * 60000).toISOString()));
  const [status, setStatus] = useState(booking?.statut || 'demande');
  const [location, setLocation] = useState<NonNullable<Booking['lieu_type']>>(booking?.lieu_type || 'studio');
  const [coverage, setCoverage] = useState<NonNullable<Booking['couverture']>>(booking?.couverture || 'photo');
  const [prestation, setPrestation] = useState<NonNullable<Booking['type_prestation']>>(booking?.type_prestation || 'seance');
  const [members, setMembers] = useState(booking?.membres || []), [equipment, setEquipment] = useState(booking?.materiel || []);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const refresh = useRefreshBusiness();
  const startIso = startDate(begin), endIso = startDate(end);
  const duration = (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000;
  const validPeriod = duration >= 15 && duration <= 10080;
  const overlaps = validPeriod ? overlappingBookings(data.bookings, startIso, endIso, booking?.id) : [];
  const occupiedMembers = new Set(overlaps.flatMap(b => b.membres)), occupiedEquipment = new Set(overlaps.flatMap(b => b.materiel));
  const usableEquipment = data.equipment.filter(e => !['hors_usage', 'declasse', 'en_panne'].includes(e.etat));
  const conflict = members.some(id => occupiedMembers.has(id) || !data.members.some(m => m.id === id)) || equipment.some(id => occupiedEquipment.has(id) || !usableEquipment.some(e => e.id === id));
  const requiresCapacity = !['demande', 'annule'].includes(status);
  const capacityError = requiresCapacity && (!members.length || !equipment.length || conflict);
  function changeStart(next: string) {
    setBegin(next);
    if (duration > 0) setEnd(localDateInput(new Date(new Date(startDate(next)).getTime() + duration * 60000).toISOString()));
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (!validPeriod) { setError('La fin doit suivre le début, pour une durée de 15 minutes à 7 jours.'); return; }
    if (capacityError) { setError('Pour confirmer, assignez au moins un membre et un équipement disponibles sur toute la période.'); return; }
    setBusy(true); const form = new FormData(event.currentTarget);
    try {
      const payload = { client_id: form.get('client_id'), service_id: serviceId, date_heure: startIso, duree_minutes: duration, lieu: String(form.get('lieu') || '').trim(), lieu_type: location, couverture: coverage, type_prestation: prestation, montant_total: Number(amount), devise: currency, statut: status, membres: members, materiel: equipment, notes: String(form.get('notes') || '').trim() };
      const result = booking ? await supabase.from('hope_bookings').update(payload).eq('id', booking.id).select('id').single() : await supabase.from('hope_bookings').insert(payload).select('id').single();
      if (result.error) throw result.error;
      await refresh(); toast.success('Réservation enregistrée.'); onClose();
    } catch (e) { setError(businessError(e)); } finally { setBusy(false); }
  }
  const switchId = (ids: string[], id: string) => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}>
    <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto rounded-3xl p-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:p-6">
      <DialogHeader><DialogTitle>{booking ? 'Modifier la réservation' : 'Nouvelle réservation'}</DialogTitle><DialogDescription>Studio ou extérieur, sur un ou plusieurs jours. Horaires de Lubumbashi (UTC+2).</DialogDescription></DialogHeader>
      <form onSubmit={save} className="space-y-5"><fieldset disabled={busy} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="b-client">Client *</Label><select id="b-client" name="client_id" required className={selectClass} defaultValue={booking?.client_id || clientId || ''}><option value="" disabled>Choisir un client</option>{data.clients.filter(c => c.actif || c.id === booking?.client_id).map(c => <option key={c.id} value={c.id} disabled={!!booking?.acompte && c.id !== booking.client_id}>{c.nom_complet} — {c.code_client}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="b-service">Service / tarif *</Label><select id="b-service" required disabled={!!booking?.acompte} className={selectClass} value={serviceId} onChange={e => { const selected = data.services.find(s => s.id === e.target.value)!; setServiceId(selected.id); setAmount(String(selected.prix)); setEnd(localDateInput(new Date(new Date(startIso).getTime() + selected.duree_minutes * 60000).toISOString())); setCurrency(selected.devise); }}>{data.services.filter(s => s.actif || s.id === booking?.service_id).map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}</select>{!!booking?.acompte && <p className="text-xs text-muted-foreground">Le client, le service et la devise sont protégés après un paiement.</p>}</div>
          <div className="space-y-2"><Label htmlFor="b-location-type">Lieu de couverture</Label><select id="b-location-type" className={selectClass} value={location} onChange={e => setLocation(e.target.value as typeof location)}>{Object.entries(locationLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="b-coverage">Couverture</Label><select id="b-coverage" className={selectClass} value={coverage} onChange={e => setCoverage(e.target.value as typeof coverage)}>{Object.entries(coverageLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="b-prestation">Type de prestation</Label><select id="b-prestation" className={selectClass} value={prestation} onChange={e => setPrestation(e.target.value as typeof prestation)}>{Object.entries(prestationLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="b-location">{location === 'exterieur' ? 'Adresse de l’événement *' : 'Salle / lieu'}</Label><Input id="b-location" name="lieu" required={location === 'exterieur'} maxLength={300} defaultValue={booking?.lieu} className="h-11 rounded-xl" /></div>
          <StudioDateTime id="b-start" label="Début *" value={begin} onChange={changeStart} />
          <StudioDateTime id="b-end" label="Fin *" value={end} onChange={setEnd} />
          <p className={'text-xs sm:col-span-2 ' + (validPeriod ? 'text-muted-foreground' : 'text-destructive')}>{validPeriod ? `Durée de couverture : ${Math.floor(duration / 1440)} jour(s), ${Math.floor(duration % 1440 / 60)} h ${duration % 60} min. Toutes les ressources restent réservées du début à la fin.` : 'Choisissez une période de 15 minutes à 7 jours, avec une fin après le début.'}</p>
          <div className="space-y-2"><Label htmlFor="b-status">Statut</Label><select id="b-status" className={selectClass} value={status} onChange={e => setStatus(e.target.value as typeof status)}>{Object.entries(bookingLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="b-amount">Total *</Label><Input id="b-amount" type="number" min={booking?.acompte || 0} max="999999999" step="0.01" required className="h-11 rounded-xl" value={amount} onChange={e => setAmount(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="b-currency">Devise du contrat et des paiements</Label><select id="b-currency" value={currency} onChange={e => setCurrency(e.target.value as 'USD' | 'CDF')} disabled={!!booking?.acompte} className={selectClass}><option>USD</option><option>CDF</option></select></div>
        </div>
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 text-xs leading-5">
          <p className="font-semibold">Capacité disponible sur toute la période</p>
          <p>{data.members.filter(m => !occupiedMembers.has(m.id)).length} membre(s) · {usableEquipment.filter(e => !occupiedEquipment.has(e.id)).length} équipement(s).</p>
          <p className="mt-1 text-muted-foreground">Assignez les équipes et le matériel adaptés à la couverture {coverageLabels[coverage].toLowerCase()}. Les demandes ne bloquent pas les ressources ; le contrôle final est effectué en base à la confirmation.</p>
          {conflict && <><p role="alert" className="mt-2 text-destructive">Une ressource sélectionnée est occupée ou indisponible. Décochez-la ou changez de période.</p><Button type="button" variant="outline" size="sm" className="mt-2 rounded-xl bg-transparent" onClick={() => { setMembers(members.filter(id => !occupiedMembers.has(id) && data.members.some(m => m.id === id))); setEquipment(equipment.filter(id => !occupiedEquipment.has(id) && usableEquipment.some(e => e.id === id))); }}>Retirer les ressources indisponibles</Button></>}
          {capacityError && <p className="mt-2 text-destructive">Confirmation impossible sans au moins un membre et un équipement libres.</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border p-4"><p className="mb-3 text-sm font-semibold">Membres assignés</p><div className="max-h-40 space-y-2 overflow-y-auto">{data.members.map(m => <label key={m.id} className="flex items-start gap-2 text-xs"><input type="checkbox" checked={members.includes(m.id)} disabled={occupiedMembers.has(m.id) && !members.includes(m.id)} onChange={() => setMembers(switchId(members, m.id))} className="mt-0.5 accent-primary" /><span>{m.nom_complet}{occupiedMembers.has(m.id) && <span className="block text-destructive">Déjà réservé</span>}</span></label>)}{!data.members.length && <p className="text-xs text-muted-foreground">Ajoutez d’abord les membres dans Capital humain.</p>}</div></div>
          <div className="rounded-2xl border p-4"><p className="mb-3 text-sm font-semibold">Matériel réservé</p><div className="max-h-40 space-y-2 overflow-y-auto">{data.equipment.filter(e => usableEquipment.includes(e) || equipment.includes(e.id)).map(e => { const unavailable = occupiedEquipment.has(e.id) || !usableEquipment.includes(e); return <label key={e.id} className="flex items-start gap-2 text-xs"><input type="checkbox" checked={equipment.includes(e.id)} disabled={unavailable && !equipment.includes(e.id)} onChange={() => setEquipment(switchId(equipment, e.id))} className="mt-0.5 accent-primary" /><span>{e.nom}{unavailable && <span className="block text-destructive">Indisponible sur cette période</span>}</span></label>; })}{!data.equipment.length && <p className="text-xs text-muted-foreground">Ajoutez le matériel pour pouvoir confirmer.</p>}</div></div>
        </div>
        <div className="space-y-2"><Label htmlFor="b-notes">Notes partagées avec le client</Label><Textarea id="b-notes" name="notes" defaultValue={booking?.notes} className="rounded-xl" /></div>
      </fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" className="studio-button w-full" disabled={busy || !serviceId || !validPeriod || capacityError}>{busy ? 'Enregistrement…' : 'Enregistrer la réservation'}</Button></form>
    </DialogContent>
  </Dialog>;
}
