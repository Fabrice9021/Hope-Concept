import { Navigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { useSession } from '@/components/SessionContext';

export default function Index() {
  const { session, profile, loading, recovery } = useSession();
  if (loading) return <div role="status" className="flex min-h-[70vh] items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle className="animate-spin text-primary" size={20} /> Vérification de votre connexion…</div>;
  if (session && recovery) return <Navigate to="/reset-password" replace />;
  if (session && profile?.actif && profile.role === 'client') return <Navigate to="/client" replace />;
  return <Navigate to="/admin/login" replace />;
}
