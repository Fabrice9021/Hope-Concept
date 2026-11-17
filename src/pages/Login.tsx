import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useSession } from '@/components/SessionContext';
import { AccessGuard } from '@/components/AccessGuard';
import TeamLoginForm from '@/components/TeamLoginForm';

export default function Login() {
  const { session, loading, recovery } = useSession();
  const location = useLocation();
  const requested = location.state?.returnTo;
  const destination = typeof requested === 'string' && /^\/admin\/materiel\/[a-f0-9-]{36}$/i.test(requested) ? requested : '/admin';
  if (loading) return <div role="status" className="flex min-h-[70vh] items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle className="animate-spin text-primary" size={20} /> Vérification de votre connexion…</div>;
  if (recovery && session) return <Navigate to="/reset-password" replace />;
  if (session) return <AccessGuard roles={['admin', 'gestionnaire', 'photographe']}><Navigate to={destination} replace /></AccessGuard>;
  return <section className="studio-container py-10 sm:py-16">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-card md:grid-cols-2">
      <div className="relative hidden min-h-[550px] md:block">
        <img src="/assets/camera-editorial.png" alt="Appareil photo, illustration éditoriale" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-7 bottom-7 rounded-2xl bg-[#142333]/90 p-7 text-white"><p className="gold-text mb-4 text-[10px] uppercase tracking-[.22em]">Les coulisses de la création</p><h2 className="text-3xl leading-tight tracking-tight">Votre studio.<br />Un espace pour tout gérer.</h2><p className="mt-4 text-xs leading-6 text-white/75">L’équipe, les projets et les souvenirs de demain.</p></div>
      </div>
      <div className="px-7 py-10 sm:px-12 sm:py-12">
        <Link to="/studio" className="mb-9 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Site du studio</Link>
        <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"><ShieldCheck size={25} strokeWidth={1.5} /></span>
        <p className="eyebrow mb-3 text-primary">Accès sécurisé / Espace équipe</p><h1 className="text-3xl font-semibold tracking-tight">Connexion à l’application</h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-muted-foreground">Saisissez votre compte (adresse email) et votre mot de passe pour accéder aux modules du studio.</p>
        <TeamLoginForm />
        <Link to="/mot-de-passe-oublie" className="mt-5 block text-right text-xs text-primary hover:underline">Mot de passe oublié ?</Link>
        <div className="mt-8 space-y-3 border-t pt-5 text-[11px] leading-6 text-muted-foreground"><p>La connexion est obligatoire. Seuls les comptes actifs disposant des droits nécessaires peuvent accéder à la gestion de HOPE CONCEPT.</p><Link to="/client/login" className="inline-block text-primary hover:underline">Vous êtes client ? Connexion avec votre identifiant et votre PIN.</Link></div>
      </div>
    </div>
  </section>;
}
