import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import type { Supplier } from '@/lib/equipment';

export default function SuppliersDialog({ open, onClose, suppliers }: { open: boolean; onClose: () => void; suppliers: Supplier[] }) {
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const element = event.currentTarget; const form = new FormData(element); setError('');
    const telephone = String(form.get('telephone') || '').replace(/\s/g, '');
    if (telephone && !/^\+243\d{9}$/.test(telephone)) { setError('Le téléphone doit être au format +243 suivi de 9 chiffres.'); return; }
    const payload = { nom: String(form.get('nom')).trim(), telephone: telephone || null, email: String(form.get('email') || '').trim() || null, adresse: String(form.get('adresse') || '').trim() || null, notes: String(form.get('notes') || '').trim() || null };
    if (!payload.nom) { setError('Le nom du fournisseur est obligatoire.'); return; }
    setBusy(true);
    try { const result = editing ? await supabase.from('suppliers').update(payload).eq('id', editing.id).select('id').single() : await supabase.from('suppliers').insert(payload).select('id').single(); if (result.error) throw result.error; await queryClient.invalidateQueries({ queryKey: ['hope-equipment'] }); toast.success('Fournisseur enregistré.'); setEditing(null); element.reset(); } catch { setError('Impossible d’enregistrer le fournisseur. Réessayez.'); } finally { setBusy(false); }
  }
  async function remove(supplier: Supplier) {
    if (!window.confirm(`Supprimer le fournisseur « ${supplier.nom} » ? Les équipements seront conservés, sans ce fournisseur.`)) return;
    setBusy(true); setError('');
    const { error } = await supabase.from('suppliers').delete().eq('id',supplier.id);
    if (error) setError('Impossible de supprimer ce fournisseur.'); else { setEditing(null); await queryClient.invalidateQueries({ queryKey: ['hope-equipment'] }); toast.success('Fournisseur supprimé.'); }
    setBusy(false);
  }
  return <Dialog open={open} onOpenChange={value => { if (!value && !busy) onClose(); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-2xl p-6"><DialogHeader><DialogTitle>Fournisseurs</DialogTitle><DialogDescription>Coordonnées et suivi des fournisseurs du studio.</DialogDescription></DialogHeader><div className="grid gap-6 md:grid-cols-2"><div><Button variant="outline" className="studio-button mb-4 w-full bg-transparent" onClick={() => { setEditing(null); setError(''); }}><Plus size={16} /> Nouveau fournisseur</Button><div className="space-y-2">{suppliers.length === 0 && <p className="rounded-xl border p-5 text-xs text-muted-foreground">Aucun fournisseur enregistré.</p>}{suppliers.map(s => <div key={s.id} className="flex items-center gap-2 rounded-xl border p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{s.nom}</p><p className="mt-1 text-xs text-muted-foreground">{s.telephone || 'Téléphone à compléter'}</p></div><Button variant="ghost" size="icon" className="rounded-xl" disabled={busy} aria-label={'Modifier ' + s.nom} onClick={() => { setEditing(s); setError(''); }}><Pencil size={15} /></Button><Button variant="ghost" size="icon" className="rounded-xl text-destructive" disabled={busy} aria-label={'Supprimer ' + s.nom} onClick={() => void remove(s)}><Trash2 size={15} /></Button></div>)}</div></div><form key={editing?.id || 'new'} onSubmit={save} className="space-y-4"><h3 className="text-sm font-semibold">{editing ? 'Modifier le fournisseur' : 'Ajouter un fournisseur'}</h3><div className="space-y-2"><Label htmlFor="supplier-name">Nom *</Label><Input id="supplier-name" name="nom" required defaultValue={editing?.nom} className="rounded-xl" /></div><div className="space-y-2"><Label htmlFor="supplier-phone">Téléphone</Label><Input id="supplier-phone" name="telephone" type="tel" placeholder="+243 995 554 915" defaultValue={editing?.telephone || ''} className="rounded-xl" /></div><div className="space-y-2"><Label htmlFor="supplier-email">Email</Label><Input id="supplier-email" name="email" type="email" defaultValue={editing?.email || ''} className="rounded-xl" /></div><div className="space-y-2"><Label htmlFor="supplier-address">Adresse</Label><Input id="supplier-address" name="adresse" defaultValue={editing?.adresse || ''} className="rounded-xl" /></div><div className="space-y-2"><Label htmlFor="supplier-notes">Notes</Label><Textarea id="supplier-notes" name="notes" defaultValue={editing?.notes || ''} className="rounded-xl" /></div>{error && <p role="alert" className="text-xs text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="studio-button w-full">{busy ? 'Enregistrement…' : 'Enregistrer'}</Button></form></div></DialogContent></Dialog>;
}
