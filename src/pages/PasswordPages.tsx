import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { authErrorMessage } from '@/lib/auth-errors';
import { useSession } from '@/components/SessionContext';
import { exchangeCallbackCode } from '@/pages/AuthCallback';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault(); setPending(true); setError('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: new URL('/reset-password', window.location.origin).href });
      if (error) throw error;
      setSent(true);
    } catch (error) { setError(authErrorMessage(error)); } finally { setPending(false); }
  }
  return <PasswordCard title="Mot de passe oublié ?">{sent ? <div role="status" className="text-sm leading-7"><CheckCircle2 className="mb-4 text-primary" />Si un compte correspond à cette adresse, vous recevrez un lien pour réinitialiser votre mot de passe.</div> : <form onSubmit={submit} className="space-y-5"><p className="text-sm leading-6 text-muted-foreground">Saisissez votre adresse email professionnelle. Nous vous enverrons un lien sécurisé.</p><div className="space-y-2"><Label htmlFor="reset-email">Adresse email</Label><Input className="h-12 rounded-xl" id="reset-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={pending} className="studio-button w-full" type="submit">{pending ? 'Envoi en cours…' : 'Envoyer le lien'}</Button></form>}<Link to="/admin/login" className="mt-7 block text-center text-xs text-primary">Retour à la connexion</Link></PasswordCard>;
}

export function ResetPassword() {
  const { session, loading, finishRecovery } = useSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { exchangeCallbackCode().then(() => setReady(true)).catch(() => { setError('Ce lien est invalide ou expiré. Demandez un nouveau lien.'); setReady(true); }); }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    if (password !== confirmation) { setError('Les deux mots de passe ne correspondent pas.'); return; }
    setPending(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      finishRecovery();
      navigate('/admin', { replace: true });
    } catch (error) { setError(authErrorMessage(error)); } finally { setPending(false); }
  }
  return <PasswordCard title="Choisir votre mot de passe">{!ready || loading ? <p role="status">Validation du lien…</p> : !session ? <div><p role="alert" className="text-sm leading-6 text-muted-foreground">{error || 'Votre lien a expiré ou aucune session n’a été trouvée.'}</p><Button asChild className="studio-button mt-6"><Link to="/mot-de-passe-oublie">Demander un nouveau lien</Link></Button></div> : <form onSubmit={submit} className="space-y-5"><p className="text-sm text-muted-foreground">Utilisez au moins 8 caractères pour votre mot de passe.</p><div className="space-y-2"><Label htmlFor="new-password">Nouveau mot de passe</Label><Input id="new-password" className="h-12 rounded-xl" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="confirm-password">Confirmer le mot de passe</Label><Input id="confirm-password" className="h-12 rounded-xl" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={e => setConfirmation(e.target.value)} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button className="studio-button w-full" type="submit" disabled={pending}>{pending ? 'Enregistrement…' : 'Enregistrer le mot de passe'}</Button></form>}</PasswordCard>;
}
function PasswordCard({ title, children }: { title: string; children: React.ReactNode }) { return <section className="studio-container py-16"><div className="mx-auto max-w-md rounded-2xl border bg-card p-8"><KeyRound size={30} className="mb-6 text-primary" /><h1 className="mb-7 text-2xl font-semibold tracking-tight">{title}</h1>{children}</div></section>; }
