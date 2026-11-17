import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, Upload, X, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { compressPhoto, stateLabels, type Category, type Equipment, type Supplier, type TeamContact } from '@/lib/equipment';
import EquipmentPhoto from '@/components/equipment/EquipmentPhoto';

export const selectStyle = 'h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring';
function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) { return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>; }

export default function EquipmentForm({ equipment, categories, suppliers, team, onClose, onSaved }: { equipment?: Equipment; categories: Category[]; suppliers: Supplier[]; team: TeamContact[]; onClose: () => void; onSaved: (id: string) => void }) {
  const [category, setCategory] = useState(equipment?.categorie_id || categories[0]?.id || '');
  const [duration, setDuration] = useState(String(equipment?.duree_amortissement_annees || 3));
  const [storedPhotos, setStoredPhotos] = useState(equipment?.photos || []);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [storedReceipt, setStoredReceipt] = useState(equipment?.facture_url || null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  useEffect(() => { const urls = files.map(file => URL.createObjectURL(file)); setPreviews(urls); return () => urls.forEach(url => URL.revokeObjectURL(url)); }, [files]);
  function addFiles(selected: FileList | null) {
    if (!selected) return;
    const added = Array.from(selected);
    if (storedPhotos.length + files.length + added.length > 12) { setError('Vous pouvez joindre jusqu’à 12 photos par équipement.'); return; }
    if (added.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024)) { setError('Photos JPG, PNG ou WebP uniquement, de moins de 20 Mo chacune.'); return; }
    setError(''); setFiles(previous => [...previous, ...added]);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) || '').trim() || null;
    const id = equipment?.id || crypto.randomUUID();
    const price = Number(form.get('prix_acquisition'));
    if (!text('nom') || !category || !Number.isFinite(price) || price < 0 || !Number.isFinite(Number(duration)) || Number(duration) <= 0) { setError('Vérifiez le nom, la catégorie, le prix et la durée d’amortissement.'); return; }
    if (receipt && (!['image/jpeg','image/png','image/webp','application/pdf'].includes(receipt.type) || receipt.size > (receipt.type === 'application/pdf' ? 10 : 20) * 1024 * 1024)) { setError('La facture doit être une image (20 Mo maximum) ou un PDF (10 Mo maximum).'); return; }
    setBusy(true);
    const uploaded: string[] = [];
    let committed = false;
    try {
      const photoPaths = [...storedPhotos];
      for (let index = 0; index < files.length; index++) {
        setProgress(`Compression et envoi de la photo ${index + 1}/${files.length}…`);
        const blob = await compressPhoto(files[index]); const path = `${id}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from('equipment-photos').upload(path, blob, { contentType: 'image/jpeg' }); if (error) throw new Error('Une photo n’a pas pu être envoyée. Réessayez.');
        uploaded.push(path); photoPaths.push(path);
      }
      let facture = storedReceipt;
      if (receipt) {
        setProgress('Envoi du justificatif…');
        const pdf = receipt.type === 'application/pdf'; const blob = pdf ? receipt : await compressPhoto(receipt); const path = `${id}/facture-${crypto.randomUUID()}.${pdf ? 'pdf' : 'jpg'}`;
        const { error } = await supabase.storage.from('equipment-photos').upload(path,blob,{contentType: pdf ? 'application/pdf' : 'image/jpeg'}); if (error) throw new Error('Le justificatif n’a pas pu être envoyé.'); uploaded.push(path); facture = path;
      }
      setProgress('Enregistrement de la fiche…');
      const assignee = text('affectation');
      const payload = { id, nom: text('nom'), categorie_id: category, marque: text('marque'), modele: text('modele'), numero_serie: text('numero_serie'), specifications: text('specifications'), prix_acquisition: price, devise: text('devise'), date_acquisition: text('date_acquisition'), fournisseur_id: text('fournisseur_id'), provenance: text('provenance'), etat: text('etat'), duree_amortissement_annees: Number(duration), localisation: text('localisation'), affecte_a: assignee?.startsWith('profile:') ? assignee.slice(8) : null, affecte_membre_id: assignee?.startsWith('membre:') ? assignee.slice(7) : null, photos: photoPaths, facture_url: facture, observation: text('observation') };
      const result = equipment ? await supabase.from('equipment').update(payload).eq('id',id).select('id').single() : await supabase.from('equipment').insert(payload).select('id').single();
      if (result.error) throw new Error('Impossible d’enregistrer la fiche. Vérifiez vos droits et réessayez.'); committed = true;
      const removed = [...(equipment?.photos || []).filter(path => !photoPaths.includes(path)), ...(equipment?.facture_url && equipment.facture_url !== facture ? [equipment.facture_url] : [])];
      if (removed.length) { const { error } = await supabase.storage.from('equipment-photos').remove(removed); if (error) toast.warning('Fiche enregistrée, mais certains anciens fichiers n’ont pas pu être supprimés du stockage.'); }
      await queryClient.invalidateQueries({queryKey:['hope-equipment']}); await queryClient.invalidateQueries({queryKey:['hope-equipment-history',id]});
      toast.success(equipment ? 'Équipement mis à jour.' : 'Équipement ajouté.'); onSaved(id);
    } catch (error) {
      if (!committed && uploaded.length) { const cleanup = await supabase.storage.from('equipment-photos').remove(uploaded); if (cleanup.error) toast.warning('Des fichiers envoyés n’ont pas pu être nettoyés. Contactez l’administrateur.'); }
      setError(error instanceof Error ? error.message : 'Une erreur est survenue. Réessayez.');
    } finally { setBusy(false); setProgress(''); }
  }
  return <Dialog open onOpenChange={value => { if (!value && !busy) onClose(); }}><DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto rounded-2xl p-5 sm:p-7"><DialogHeader><DialogTitle>{equipment ? 'Modifier l’équipement' : 'Ajouter un équipement'}</DialogTitle><DialogDescription>Informations, valorisation et fichiers privés du patrimoine.</DialogDescription></DialogHeader><form onSubmit={save} className="space-y-7"><fieldset disabled={busy} className="space-y-7 disabled:opacity-70">
    <div className="grid gap-4 sm:grid-cols-2"><Field id="eq-name" label="Nom de l’équipement *"><Input className="h-11 rounded-xl" id="eq-name" name="nom" required defaultValue={equipment?.nom} maxLength={200} /></Field><Field id="eq-category" label="Catégorie *"><select id="eq-category" className={selectStyle} required value={category} onChange={e => { setCategory(e.target.value); const name = categories.find(c => c.id === e.target.value)?.nom; setDuration(name === 'Immobilier' ? '20' : name === 'Mobilier' ? '5' : '3'); }}>{categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></Field><Field id="eq-brand" label="Marque"><Input className="h-11 rounded-xl" id="eq-brand" name="marque" defaultValue={equipment?.marque || ''} /></Field><Field id="eq-model" label="Modèle"><Input className="h-11 rounded-xl" id="eq-model" name="modele" defaultValue={equipment?.modele || ''} /></Field><Field id="eq-serial" label="Numéro de série"><Input className="h-11 rounded-xl" id="eq-serial" name="numero_serie" defaultValue={equipment?.numero_serie || ''} /></Field><Field id="eq-state" label="État"><select id="eq-state" name="etat" className={selectStyle} defaultValue={equipment?.etat || 'bon_etat'}>{Object.entries(stateLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></Field></div>
    <Field id="eq-specs" label="Spécifications techniques"><Textarea id="eq-specs" name="specifications" className="rounded-xl" defaultValue={equipment?.specifications || ''} /></Field>
    <div className="rounded-2xl border bg-muted/30 p-5"><h3 className="mb-4 text-sm font-semibold">Acquisition & amortissement</h3><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Field id="eq-price" label="Prix d’acquisition"><Input id="eq-price" name="prix_acquisition" className="h-11 rounded-xl" type="number" min="0" step="0.01" required defaultValue={equipment?.prix_acquisition ?? 0} /></Field><Field id="eq-currency" label="Devise"><select id="eq-currency" name="devise" className={selectStyle} defaultValue={equipment?.devise || 'USD'}><option value="USD">USD — Dollar américain</option><option value="CDF">CDF — Franc congolais</option></select></Field><Field id="eq-date" label="Date d’acquisition"><Input id="eq-date" name="date_acquisition" className="h-11 rounded-xl" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={equipment?.date_acquisition || ''} /></Field><Field id="eq-origin" label="Provenance"><select id="eq-origin" name="provenance" className={selectStyle} defaultValue={equipment?.provenance || 'neuf'}><option value="neuf">Neuf</option><option value="seconde_main">Seconde main</option></select></Field><Field id="eq-duration" label="Amortissement (années)"><Input id="eq-duration" className="h-11 rounded-xl" type="number" min="0.1" max="100" step="0.1" required value={duration} onChange={e => setDuration(e.target.value)} /></Field><Field id="eq-supplier" label="Fournisseur"><select id="eq-supplier" name="fournisseur_id" className={selectStyle} defaultValue={equipment?.fournisseur_id || ''}><option value="">Non renseigné</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}</select></Field></div><p className="mt-4 text-xs leading-6 text-muted-foreground">3 ans pour le matériel, 5 pour le mobilier, 20 pour l’immobilier. Après enregistrement, l’administrateur peut confirmer la dépense depuis la fiche de l’équipement. Les achats ne sont pas comptabilisés sans confirmation.</p></div>
    <div className="grid gap-4 sm:grid-cols-2"><Field id="eq-location" label="Localisation"><Input id="eq-location" name="localisation" className="h-11 rounded-xl" defaultValue={equipment?.localisation || ''} placeholder="Studio, salle de montage…" /></Field><Field id="eq-assignee" label="Affecté à un membre de l’équipe"><select id="eq-assignee" name="affectation" className={selectStyle} defaultValue={equipment?.affecte_membre_id ? "membre:" + equipment.affecte_membre_id : equipment?.affecte_a ? "profile:" + equipment.affecte_a : ""}><option value="">Non affecté</option>{(equipment?.affecte_membre_id || equipment?.affecte_a) && !team.some(m => m.id === (equipment.affecte_membre_id || equipment.affecte_a)) && <option value={equipment.affecte_membre_id ? "membre:" + equipment.affecte_membre_id : "profile:" + equipment.affecte_a}>Affectation actuelle (membre inactif)</option>}{team.map(m => <option key={m.role + m.id} value={(m.role === "membre" ? "membre:" : "profile:") + m.id}>{m.nom_complet}{m.role === "membre" ? " — Personnel" : " — Compte équipe"}</option>)}</select></Field></div>
    <div><h3 className="mb-3 text-sm font-semibold">Photos ({storedPhotos.length + files.length}/12)</h3><div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-5">{storedPhotos.map(path => <div className="relative" key={path}><EquipmentPhoto path={path} alt="Photo de l’équipement" className="h-24 w-full" /><Button variant="secondary" size="icon" className="absolute right-1 top-1 h-6 w-6 rounded-full" aria-label="Retirer cette photo" onClick={() => setStoredPhotos(previous => previous.filter(p => p !== path))}><X size={12} /></Button></div>)}{previews.map((url,index) => <div key={url} className="relative"><img src={url} alt={'Nouvelle photo ' + (index + 1)} className="h-24 w-full rounded-xl object-cover" /><Button variant="secondary" size="icon" className="absolute right-1 top-1 h-6 w-6 rounded-full" aria-label="Retirer cette nouvelle photo" onClick={() => setFiles(previous => previous.filter((_,i) => i !== index))}><X size={12} /></Button></div>)}</div><div className="flex flex-wrap gap-3"><Label className="flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-xs" htmlFor="eq-photos"><Upload size={16} /> Ajouter des photos<input id="eq-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={e => { addFiles(e.target.files); e.target.value = ''; }} /></Label><Label className="flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-xs" htmlFor="eq-camera"><Camera size={16} /> Prendre une photo<input id="eq-camera" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={e => { addFiles(e.target.files); e.target.value = ''; }} /></Label></div><p className="mt-3 text-xs text-muted-foreground">Compression automatique à 1 600 px avant envoi. JPG, PNG ou WebP, 20 Mo maximum avant compression.</p></div>
    <div><Label htmlFor="eq-receipt">Justificatif / facture</Label>{storedReceipt && <div className="mt-2 flex items-center gap-3 rounded-xl border p-3 text-xs"><FileText size={16} className="text-primary" /><span className="flex-1">Justificatif enregistré</span><Button type="button" variant="ghost" size="sm" onClick={() => setStoredReceipt(null)}>Retirer</Button></div>}<Input id="eq-receipt" className="mt-3 h-auto rounded-xl" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e => setReceipt(e.target.files?.[0] || null)} />{receipt && <p className="mt-2 text-xs text-muted-foreground">Nouveau justificatif : {receipt.name}</p>}</div>
    <Field id="eq-notes" label="Observation"><Textarea id="eq-notes" name="observation" className="rounded-xl" defaultValue={equipment?.observation || ''} /></Field>
  </fieldset>{error && <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}{busy && <p role="status" className="text-sm text-primary">{progress}</p>}<div className="flex flex-wrap justify-end gap-3 border-t pt-5"><Button type="button" variant="outline" disabled={busy} className="studio-button bg-transparent" onClick={onClose}>Annuler</Button><Button type="submit" disabled={busy} className="studio-button">{busy ? 'Enregistrement…' : 'Enregistrer l’équipement'}</Button></div></form></DialogContent></Dialog>;
}
