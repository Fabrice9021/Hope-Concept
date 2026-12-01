import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import PasswordInput from '@/components/PasswordInput';
import { useSession } from '@/components/SessionContext';
import { supabase } from '@/integrations/supabase/client';
import { authErrorMessage } from '@/lib/auth-errors';
export default function AccountSecurity() {
  const { session, profile } = useSession();
  const [current, setCurrent] = useState(''), [password, setPassword] = useState(''), [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function save(event: FormEvent) {
    event.preventDefault(); setError('');
    if (password !== confirmation) { setError('Les nouveaux mots de passe ne correspondent pas.'); return; }
    if (password === current) { setError('Choisissez un mot de passe différent de l’actuel.'); return; }
    if (!session?.user.email) return;
    setBusy(true);
    try {
      const check = await supabase.auth.signInWithPassword({ email: session.user.email, password: current });
      if (check.error) throw check.error;
      const result = await supabase.auth.updateUser({ password });
      if (result.error) throw result.error;
      setCurrent(''); setPassword(''); setConfirmation(''); toast.success('Votre mot de passe a été modifié.');
    } catch (e) { setError(authErrorMessage(e)); } finally { setBusy(false); }
  }
  return <div className="space-y-5"><section className="rounded-3xl border bg-card p-5 sm:p-7"><h2 className="flex items-center gap-3 text-xl font-semibold"><ShieldCheck className="text-primary" size={23} />Un compte, des accès protégés</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Votre rôle est attribué par le studio. Les préférences et la photo ne donnent aucun droit supplémentaire. Ne partagez jamais votre mot de passe ou votre PIN.</p></section>{profile?.role === 'client' ? <section className="rounded-3xl border bg-card p-6"><h2 className="text-xl font-semibold">Votre PIN personnel</h2><p className="my-4 text-sm text-muted-foreground">Le changement du PIN nécessite vos 6 chiffres actuels.</p><Button asChild className="studio-button"><Link to="/client/profil"><KeyRound size={16} />Modifier mon PIN</Link></Button></section> : <form onSubmit={save} className="space-y-5 rounded-3xl border bg-card p-5 sm:p-7"><h2 className="flex items-center gap-3 text-xl font-semibold"><KeyRound size={23} className="text-primary" />Changer mon mot de passe</h2><p className="text-sm leading-6 text-muted-foreground">Votre mot de passe actuel est vérifié avant la modification. Utilisez au moins 8 caractères. Ce changement concerne votre compte Supabase, y compris les autres applications qui utilisent ce même compte.</p><fieldset disabled={busy} className="grid gap-5 sm:grid-cols-2"><div className="space-y-2 sm:col-span-2"><Label htmlFor="security-current">Mot de passe actuel</Label><PasswordInput id="security-current" value={current} onChange={e => setCurrent(e.target.value)} required autoComplete="current-password" /></div><div className="space-y-2"><Label htmlFor="security-new">Nouveau mot de passe</Label><PasswordInput id="security-new" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128} autoComplete="new-password" /></div><div className="space-y-2"><Label htmlFor="security-confirm">Confirmer le nouveau mot de passe</Label><PasswordInput id="security-confirm" value={confirmation} onChange={e => setConfirmation(e.target.value)} required minLength={8} maxLength={128} autoComplete="new-password" /></div></fieldset>{error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="studio-button">{busy ? 'Vérification…' : 'Modifier mon mot de passe'}</Button></form>}</div>;
}
