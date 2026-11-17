import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';
import { cors, response, service, url, limit, text } from '../_shared/hope-http.ts';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return response({ error: 'Méthode non autorisée.' }, 405);
  try {
    await limit(req, 'client-login', 30, 900);
    const body = await req.json();
    const identifier = text(body.identifier, 40);
    const pin = text(body.pin, 6);
    if (!/^\d{6}$/.test(pin)) return response({ error: 'Saisissez votre PIN à 6 chiffres.' }, 400);
    const attempt = await service.rpc('hope_begin_client_login', { p_identifier: identifier });
    if (attempt.error) throw new Error('Connexion indisponible. Réessayez.');
    const denied = 'Identifiant ou PIN incorrect, ou accès temporairement bloqué. Après 5 essais, attendez 15 minutes.';
    if (!attempt.data) return response({ error: denied }, 401);
    const auth = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const login = await auth.auth.signInWithPassword({ email: attempt.data.email, password: pin });
    if (login.error || !login.data.session || login.data.user.id !== attempt.data.profile_id) return response({ error: denied }, 401);
    const finish = await service.rpc('hope_finish_client_login', { p_id: attempt.data.client_id, p_ticket: attempt.data.ticket });
    if (finish.error || !finish.data) return response({ error: 'Une autre tentative est en cours. Réessayez.' }, 409);
    console.info('[client-login] Connexion client validée');
    return response({ access_token: login.data.session.access_token, refresh_token: login.data.session.refresh_token });
  } catch (error) {
    console.error('[client-login] Échec de la requête');
    return response({ error: error instanceof Error ? error.message : 'Connexion indisponible.' }, 400);
  }
});
