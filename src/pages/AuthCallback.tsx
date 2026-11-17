import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/components/SessionContext';

const exchanges = new Map<string, Promise<unknown>>();
export async function exchangeCallbackCode() {
  const code = new URLSearchParams(window.location.search).get('code');
  if (!code) return;
  if (!exchanges.has(code)) exchanges.set(code, supabase.auth.exchangeCodeForSession(code).then(({ error }) => { if (error) throw error; }));
  await exchanges.get(code);
  const url = new URL(window.location.href);
  url.searchParams.delete('code');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

export default function AuthCallback() {
  const { session, loading, recovery } = useSession();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (params.get('error') || new URLSearchParams(window.location.search).get('error')) { setError('Ce lien est invalide ou a expiré. Demandez un nouveau lien.'); return; }
    exchangeCallbackCode().then(() => setDone(true)).catch(() => setError('Impossible de valider ce lien. Il est peut-être expiré ou déjà utilisé.'));
  }, []);
  if (error || (done && !loading && !session)) return <div className="studio-container py-20 text-center"><h1 className="text-2xl font-semibold">Lien de connexion indisponible</h1><p role="alert" className="my-5 text-muted-foreground">{error || 'Aucune session trouvée. Veuillez vous connecter.'}</p><Button asChild className="studio-button"><Link to="/admin/login">Retour à la connexion</Link></Button><Link to="/mot-de-passe-oublie" className="mt-5 block text-sm text-primary">Demander un nouveau lien</Link></div>;
  if (done && !loading && session) return <Navigate to={recovery ? '/reset-password' : '/admin'} replace />;
  return <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-muted-foreground" role="status"><LoaderCircle size={20} className="animate-spin text-primary" /> Validation de votre connexion…</div>;
}
