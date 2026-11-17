import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';
export const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
export const url = Deno.env.get('SUPABASE_URL')!;
export const service = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
export function response(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } }); }
export async function caller(req: Request) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new Error('Connexion requise.');
  const { data, error } = await service.auth.getUser(token);
  if (error || !data.user) throw new Error('Connexion requise.');
  const profile = await service.from('profiles').select('role,actif').eq('id', data.user.id).single();
  if (profile.error || !profile.data?.actif) throw new Error('Accès refusé.');
  return { user: data.user, role: profile.data.role };
}
export async function limit(req: Request, scope: string, maximum: number, seconds: number) {
  const address = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('cf-connecting-ip') || 'unknown';
  const bytes = new TextEncoder().encode(scope + address + Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const result = await service.rpc('hope_rate_limit', { p_key: key, p_limit: maximum, p_seconds: seconds });
  if (result.error || !result.data) throw new Error('Trop de tentatives. Réessayez plus tard.');
}
export function randomPin() { const bytes = new Uint32Array(1); do { crypto.getRandomValues(bytes); } while (bytes[0] >= 4294000000); return String(bytes[0] % 1000000).padStart(6, '0'); }
export function text(value: unknown, maximum: number) { if (typeof value !== 'string' || value.length > maximum) throw new Error('Informations invalides.'); return value.trim(); }
export function phone(value: unknown) { const number = text(value, 30).replace(/[\s()-]/g, ''); if (!/^\+243\d{9}$/.test(number)) throw new Error('Téléphone attendu au format +243 suivi de 9 chiffres.'); return number; }
