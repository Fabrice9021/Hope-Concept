import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LoaderCircle, ShieldCheck } from 'lucide-react';
import { useSession } from '@/components/SessionContext';
import { AccessGuard } from '@/components/AccessGuard';
import TeamLoginForm from '@/components/TeamLoginForm';

export default function Login() {
  const { session, loading, recovery } = useSession();
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, []);
  const requested = location.state?.returnTo;
  const destination = typeof requested === 'string' && /^\/admin\/materiel\/[a-f0-9-]{36}$/i.test(requested) ? requested : '/admin';
  if (loading) return <div role="status" className="flex min-h-[70vh] items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle className="animate-spin text-primary" size={20} /> Vérification de votre connexion…</div>;
  if (recovery && session) return <Navigate to="/reset-password" replace />;
  if (session) return <AccessGuard roles={['admin', 'gestionnaire', 'photographe']}><Navigate to={destination} replace /></AccessGuard>;
  return <section aria-labelledby="login-title" className="studio-container flex min-h-[calc(100dvh-88px)] items-center justify-center py-5 sm:py-7">
    <div className="w-full max-w-md rounded-3xl border border-primary/20 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
      <header className="mb-5 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"><ShieldCheck size={23} strokeWidth={1.5} /></span>
        <h1 id="login-title" className="text-2xl font-semibold tracking-tight">Connexion à l’application</h1>
        <p className="mt-2 text-sm text-muted-foreground">Votre adresse email et votre mot de passe.</p>
      </header>
      <TeamLoginForm />
      <Link to="/mot-de-passe-oublie" className="mt-4 block text-center text-sm text-primary hover:underline">Mot de passe oublié ?</Link>
      <div className="mt-5 border-t pt-4 text-center text-xs text-muted-foreground"><Link to="/client/login" className="text-primary hover:underline">Vous êtes client ? Connectez-vous avec votre PIN.</Link></div>
    </div>
  </section>;
}
