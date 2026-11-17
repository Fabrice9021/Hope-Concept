import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { money, dateLabel, type Equipment } from '@/lib/equipment';
import { financeError, financeSelect, modeOptions, type PaymentMode } from '@/lib/finance';

export default function AcquisitionAction({equipment}:{equipment:Equipment}) {
  const [open,setOpen]=useState(false);const [mode,setMode]=useState<PaymentMode>('especes');const [busy,setBusy]=useState(false);const queryClient=useQueryClient();
  const query=useQuery({queryKey:['hope-acquisition',equipment.id],queryFn:async()=>{const {data,error}=await supabase.from('transactions').select('id').eq('source_type','acquisition').eq('source_id',equipment.id).maybeSingle();if(error)throw error;return data;}});
  async function record(){setBusy(true);try{const {error}=await supabase.rpc('hope_post_acquisition',{p_equipment_id:equipment.id,p_mode:mode});if(error)throw error;await queryClient.invalidateQueries({queryKey:['hope-finance']});await queryClient.invalidateQueries({queryKey:['hope-acquisition',equipment.id]});toast.success('Dépense d’acquisition enregistrée.');setOpen(false);}catch(error){toast.error(financeError(error));}finally{setBusy(false);}}
  if(query.isPending)return <p className="text-[10px] text-muted-foreground">Vérification de l’achat…</p>;
  if(query.isError)return <Button variant="ghost" size="sm" className="rounded-xl text-xs" onClick={()=>void query.refetch()}>Vérifier la comptabilisation</Button>;
  if(query.data)return <p className="text-xs text-primary">Achat comptabilisé</p>;
  return <><Button variant="outline" className="studio-button h-9 bg-transparent px-3 text-xs" disabled={Number(equipment.prix_acquisition)<=0||!equipment.date_acquisition} onClick={()=>setOpen(true)}>Comptabiliser l’achat</Button><AlertDialog open={open} onOpenChange={value=>{if(!busy)setOpen(value);}}><AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl"><AlertDialogHeader><AlertDialogTitle>Enregistrer la dépense d’acquisition ?</AlertDialogTitle><AlertDialogDescription>{equipment.nom} · {money(Number(equipment.prix_acquisition),equipment.devise)} · {dateLabel(equipment.date_acquisition)}. Cette écriture sera liée à l’équipement et protégée contre les doublons.</AlertDialogDescription></AlertDialogHeader><select aria-label="Mode de paiement de l’acquisition" className={financeSelect} value={mode} onChange={e=>setMode(e.target.value as PaymentMode)} disabled={busy}>{modeOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><AlertDialogFooter><AlertDialogCancel disabled={busy} className="rounded-xl">Annuler</AlertDialogCancel><AlertDialogAction className="rounded-xl" disabled={busy} onClick={e=>{e.preventDefault();void record();}}>{busy?'Enregistrement…':'Créer la dépense'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></>;
}
