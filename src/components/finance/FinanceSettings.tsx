import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { dateLabel } from '@/lib/equipment';
import { financeError, type FinanceData } from '@/lib/finance';

export default function FinanceSettings({data,canWrite,onClose}:{data:FinanceData;canWrite:boolean;onClose:()=>void}) {
  const [busy,setBusy]=useState(false);const [error,setError]=useState('');const queryClient=useQueryClient();
  async function save(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=new FormData(event.currentTarget);const value=Number(form.get('rate'));if(!Number.isFinite(value)||value<=0){setError('Le taux doit être supérieur à zéro.');return;}setBusy(true);setError('');try{const {error}=await supabase.from('exchange_rates').upsert({date:String(form.get('date')),usd_to_cdf:value},{onConflict:'date'});if(error)throw error;await queryClient.invalidateQueries({queryKey:['hope-finance']});toast.success('Taux de change enregistré.');}catch(error){setError(financeError(error));}finally{setBusy(false);}}
  return <Dialog open onOpenChange={open=>{if(!open&&!busy)onClose();}}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl"><DialogHeader><DialogTitle>Taux USD / CDF</DialogTitle><DialogDescription>Un taux enregistré s’applique à sa date et aux jours suivants, jusqu’au prochain taux. Les écritures passées conservent leur taux d’origine.</DialogDescription></DialogHeader>{canWrite&&<form className="space-y-4 rounded-xl border bg-muted/30 p-4" onSubmit={save}><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="rate-date">Date d’effet</Label><Input id="rate-date" name="date" type="date" required max={new Date().toISOString().slice(0,10)} defaultValue={new Date().toISOString().slice(0,10)} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="rate-value">1 USD = … CDF</Label><Input id="rate-value" name="rate" type="number" min="0.0001" step="0.0001" required placeholder="Renseignez le taux réel" className="h-11 rounded-xl" /></div></div>{error&&<p role="alert" className="text-xs text-destructive">{error}</p>}<Button disabled={busy} className="studio-button" type="submit">{busy?'Enregistrement…':'Enregistrer le taux'}</Button></form>}<div className="space-y-2">{data.rates.length?data.rates.map(rate=><div key={rate.date} className="flex justify-between rounded-xl border p-4 text-xs"><span>{dateLabel(rate.date)}</span><strong>1 USD = {Number(rate.usd_to_cdf).toLocaleString('fr-FR')} CDF</strong></div>):<p className="rounded-xl border p-5 text-sm leading-6 text-muted-foreground">Aucun taux de change n’a été configuré. Les écritures en USD restent disponibles. Les écritures en CDF nécessitent un taux réel à leur date.</p>}</div></DialogContent></Dialog>;
}
