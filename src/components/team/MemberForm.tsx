import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { compressPhoto } from '@/lib/equipment';
import { financeSelect } from '@/lib/finance';
import { contractLabels, teamError, useRefreshTeam, type Member, type TeamData } from '@/lib/team';
import TeamPhoto from './TeamPhoto';

export default function MemberForm({ member, data, onClose }: { member?: Member; data: TeamData; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState(member?.photo_url || null);
  const refresh = useRefreshTeam();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) || '').trim();
    const id = member?.id || crypto.randomUUID();
    let uploaded: string | null = null;
    let committed = false;
    try {
      if (file) {
        const blob = await compressPhoto(file);
        uploaded = id + '/' + crypto.randomUUID() + '.jpg';
        const result = await supabase.storage.from('team-photos').upload(uploaded, blob, { contentType: 'image/jpeg' });
        if (result.error) throw result.error;
      }
      const payload = { id, nom_complet: text('nom_complet'), telephone: text('telephone') || null, email: text('email') || null, fonction: text('fonction'), type_contrat: text('type_contrat'), date_entree: text('date_entree'), salaire_base: Number(text('salaire_base')), devise: text('devise'), taux_journalier: Number(text('taux_journalier')), part_associe_pourcent: Number(text('part_associe_pourcent')), profile_id: text('profile_id') || null, photo_url: uploaded || photo, actif: form.get('actif') === 'on', notes: text('notes') || null };
      const result = member ? await supabase.from('team_members').update(payload).eq('id', id).select('id').single() : await supabase.from('team_members').insert(payload).select('id').single();
      if (result.error) throw result.error;
      committed = true;
      if (member?.photo_url && member.photo_url !== payload.photo_url) { const result = await supabase.storage.from('team-photos').remove([member.photo_url]); if (result.error) toast.warning('Portrait enregistré ; l’ancien fichier n’a pas pu être supprimé.'); }
      await refresh(); toast.success('Fiche membre enregistrée.'); onClose();
    } catch (e) { if (uploaded && !committed) await supabase.storage.from('team-photos').remove([uploaded]); setError(teamError(e)); } finally { setBusy(false); }
  }
  const accounts = data.profiles.filter(p => p.actif && p.role !== 'client' && (!data.members.some(m => m.profile_id === p.id && m.id !== member?.id)));
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}><DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto rounded-3xl p-6"><DialogHeader><DialogTitle>{member ? 'Modifier le membre' : 'Ajouter un membre'}</DialogTitle><DialogDescription>Informations privées, contrat et paramètres de rémunération.</DialogDescription></DialogHeader><form onSubmit={save} className="space-y-5"><fieldset disabled={busy} className="space-y-5">
    <div className="flex items-center gap-4"><TeamPhoto path={photo} name={member?.nom_complet || 'Nouveau membre'} /><div className="flex-1"><Label htmlFor="member-photo">Portrait (JPG, PNG, WebP)</Label><Input id="member-photo" className="mt-2 h-auto rounded-xl" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} />{photo && <Button type="button" variant="ghost" className="mt-1 rounded-xl text-xs" onClick={() => { setPhoto(null); setFile(null); }}>Retirer le portrait</Button>}</div></div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="member-name">Nom complet *</Label><Input id="member-name" name="nom_complet" required maxLength={200} defaultValue={member?.nom_complet} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="member-job">Fonction *</Label><Input id="member-job" name="fonction" required maxLength={100} placeholder="Photographe, vidéaste, associé…" defaultValue={member?.fonction} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="member-phone">Téléphone (+243)</Label><Input id="member-phone" name="telephone" type="tel" pattern="\+243[0-9]{9}" placeholder="+243992323239" defaultValue={member?.telephone || ''} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="member-email">Email</Label><Input id="member-email" name="email" type="email" defaultValue={member?.email || ''} className="h-11 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="member-contract">Type de contrat</Label><select id="member-contract" name="type_contrat" className={financeSelect} defaultValue={member?.type_contrat || 'freelance'}>{Object.entries(contractLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="space-y-2"><Label htmlFor="member-date">Date d’entrée *</Label><Input id="member-date" name="date_entree" type="date" required defaultValue={member?.date_entree || new Date().toISOString().slice(0, 10)} className="h-11 rounded-xl" /></div></div>
    <div className="grid gap-4 rounded-2xl border bg-muted/30 p-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="member-currency">Devise du salaire et des avances</Label><select id="member-currency" name="devise" defaultValue={member?.devise || 'USD'} className={financeSelect}><option>USD</option><option>CDF</option></select></div>{[['salaire_base', 'Salaire de base mensuel', member?.salaire_base], ['taux_journalier', 'Taux journalier freelance', member?.taux_journalier], ['part_associe_pourcent', 'Part associé (%)', member?.part_associe_pourcent]].map(([name, label, value]) => <div key={String(name)} className="space-y-2"><Label htmlFor={'member-' + name}>{String(label)}</Label><Input id={'member-' + name} name={String(name)} type="number" min={0} max={name === 'part_associe_pourcent' ? 100 : 999999999} step="0.01" required defaultValue={Number(value || 0)} className="h-11 rounded-xl" /></div>)}</div>
    <p className="text-xs leading-6 text-muted-foreground">Les parts des associés ne sont pas inventées : renseignez votre accord réel. Les avances sont déduites dans leur devise d’origine, sans conversion automatique.</p>
    <div className="space-y-2"><Label htmlFor="member-account">Compte équipe lié (facultatif)</Label><select id="member-account" name="profile_id" className={financeSelect} defaultValue={member?.profile_id || ''}><option value="">Sans compte utilisateur</option>{accounts.map(p => <option value={p.id} key={p.id}>{p.nom_complet || 'Compte ' + p.id.slice(0, 8)} — {p.role}</option>)}</select><p className="text-xs text-muted-foreground">Lier une fiche n’accorde pas de droits de connexion supplémentaires.</p></div>
    <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="actif" defaultChecked={member?.actif ?? true} className="h-4 w-4 accent-primary" /> Membre actif</label><div className="space-y-2"><Label htmlFor="member-notes">Notes privées</Label><Textarea id="member-notes" name="notes" defaultValue={member?.notes || ''} className="rounded-xl" /></div>
  </fieldset>{error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-3 border-t pt-4"><Button type="button" variant="outline" className="studio-button bg-transparent" disabled={busy} onClick={onClose}>Annuler</Button><Button type="submit" className="studio-button" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</Button></div></form></DialogContent></Dialog>;
}
