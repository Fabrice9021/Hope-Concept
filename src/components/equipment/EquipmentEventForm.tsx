import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { stateLabels, type Equipment } from '@/lib/equipment';
import { financeError, modeOptions } from '@/lib/finance';
import { selectStyle } from '@/components/equipment/EquipmentForm';

export default function EquipmentEventForm({ equipment, onClose }: { equipment: Equipment; onClose: () => void }) {
  const [type, setType] = useState('reparation');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); const form = new FormData(event.currentTarget);
    try {
      const { error } = await supabase.rpc('hope_add_equipment_event',{p_equipment_id: equipment.id, p_type: type, p_description: String(form.get('description')).trim(), p_cout: Number(form.get('cout') || 0), p_devise: String(form.get('devise')), p_etat: String(form.get('etat') || '') || null, p_mode: String(form.get('mode_paiement') || 'especes')});
      if (error) throw error;
      await queryClient.invalidateQueries({queryKey:['hope-equipment']}); await queryClient.invalidateQueries({queryKey:['hope-equipment-history',equipment.id]}); await queryClient.invalidateQueries({queryKey:['hope-finance']}); toast.success('Événement enregistré ; les réparations payantes sont comptabilisées.'); onClose();
    } catch (error) { setError(financeError(error)); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={value => { if (!value && !busy) onClose(); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl"><DialogHeader><DialogTitle>Ajouter un événement</DialogTitle><DialogDescription>{equipment.nom}</DialogDescription></DialogHeader><form className="space-y-5" onSubmit={save}><fieldset disabled={busy} className="space-y-5"><div className="space-y-2"><Label htmlFor="event-type">Type</Label><select className={selectStyle} id="event-type" value={type} onChange={e => setType(e.target.value)}><option value="reparation">Réparation / entretien</option><option value="panne">Panne</option><option value="autre">Autre événement</option></select></div><div className="space-y-2"><Label htmlFor="event-description">Description *</Label><Textarea id="event-description" name="description" required maxLength={3000} className="rounded-xl" placeholder="Intervention effectuée, incident, déplacement…" /></div><div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="event-cost">Coût</Label><Input id="event-cost" name="cout" type="number" min="0" step="0.01" defaultValue="0" required className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="event-currency">Devise</Label><select id="event-currency" name="devise" className={selectStyle} defaultValue={equipment.devise}><option value="USD">USD</option><option value="CDF">CDF</option></select></div></div><div className="space-y-2"><Label htmlFor="repair-payment">Caisse de paiement de la réparation</Label><select id="repair-payment" name="mode_paiement" className={selectStyle}>{modeOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div><div className="space-y-2"><Label htmlFor="event-state">État après l’événement</Label><select id="event-state" name="etat" className={selectStyle}><option value="">Conserver l’état actuel</option>{Object.entries(stateLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>{type === 'reparation' && <p className="rounded-xl border bg-muted/40 p-4 text-xs leading-6 text-muted-foreground">Une réparation payante crée automatiquement une sortie « Entretien et réparation » dans la caisse choisie. La réparation et la dépense sont enregistrées ensemble, sans doublon.</p>}</fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-3"><Button variant="outline" type="button" disabled={busy} className="studio-button bg-transparent" onClick={onClose}>Annuler</Button><Button disabled={busy} type="submit" className="studio-button">{busy ? 'Enregistrement…' : 'Enregistrer'}</Button></div></form></DialogContent></Dialog>;
}
