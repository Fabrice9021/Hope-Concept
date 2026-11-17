import { cors, response, service, limit, text } from '../_shared/hope-http.ts';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return response({ error: 'Méthode refusée.' }, 405);
  try {
    await limit(req, 'qr-open', 60, 60);
    const body = await req.json(), token = text(body.token, 32);
    if (!/^[a-f0-9]{32}$/.test(token)) return response({ error: 'QR invalide.' }, 400);
    // L’autorisation est le QR public ; la destination est résolue exclusivement côté serveur.
    const result = await service.rpc('hope_resolve_qr', { p_token: token });
    if (result.error) throw result.error;
    if (!result.data) return response({ error: 'QR désactivé ou destination indisponible.' }, 404);
    if (typeof result.data !== 'string' || !result.data.startsWith('/') || result.data.startsWith('//')) throw new Error('Destination refusée.');
    console.info('[studio-qr] Ouverture autorisée');
    return new Response(JSON.stringify({ path: result.data }), { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch {
    console.warn('[studio-qr] Ouverture refusée');
    return response({ error: 'QR indisponible. Réessayez plus tard.' }, 400);
  }
});
