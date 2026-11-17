import { StudioName } from '@/components/Brand';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, CreditCard, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { dateLabel, money } from '@/lib/equipment';
import { financeSelect, modeOptions } from '@/lib/finance';
import { deducted, payLabels, teamError, useRefreshTeam, type Remuneration, type TeamData } from '@/lib/team';

export default function PayrollTable({ rows, data }: { rows: Remuneration[]; data: TeamData }) {
  const [pay, setPay] = useState<Remuneration | null>(null);
  const [print, setPrint] = useState<Remuneration | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState('especes');
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useRefreshTeam();
  const closePrint = useCallback(() => setPrint(null), []);
  const advanceBalance = pay?.type === 'salaire' ? data.remunerations.filter(r => r.membre_id === pay.membre_id && r.type === 'avance' && r.statut === 'paye' && r.devise === pay.devise && r.periode <= pay.periode && r.date_paiement! <= date).reduce((sum, r) => sum + Math.max(0, Number(r.montant) - data.deductions.filter(d => d.avance_id === r.id).reduce((s, d) => s + Number(d.montant), 0)), 0) : 0;
  async function confirm() {
    if (!pay) return;
    setBusy(true); setError('');
    try { const result = await supabase.rpc('hope_pay_remuneration', { p_id: pay.id, p_date: date, p_mode: mode, p_reference: reference || null }); if (result.error) throw result.error; await refresh(); setPay(null); toast.success('Paiement enregistré et finances actualisées.'); } catch (e) { setError(teamError(e)); } finally { setBusy(false); }
  }
  async function remove(row: Remuneration) {
    if (!window.confirm('Supprimer cette rémunération non payée ?')) return;
    setBusy(true);
    try { const result = await supabase.from('remunerations').delete().eq('id', row.id).select('id').single(); if (result.error) throw result.error; await refresh(); toast.success('Ligne supprimée.'); } catch (e) { toast.error(teamError(e)); } finally { setBusy(false); }
  }
  return <><div className="overflow-x-auto rounded-2xl border bg-card"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-muted/40 text-xs text-muted-foreground"><tr>{['Membre / motif', 'Type / période', 'Brut', 'Avances déduites', 'Net versé', 'Statut', 'Actions'].map(h => <th className="p-4 font-medium" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(r => {
    const deduction = deducted(r, data.deductions);
    const linked = data.assignments.some(a => a.remuneration_id === r.id);
    return <tr key={r.id} className="border-b last:border-0"><td className="p-4"><p className="font-medium">{data.members.find(m => m.id === r.membre_id)?.nom_complet}</p><p className="mt-1 max-w-[230px] text-xs text-muted-foreground">{r.motif}</p></td><td className="p-4">{payLabels[r.type]}<p className="mt-1 text-xs text-muted-foreground">{r.periode.slice(5, 7)}/{r.periode.slice(0, 4)}</p></td><td className="whitespace-nowrap p-4">{money(Number(r.montant), r.devise)}</td><td className="whitespace-nowrap p-4">{money(deduction, r.devise)}</td><td className="whitespace-nowrap p-4">{r.statut === 'paye' ? money(Number(r.montant) - deduction, r.devise) : 'Au paiement'}</td><td className="p-4"><span className={'inline-block whitespace-nowrap rounded-full border px-3 py-1 text-xs ' + (r.statut === 'paye' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-primary/30 bg-primary/10 text-primary')}>{r.statut === 'paye' ? 'Payé' : 'À payer'}</span>{r.date_paiement && <p className="mt-2 text-xs text-muted-foreground">{dateLabel(r.date_paiement)}</p>}</td><td className="p-4"><div className="flex gap-2">{r.statut === 'a_payer' && <Button disabled={busy} className="rounded-xl" size="sm" onClick={() => { setError(''); setReference(''); setDate(new Date().toISOString().slice(0, 10)); setPay(r); }}><CreditCard size={14} /> Payer</Button>}{r.statut === 'a_payer' && !linked && <Button disabled={busy} variant="ghost" size="icon" className="h-8 w-8 rounded-xl text-destructive" aria-label="Supprimer la ligne non payée" onClick={() => void remove(r)}><Trash2 size={15} /></Button>}{r.statut === 'paye' && <Button variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => setPrint(r)}><Printer size={14} /> PDF</Button>}</div></td></tr>;
  })}</tbody></table>{!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">Aucune rémunération pour cette sélection.</p>}</div>
  {pay && <Dialog open onOpenChange={open => { if (!open && !busy) setPay(null); }}><DialogContent className="max-w-md rounded-3xl p-6"><DialogHeader><DialogTitle>Confirmer le paiement</DialogTitle><DialogDescription>{data.members.find(m => m.id === pay.membre_id)?.nom_complet} · {payLabels[pay.type]}</DialogDescription></DialogHeader><div className="space-y-4"><div className="space-y-2"><Label htmlFor="pay-date">Date de paiement</Label><Input id="pay-date" type="date" min={pay.periode} max={new Date().toISOString().slice(0, 10)} value={date} onChange={e => setDate(e.target.value)} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="pay-mode">Caisse à débiter</Label><select id="pay-mode" value={mode} onChange={e => setMode(e.target.value)} className={financeSelect}>{modeOptions.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></div><div className="space-y-2"><Label htmlFor="pay-ref">Référence (facultative)</Label><Input id="pay-ref" value={reference} onChange={e => setReference(e.target.value)} className="h-11 rounded-xl" /></div><div className="rounded-2xl border bg-muted/30 p-4 text-sm"><p>Brut : {money(Number(pay.montant), pay.devise)}</p><p className="mt-2">Avances à déduire : {money(Math.min(Number(pay.montant), advanceBalance), pay.devise)}</p><p className="mt-3 font-semibold text-primary">Net estimé : {money(Math.max(0, Number(pay.montant) - advanceBalance), pay.devise)}</p></div><p className="text-xs leading-6 text-muted-foreground">Le serveur confirme le net et crée une seule sortie financière. Un salaire entièrement compensé par des avances ne crée pas de nouvelle sortie. Les avances non absorbées restent à déduire.</p>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={busy || !date} className="studio-button w-full" onClick={() => void confirm()}>{busy ? 'Comptabilisation…' : 'Confirmer le paiement'}</Button></div></DialogContent></Dialog>}
  {print && <Payslip pay={print} data={data} onClose={closePrint} />}</>;
}

function Payslip({ pay, data, onClose }: { pay: Remuneration; data: TeamData; onClose: () => void }) {
  const member = data.members.find(m => m.id === pay.membre_id)!;
  const deductions = data.deductions.filter(d => d.salaire_id === pay.id);
  const net = Number(pay.montant) - deducted(pay, data.deductions);
  useEffect(() => { window.addEventListener('afterprint', onClose); const frame = requestAnimationFrame(() => requestAnimationFrame(() => window.print())); return () => { cancelAnimationFrame(frame); window.removeEventListener('afterprint', onClose); }; }, [onClose]);
  return createPortal(<div id="hope-pay-print" className="hidden bg-white p-8 text-slate-900 print:block"><style>{'@media print { @page { margin: 15mm; } body > *:not(#hope-pay-print) { display:none!important; } #hope-pay-print { display:block!important; color:#162333!important; background:white!important; } }'}</style><h1 className="text-2xl font-bold"><StudioName /></h1><p className="mt-2">Lubumbashi · Fiche de rémunération</p><h2 className="my-7 text-xl font-semibold">{payLabels[pay.type]} · {pay.periode.slice(5, 7)}/{pay.periode.slice(0, 4)}</h2><p className="font-bold">{member.nom_complet}</p><p>{member.fonction} · {contractLabelsForPrint(member.type_contrat)}</p><p>{member.telephone} · {member.email}</p><p className="mt-4 text-xs">Référence : {pay.id}</p><table className="my-8 w-full text-sm"><tbody><tr className="border-b"><td className="py-3">Montant brut</td><td className="text-right">{money(Number(pay.montant), pay.devise)}</td></tr>{deductions.map(d => <tr className="border-b" key={d.id}><td className="py-3">Avance déduite ({data.remunerations.find(r => r.id === d.avance_id)?.periode.slice(0, 7)})</td><td className="text-right">− {money(Number(d.montant), pay.devise)}</td></tr>)}<tr className="border-b font-bold"><td className="py-4">Net versé</td><td className="text-right">{money(net, pay.devise)}</td></tr></tbody></table><p>Payé le {dateLabel(pay.date_paiement)}</p><p className="mt-3">Motif : {pay.motif || '—'}</p><p className="mt-3 text-xs">Écriture financière : {pay.transaction_id || 'Compensation intégrale par les avances déjà versées'}</p><div className="mt-20 flex justify-between"><p>Signature du studio</p><p>Signature du bénéficiaire</p></div></div>, document.body);
}
function contractLabelsForPrint(contract: string) { return { associe: 'Associé', salarie: 'Salarié', freelance: 'Freelance', stagiaire: 'Stagiaire' }[contract] || contract; }
