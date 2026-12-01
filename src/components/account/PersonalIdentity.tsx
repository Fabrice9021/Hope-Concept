import { useState, type FormEvent } from 'react';
import { Camera, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSession } from '@/components/SessionContext';
import { useAccountDisplay } from '@/lib/account';
import { supabase } from '@/integrations/supabase/client';
import { authErrorMessage } from '@/lib/auth-errors';

export default function PersonalIdentity() {
  const { session, profile } = useSession();
  const display = useAccountDisplay();
  const [name, setName] = useState(display.displayName);
  const [phone, setPhone] = useState(typeof session?.user.user_metadata?.hope_contact_phone === 'string' ? session.user.user_metadata.hope_contact_phone : '');
  const [avatar, setAvatar] = useState<string | null>(display.avatar);
  const [busy, setBusy] = useState(false), [processing, setProcessing] = useState(false), [error, setError] = useState('');
  async function selectPhoto(file?: File) {
    if (!file) return;
    setError(''); setProcessing(true);
    let bitmap: ImageBitmap | undefined;
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error('Choisissez une photo JPG, PNG ou WebP de moins de 5 Mo.');
      bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 160;
      const context = canvas.getContext('2d')!;
      context.fillStyle = '#ffffff'; context.fillRect(0, 0, 160, 160);
      const side = Math.min(bitmap.width, bitmap.height);
      context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 160, 160);
      const image = canvas.toDataURL('image/jpeg', .75);
      if (image.length > 60000) throw new Error('Cette photo est trop détaillée. Choisissez une image plus simple.');
      setAvatar(image);
    } catch (e) { setError(e instanceof Error ? e.message : 'Impossible de lire cette photo.'); } finally { bitmap?.close(); setProcessing(false); }
  }
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await supabase.auth.updateUser({ data: { hope_display_name: name.trim(), hope_contact_phone: phone.trim(), hope_avatar: avatar } });
      if (result.error) throw result.error;
      toast.success('Votre personnalisation a été enregistrée.');
    } catch (e) { setError(authErrorMessage(e)); } finally { setBusy(false); }
  }
  return <form onSubmit={save} className="space-y-6 rounded-3xl border bg-card p-5 sm:p-7"><header><h2 className="text-xl font-semibold">Votre identité personnelle</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Votre photo et votre nom d’affichage sont enregistrés dans votre compte. Ils ne modifient ni votre rôle, ni vos coordonnées métier.</p></header><fieldset disabled={busy || processing} className="space-y-5"><div className="flex flex-wrap items-center gap-5"><Avatar className="h-24 w-24 rounded-3xl"><AvatarImage src={avatar || undefined} alt="Aperçu de votre photo" className="object-cover" /><AvatarFallback className="rounded-3xl bg-primary/10 text-2xl font-semibold text-primary">{display.initials}</AvatarFallback></Avatar><div className="space-y-2"><Label htmlFor="account-photo" className="flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm"><Camera size={17} />{processing ? 'Préparation…' : 'Choisir une photo'}</Label><Input id="account-photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; void selectPhoto(file); }} />{avatar && <Button type="button" variant="ghost" className="rounded-xl text-xs text-muted-foreground" onClick={() => setAvatar(null)}><Trash2 size={14} />Retirer la photo</Button>}<p className="text-xs text-muted-foreground">5 Mo maximum · recadrage carré</p></div></div><div className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="account-name">Nom d’affichage</Label><Input id="account-name" value={name} onChange={e => setName(e.target.value)} required maxLength={100} className="h-12 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="account-phone">Téléphone de contact personnel</Label><Input id="account-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} maxLength={20} pattern="\+?[0-9]{6,15}" placeholder="+243…" className="h-12 rounded-xl" /></div></div><div className="rounded-2xl bg-muted/50 p-4"><p className="text-xs text-muted-foreground">Nom enregistré dans le studio</p><p className="mt-1 text-sm font-semibold">{profile?.nom_complet}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{profile?.role === 'client' ? 'Vos coordonnées client et votre PIN se modifient dans Mon profil.' : 'La modification de votre identité métier et de vos accès reste gérée par l’administrateur.'}</p></div></fieldset>{error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy || processing || !name.trim()} className="studio-button"><Save size={16} />{busy ? 'Enregistrement…' : 'Enregistrer mes informations'}</Button></form>;
}
