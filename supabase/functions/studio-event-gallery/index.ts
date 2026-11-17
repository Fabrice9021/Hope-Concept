import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
function reply(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }); }
serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Méthode refusée.' }, 405);
  try {
    const body = await req.json();
    if (!body || typeof body.code !== 'string' || !/^[A-F0-9]{32}$/.test(body.code) || !['list','download'].includes(body.action)) return reply({ error: 'Code ou action invalide.' }, 400);
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const globalLimit = await db.rpc('hope_rate_limit', { p_key: 'event-gallery:global', p_limit: 2000, p_seconds: 60 });
    if (globalLimit.error) throw globalLimit.error;
    if (!globalLimit.data) return reply({ error: 'Galerie très sollicitée. Réessayez dans une minute.' }, 429);
    const check = await db.rpc('hope_guest_event', { p_code: body.code });
    if (check.error) throw check.error;
    if (!check.data) return reply({ error: 'Galerie indisponible : code invalide, désactivé, ou album expiré.' }, 404);
    const limit = await db.rpc('hope_rate_limit', { p_key: 'event-gallery:' + check.data.album.id, p_limit: 600, p_seconds: 60 });
    if (limit.error) throw limit.error;
    if (!limit.data) return reply({ error: 'Trop de demandes. Réessayez dans une minute.' }, 429);
    const { album, event } = check.data;
    const ttl = Math.min(60, Math.floor((new Date(album.expire_at).getTime() - Date.now()) / 1000));
    if (ttl < 1) return reply({ error: 'Cet album a expiré.' }, 410);
    if (body.action === 'download') {
      if (typeof body.media_id !== 'string' || !/^[a-f0-9-]{36}$/i.test(body.media_id)) return reply({ error: 'Média invalide.' }, 400);
      const result = await db.from('hope_album_media').select('*').eq('id', body.media_id).eq('album_id', album.id).maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) return reply({ error: 'Média introuvable.' }, 404);
      const signed = await db.storage.from('hope-deliveries').createSignedUrl(result.data.path, ttl, { download: result.data.nom });
      if (signed.error) throw signed.error;
      const log = await db.from('hope_delivery_logs').insert({ album_id: album.id, media_id: result.data.id, action: 'telechargement' });
      if (log.error) console.warn('[studio-event-gallery] Journal du lien de téléchargement indisponible', { code: log.error.code });
      return reply({ url: signed.data.signedUrl, nom: result.data.nom });
    }
    const page = Number(body.page ?? 0);
    if (!Number.isInteger(page) || page < 0 || page > 10000) return reply({ error: 'Page invalide.' }, 400);
    const result = await db.from('hope_album_media').select('*', { count: 'exact' }).eq('album_id', album.id).order('created_at').order('id').range(page * 24, page * 24 + 23);
    if (result.error) throw result.error;
    const media = await Promise.all(result.data.map(async m => {
      const signed = await db.storage.from('hope-deliveries').createSignedUrl(m.path, ttl);
      if (signed.error) throw signed.error;
      return { id: m.id, nom: m.nom, mime: m.mime, taille: m.taille, url: signed.data.signedUrl };
    }));
    console.info('[studio-event-gallery] Page de galerie autorisée', { album_id: album.id, page, count: media.length });
    return reply({ album: { id: album.id, titre: album.titre, expire_at: album.expire_at }, event: { date: event.date, lieu: event.lieu }, media, total: result.count });
  } catch (error) {
    console.error('[studio-event-gallery] Échec de la galerie', { message: error instanceof Error ? error.message : 'Erreur serveur' });
    return reply({ error: 'Galerie indisponible. Réessayez.' }, 500);
  }
});
