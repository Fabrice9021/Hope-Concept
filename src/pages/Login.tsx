import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useSession } from '@/components/SessionContext';
import { AccessGuard } from '@/components/AccessGuard';
import TeamLoginForm from '@/components/TeamLoginForm';

export default function Login() {
  const { session, loading, recovery } = useSession();
  if (recovery && session) return <Navigate to="/reset-password" replace />;
  if (session && !loading) return <AccessGuard roles={['admin', 'gestionnaire', 'photographe']}><Navigate to="/admin" replace /></AccessGuard>;
  return <section className="studio-container py-10 sm:py-16">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-card md:grid-cols-2">
      <div className="relative hidden min-h-[550px] md:block">
        <img src="/assets/camera-editorial.png" alt="Appareil photo, illustration éditoriale" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-7 bottom-7 rounded-2xl bg-[#142333]/90 p-7 text-white"><p className="gold-text mb-4 text-[10px] uppercase tracking-[.22em]">Les coulisses de la création</p><h2 className="text-3xl leading-tight tracking-tight">Votre studio.<br />Un espace pour tout gérer.</h2><p className="mt-4 text-xs leading-6 text-white/75">L’équipe, les projets et les souvenirs de demain.</p></div>
      </div>
      <div className="px-7 py-10 sm:px-12 sm:py-12">
        <Link to="/" className="mb-9 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Retour au portail</Link>
        <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"><ShieldCheck size={25} strokeWidth={1.5} /></span>
        <p className="eyebrow mb-3 text-primary">Espace équipe</p><h1 className="text-3xl font-semibold tracking-tight">Heureux de vous retrouver.</h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-muted-foreground">Connectez-vous avec votre compte professionnel.</p>
        <TeamLoginForm />
        <Link to="/mot-de-passe-oublie" className="mt-5 block text-right text-xs text-primary hover:underline">Mot de passe oublié ?</Link>
        <div className="mt-8 border-t pt-5 text-[11px] leading-6 text-muted-foreground">Accès réservé aux membres autorisés de HOPE CONCEPT. Les comptes de l’équipe sont créés sur invitation, sans inscription publique.</div>
      </div>
    </div>
  </section>;
}
