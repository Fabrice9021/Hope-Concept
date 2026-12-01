import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession, type Role } from '@/components/SessionContext';

export function AccessGuard({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { session, profile, loading, error, recovery, retry, signOut } = useSession();
  const location = useLocation();
  if (loading) return <div role="status" className="flex min-h-[70vh] items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle className="animate-spin text-primary" size={20} /> Vérification de vos accès…</div>;
  if (!session) return <Navigate to={roles.length === 1 && roles[0] === 'client' ? '/client/login' : '/admin/login'} state={{ returnTo: location.pathname }} replace />;
  if (recovery) return <Navigate to="/reset-password" replace />;
  if (error) return <div className="mx-auto my-20 max-w-md rounded-2xl border bg-card p-8 text-center"><p role="alert" className="mb-5">{error}</p><Button className="studio-button" onClick={retry}>Réessayer</Button><Button variant="ghost" className="studio-button mt-3" onClick={() => void signOut()}>Se déconnecter</Button></div>;
  if (!profile?.actif || !roles.includes(profile.role)) return <div className="mx-auto my-20 max-w-md rounded-2xl border bg-card p-8 text-center"><ShieldAlert className="mx-auto mb-5 text-primary" size={35} /><h1 className="text-2xl font-semibold">Accès réservé à l’équipe</h1><p className="my-5 text-sm leading-6 text-muted-foreground">Votre compte ne dispose pas des droits nécessaires. Contactez l’administrateur du studio pour activer votre accès.</p><Button className="studio-button mb-3 w-full" onClick={retry}>Actualiser mes droits</Button><Button variant="outline" className="studio-button bg-transparent" onClick={() => void signOut()}>Se déconnecter</Button><Button asChild variant="ghost" className="studio-button mt-2"><Link to="/">Retour au portail</Link></Button></div>;
  return <>{children}</>;
}
