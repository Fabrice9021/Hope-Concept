import { useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { logoUrl, useRefreshAdmin, type StudioSettings } from '@/lib/admin-settings';
import { businessError } from '@/lib/bookings';
export default function StudioIdentity({ studio }: { studio: StudioSettings }) {
  const refresh = useRefreshAdmin(), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); const f = new FormData(e.currentTarget);
    let uploaded: string | null = null;
    let committed = false;
    try {
      const file = f.get('logo') as File;
      const originText = String(f.get('app_origin') || '').trim();
      let appOrigin: string | null = null;
      if (originText) { const url = new URL(originText); if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new Error('Origine HTTPS sans chemin, paramètres ni identifiants requise.'); appOrigin = url.origin; }
      let path = f.get('remove_logo') ? null : studio.logo_path;
      if (file.size) {
        const extensions: Record<string,string> = { 'image/jpeg':'jpg','image/png':'png','image/webp':'webp' };
        if (!extensions[file.type] || file.size>2097152) throw new Error('Logo PNG, JPEG ou WebP, 2 Mo maximum.');
        const bitmap = await createImageBitmap(file); const valid = bitmap.width<=4096 && bitmap.height<=4096; bitmap.close(); if (!valid) throw new Error('Logo de 4096 pixels maximum par côté.');
        uploaded = crypto.randomUUID()+'.'+extensions[file.type];
        const result = await supabase.storage.from('hope-brand').upload(uploaded,file,{contentType:file.type}); if (result.error) throw result.error; path=uploaded;
      }
      const result = await supabase.from('hope_studio_settings').update({ nom:String(f.get('nom')).trim(),slogan:String(f.get('slogan')).trim(),email:String(f.get('email')).trim(),telephone:String(f.get('telephone')).trim(),adresse:String(f.get('adresse')).trim(),logo_path:path,app_origin:appOrigin,updated_at:new Date().toISOString() }).eq('id',true).select('id');
      if (result.error) throw result.error; if (!result.data.length) throw new Error('Enregistrement refusé.');
      committed = true;
      if (studio.logo_path && studio.logo_path!==path) { const removed=await supabase.storage.from('hope-brand').remove([studio.logo_path]); if (removed.error) toast.warning('Identité enregistrée ; ancien logo non supprimé du stockage.'); }
      await refresh(); toast.success('Identité du studio mise à jour.');
    } catch (e) { if (uploaded && !committed) await supabase.storage.from('hope-brand').remove([uploaded]); setError(businessError(e)); } finally { setBusy(false); }
  }
  return <form key={JSON.stringify(studio)} onSubmit={save} className="space-y-5 rounded-3xl border bg-card p-6"><div className="flex items-center gap-4">{studio.logo_path ? <img src={logoUrl(studio.logo_path)!} alt="Logo actuel" className="h-20 w-20 rounded-2xl border bg-white object-contain p-2" /> : <Camera size={40} className="text-primary" />}<div><h2 className="text-xl font-semibold">Identité & coordonnées</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">Informations publiques : navigation, vitrine, contact et documents QR.</p></div></div><fieldset disabled={busy} className="grid gap-5 sm:grid-cols-2">{[['nom','Nom du studio',100],['slogan','Signature',150],['email','Email public',200],['telephone','Téléphone / WhatsApp',16],['adresse','Adresse publique',300],['app_origin','Origine définitive de l’application (HTTPS, facultatif)',300]].map(([name,label,max]) => <div key={name} className={'space-y-2 '+(name==='adresse'?'sm:col-span-2':'')}><Label htmlFor={'studio-'+name}>{label}</Label><Input id={'studio-'+name} name={String(name)} type={name==='email'?'email':name==='app_origin'?'url':'text'} required={name!=='slogan'&&name!=='app_origin'} maxLength={Number(max)} pattern={name==='telephone'?'\\+[0-9]{8,15}':undefined} defaultValue={String(studio[name as keyof StudioSettings] || '')} className="h-11 rounded-xl" /></div>)}<div className="space-y-2 sm:col-span-2"><Label htmlFor="studio-logo">Logo public · PNG/JPEG/WebP, 2 Mo maximum</Label><Input id="studio-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="h-auto rounded-xl py-3" />{studio.logo_path && <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="remove_logo" />Retirer le logo actuel</label>}</div></fieldset><p className="text-xs leading-6 text-muted-foreground">Sans origine de production, les QR utilisent l’adresse actuelle du navigateur. Configurez votre adresse définitive avant toute impression destinée aux clients : un QR imprimé avec une adresse de prévisualisation ne suivra pas automatiquement un changement de domaine.</p>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="studio-button"><Save size={16} />{busy?'Enregistrement…':'Enregistrer l’identité'}</Button></form>;
}
