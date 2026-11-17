import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSession, type Role } from '@/components/SessionContext';
export type StudioSettings = { id: boolean; nom: string; slogan: string; email: string; telephone: string; adresse: string; logo_path: string | null; app_origin: string | null };
export type Preferences = { id: boolean; album_days: number; purge_grace_days: number };
export type TeamAccount = { id: string; nom_complet: string; email: string; role: Role; actif: boolean; last_sign_in_at: string | null; created_at: string };
export type AuditEntry = { id: string; actor_id: string | null; action: string; table_name: string; entity_id: string | null; details: Record<string, unknown>; created_at: string };
export const studioDefaults: StudioSettings = { id: true, nom: 'HOPE CONCEPT', slogan: 'Studio photo & vidéo', email: 'gracendala2@gmail.com', telephone: '+243995554915', adresse: 'Lubumbashi, RD Congo', logo_path: null, app_origin: null };
export async function readAll<T>(table: string, columns = '*') {
  const rows: T[] = [];
  for (let offset = 0; ; offset += 1000) {
    const result = await supabase.from(table).select(columns).order(table === 'exchange_rates' ? 'date' : 'id').range(offset, offset + 999);
    if (result.error) throw result.error;
    rows.push(...result.data as T[]); if (result.data.length < 1000) return rows;
  }
}
export function useStudioSettings() { return useQuery({ queryKey: ['hope-studio'], queryFn: async () => { const result = await supabase.from('hope_studio_settings').select('*').eq('id', true).single(); if (result.error) throw result.error; return result.data as StudioSettings; }, staleTime: 60000 }); }
export function useAdminSettings() {
  const { session, profile } = useSession();
  return useQuery({ queryKey: ['hope-admin-settings', session?.user.id], enabled: profile?.role === 'admin' && profile.actif, queryFn: async () => {
    const [preferences, team, rates, savings] = await Promise.all([supabase.from('hope_preferences').select('*').eq('id', true).single(), supabase.rpc('hope_settings_team'), supabase.from('exchange_rates').select('*').order('date', { ascending: false }), supabase.from('savings_rules').select('*').eq('id', true).single()]);
    for (const result of [preferences, team, rates, savings]) if (result.error) throw result.error;
    return { preferences: preferences.data as Preferences, team: team.data as TeamAccount[], rates: rates.data as { date: string; usd_to_cdf: number }[], savings: savings.data as { id: boolean; pourcentage: number; objectif_usd: number } };
  }, staleTime: 10000, refetchInterval: 30000 });
}
export function useRefreshAdmin() {
  const query = useQueryClient();
  return async () => { await Promise.all(['hope-admin-settings','hope-studio','hope-finance','hope-profile','hope-audit','hope-qr','hope-business','hope-delivery','hope-album-default','hope-client-qr'].map(key => query.invalidateQueries({ queryKey: [key] }))); };
}
export function logoUrl(path: string | null) { return path ? supabase.storage.from('hope-brand').getPublicUrl(path).data.publicUrl : null; }
