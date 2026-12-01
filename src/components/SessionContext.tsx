import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { authErrorMessage } from '@/lib/auth-errors';

export type Role = 'admin' | 'gestionnaire' | 'photographe' | 'client';
export type Profile = { id: string; nom_complet: string; role: Role; actif: boolean };
type SessionState = { session: Session | null; profile: Profile | null; loading: boolean; error: string | null; recovery: boolean; finishRecovery: () => void; retry: () => void; signOut: () => Promise<void> };
const SessionContext = createContext<SessionState | undefined>(undefined);

export function SessionContextProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(() => /type=(recovery|invite)/.test(window.location.hash + window.location.search));
  const queryClient = useQueryClient();
  const sessionUser = useRef<string | null>(null);
  useEffect(() => {
    let active = true, receivedAuthEvent = false;
    const { data } = supabase.auth.onAuthStateChange((event, current) => {
      if (!active) return;
      receivedAuthEvent = true;
      const userId = current?.user.id ?? null;
      if (sessionUser.current !== userId || event === 'SIGNED_OUT') {
        queryClient.clear();
        if (sessionUser.current !== null || event === 'SIGNED_OUT') setRecovery(false);
        sessionUser.current = userId;
      }
      setAuthError(null);
      setSession(current);
      setReady(true);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || receivedAuthEvent) return;
      const userId = data.session?.user.id ?? null;
      if (sessionUser.current !== userId) { queryClient.clear(); sessionUser.current = userId; }
      if (error) setAuthError(authErrorMessage(error));
      setSession(data.session);
      setReady(true);
    }).catch(() => { if (active && !receivedAuthEvent) { setAuthError('Impossible de vérifier votre session.'); setReady(true); } });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [queryClient]);
  const profileQuery = useQuery({
    queryKey: ['hope-profile', session?.user.id],
    enabled: ready && !!session,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('hope_ensure_profile').single();
      if (error) throw error;
      return data as Profile;
    },
    retry: 1,
    staleTime: 0,
    refetchInterval: 30000,
  });
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) { setAuthError(authErrorMessage(error)); return; }
    setAuthError(null);
    setSession(null);
  }
  return <SessionContext.Provider value={{ session, profile: session ? profileQuery.data ?? null : null, loading: !ready || (!!session && profileQuery.isPending), error: authError || (profileQuery.isError ? 'Impossible de charger vos droits d’accès. Réessayez.' : null), recovery, finishRecovery: () => setRecovery(false), retry: () => { setAuthError(null); void profileQuery.refetch(); }, signOut }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('SessionContextProvider requis');
  return context;
}
