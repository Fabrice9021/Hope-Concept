import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { dateLabel, money } from '@/lib/equipment';
import { teamError, useRefreshTeam, type Member, type TeamData } from '@/lib/team';
import { useBusinessData, selectClass, bookingDate } from '@/lib/bookings';
import { useDeliveryData } from '@/lib/delivery';

export default function AssignmentsPanel({ member, data }: { member: Member; data: TeamData }) {
  const [add, setAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useRefreshTeam();
  const bookings = useBusinessData();
  const delivery = useDeliveryData();
  const rows = data.assignments.filter(a => a.membre_id === member.id);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try { const result = await supabase.from('assignments').insert({ membre_id: member.id, booking_id: form.get('booking_id') || null, event_id: form.get('event_id') || null, prestation: String(form.get('prestation')).trim(), date: form.get('date'), role: String(form.get('role')).trim(), heures: Number(form.get('heures')), cachet: Number(form.get('cachet')), devise: member.devise }).select('id').single(); if (result.error) throw result.error; await refresh(); setAdd(false); toast.success('Participation enregistrée.'); } catch (e) { setError(teamError(e)); } finally { setBusy(false); }
  }
  async function cachet(id: string) {
    setBusy(true);
    try { const result = await supabase.rpc('hope_assignment_remuneration', { p_id: id }); if (result.error) throw result.error; await refresh(); toast.success('Cachet préparé : ouvrez la paie du mois de la prestation pour le payer.'); } catch (e) { toast.error(teamError(e)); } finally { setBusy(false); }
  }
  return <section className="space-y-4"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="text-lg font-semibold">Participations aux prestations</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">Suivi des heures et cachets. Les participations peuvent être rattachées à une réservation ou un événement. Les cachets suivent le circuit de paie existant.</p></div><Button className="studio-button" onClick={() => { setError(''); setAdd(true); }}>Ajouter une participation</Button></div><div className="space-y-3">{rows.map(a => <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5"><div><h3 className="font-medium">{a.prestation}</h3><p className="mt-2 text-xs text-muted-foreground">{dateLabel(a.date)} · {a.role} · {a.heures} h</p><p className="mt-2 text-sm text-primary">Cachet : {money(Number(a.cachet), a.devise)}</p></div>{a.remuneration_id ? <span className="rounded-full border px-3 py-1 text-xs">{data.remunerations.find(r => r.id === a.remuneration_id)?.statut === 'paye' ? 'Cachet payé' : 'Cachet préparé en paie'}</span> : Number(a.cachet) > 0 && <Button disabled={busy} variant="outline" className="studio-button bg-transparent" onClick={() => void cachet(a.id)}>Préparer le cachet</Button>}</div>)}{!rows.length && <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Aucune participation enregistrée.</p>}</div>
    {add && <Dialog open onOpenChange={open => { if (!open && !busy) setAdd(false); }}><DialogContent className="max-w-md rounded-3xl p-6"><DialogHeader><DialogTitle>Nouvelle participation</DialogTitle><DialogDescription>{member.nom_complet} · Cachet en {member.devise}</DialogDescription></DialogHeader><form onSubmit={save} className="space-y-4"><fieldset disabled={busy} className="space-y-4"><div className="space-y-2"><Label htmlFor="assignment-booking">Réservation liée (facultatif)</Label><select id="assignment-booking" name="booking_id" className={selectClass} defaultValue=""><option value="">Participation indépendante</option>{bookings.data?.bookings.filter(b => b.statut !== "annule").map(b => <option key={b.id} value={b.id}>{bookingDate(b.date_heure)} — {b.service_nom}</option>)}</select></div><div className="space-y-2"><Label htmlFor="assignment-event">Événement lié (facultatif, hors réservation)</Label><select id="assignment-event" name="event_id" className={selectClass} defaultValue=""><option value="">Aucun événement lié</option>{delivery.data?.events.map(e => <option key={e.id} value={e.id}>{e.date} — {e.titre}</option>)}</select><p className="text-xs text-muted-foreground">Choisissez une réservation ou un événement, pas les deux.</p></div><div className="space-y-2"><Label htmlFor="assignment-title">Prestation / événement *</Label><Input id="assignment-title" name="prestation" required maxLength={200} placeholder="Mariage, shooting, montage…" className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="assignment-role">Rôle *</Label><Input id="assignment-role" name="role" required defaultValue={member.fonction} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="assignment-date">Date *</Label><Input id="assignment-date" name="date" required type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="h-11 rounded-xl" /></div><div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="assignment-hours">Heures</Label><Input id="assignment-hours" name="heures" required type="number" min="0" max="9999" step="0.25" defaultValue="0" className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="assignment-fee">Cachet ({member.devise})</Label><Input id="assignment-fee" name="cachet" required type="number" min="0" max="999999999" step="0.01" defaultValue={member.type_contrat === 'freelance' ? member.taux_journalier : 0} className="h-11 rounded-xl" /></div></div></fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="studio-button w-full">{busy ? 'Enregistrement…' : 'Enregistrer'}</Button></form></DialogContent></Dialog>}
  </section>;
}
