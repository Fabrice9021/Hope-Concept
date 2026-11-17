import { useState, type FormEvent } from 'react';
import { Plus, CalendarCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { financeSelect } from '@/lib/finance';
import { payLabels, teamError, useRefreshTeam, type PayType, type TeamData } from '@/lib/team';
import PayrollTable from './PayrollTable';

export default function PayrollPanel({ data, month, memberId }: { data: TeamData; month: string; memberId?: string }) {
  const [add, setAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('tous');
  const refresh = useRefreshTeam();
  async function generate() {
    setBusy(true);
    try { const result = await supabase.rpc('hope_generate_payroll', { p_month: month + '-01' }); if (result.error) throw result.error; await refresh(); toast.success(result.data + ' salaire(s) créé(s). Les lignes existantes sont conservées.'); } catch (e) { toast.error(teamError(e)); } finally { setBusy(false); }
  }
  const rows = data.remunerations.filter(r => r.periode.startsWith(month) && (!memberId || r.membre_id === memberId) && (status === 'tous' || r.statut === status));
  return <section className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Paie du mois</h2><p className="mt-2 text-xs text-muted-foreground">Les avances déjà payées sont déduites lors du prochain paiement de salaire dans la même devise.</p></div><div className="flex flex-wrap gap-2">{!memberId && <Button className="studio-button" disabled={busy} onClick={() => void generate()}><CalendarCheck size={16} /> Générer les salaires</Button>}<Button variant="outline" className="studio-button bg-transparent" onClick={() => setAdd(true)}><Plus size={16} /> Ajouter une rémunération</Button></div></div><select aria-label="Filtrer les rémunérations par statut" className={financeSelect + ' max-w-xs'} value={status} onChange={e => setStatus(e.target.value)}><option value="tous">Tous les statuts</option><option value="a_payer">À payer</option><option value="paye">Payés</option></select><PayrollTable rows={rows} data={data} />{add && <RemunerationForm data={data} month={month} memberId={memberId} onClose={() => setAdd(false)} />}</section>;
}
function RemunerationForm({ data, month, memberId, onClose }: { data: TeamData; month: string; memberId?: string; onClose: () => void }) {
  const [member, setMember] = useState(memberId || data.members.find(m => m.actif)?.id || '');
  const [currency, setCurrency] = useState(data.members.find(m => m.id === member)?.devise || 'USD');
  const [type, setType] = useState<PayType>('prime');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useRefreshTeam();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try { const result = await supabase.from('remunerations').insert({ membre_id: member, periode: String(form.get('periode')) + '-01', type, montant: Number(form.get('montant')), devise: type === 'avance' ? data.members.find(m => m.id === member)!.devise : currency, motif: String(form.get('motif') || '').trim() }).select('id').single(); if (result.error) throw result.error; await refresh(); toast.success('Rémunération ajoutée.'); onClose(); } catch (e) { setError(teamError(e)); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent className="max-w-md rounded-3xl p-6"><DialogHeader><DialogTitle>Nouvelle rémunération</DialogTitle><DialogDescription>Préparer une ligne sans débiter les finances.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={save}><fieldset disabled={busy} className="space-y-4"><div className="space-y-2"><Label htmlFor="rem-member">Membre</Label><select id="rem-member" required value={member} onChange={e => { setMember(e.target.value); setCurrency(data.members.find(m => m.id === e.target.value)!.devise); }} className={financeSelect}><option value="" disabled>Choisir un membre</option>{data.members.filter(m => m.actif || m.id === memberId).map(m => <option key={m.id} value={m.id}>{m.nom_complet}</option>)}</select></div><div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="rem-type">Type</Label><select id="rem-type" value={type} onChange={e => setType(e.target.value as PayType)} className={financeSelect}>{Object.entries(payLabels).map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></div><div className="space-y-2"><Label htmlFor="rem-period">Période</Label><Input id="rem-period" name="periode" type="month" required defaultValue={month} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="rem-amount">Montant</Label><Input id="rem-amount" name="montant" required type="number" min="0.01" max="999999999" step="0.01" className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="rem-currency">Devise</Label><select id="rem-currency" disabled={type === 'avance'} value={type === 'avance' ? data.members.find(m => m.id === member)?.devise : currency} onChange={e => setCurrency(e.target.value as 'USD' | 'CDF')} className={financeSelect}><option>USD</option><option>CDF</option></select></div></div><div className="space-y-2"><Label htmlFor="rem-reason">Motif</Label><Input id="rem-reason" name="motif" maxLength={500} className="h-11 rounded-xl" /></div></fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={busy || !member} type="submit" className="studio-button w-full">{busy ? 'Enregistrement…' : 'Créer la ligne à payer'}</Button></form></DialogContent></Dialog>;
}
