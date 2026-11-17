import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';
import { cors, response, service, url, caller, limit, randomPin, text, phone } from '../_shared/hope-http.ts';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return response({ error: 'Méthode non autorisée.' }, 405);
  try {
    const body = await req.json();
    if (body.action === 'request') {
      await limit(req, 'booking-request', 5, 3600);
      const nom = text(body.nom_complet, 200), telephone = phone(body.telephone), email = text(body.email || '', 200);
      const lieu = text(body.lieu || '', 500), notes = text(body.notes || '', 2000);
      const date = new Date(body.date_heure);
      if (!nom || !Number.isFinite(date.getTime()) || date < new Date() || !/^[0-9a-f-]{36}$/i.test(body.service_id || '') || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error('Vérifiez votre nom, votre email, le service et la date souhaitée.');
      const selected = await service.from('hope_services').select('id').eq('id', body.service_id).eq('actif', true).single();
      if (selected.error) throw new Error('Ce service n’est pas disponible.');
      const insert = await service.from('hope_booking_requests').insert({ nom_complet: nom, telephone, email: email || null, service_id: body.service_id, date_heure: date.toISOString(), lieu, notes });
      if (insert.error) throw new Error('La demande n’a pas pu être enregistrée.');
      console.info('[studio-clients] Demande de réservation reçue');
      return response({ success: true });
    }
    const identity = await caller(req);
    if (body.action === 'change-pin') {
      if (identity.role !== 'client') throw new Error('Action réservée au compte client.');
      await limit(req, 'change-pin-' + identity.user.id, 5, 900);
      const oldPin = text(body.old_pin, 6), newPin = text(body.new_pin, 6);
      if (!/^\d{6}$/.test(oldPin) || !/^\d{6}$/.test(newPin)) throw new Error('Les PIN doivent contenir exactement 6 chiffres.');
      const c = await service.from('hope_clients').select('id').eq('profile_id', identity.user.id).eq('actif', true).single();
      if (c.error) throw new Error('Accès refusé.');
      const auth = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
      const verify = await auth.auth.signInWithPassword({ email: identity.user.email!, password: oldPin });
      if (verify.error) throw new Error('Votre PIN actuel est incorrect.');
      const updated = await service.auth.admin.updateUserById(identity.user.id, { password: newPin });
      if (updated.error) throw new Error('Le PIN n’a pas pu être modifié.');
      await service.rpc('hope_reset_client_lock', { p_id: c.data.id });
      await service.from('hope_client_logs').insert({ client_id: c.data.id, type: 'changement_pin' });
      return response({ success: true });
    }
    if (!['admin', 'gestionnaire'].includes(identity.role)) throw new Error('Accès réservé à l’équipe autorisée.');
    if (body.action === 'create') {
      const nom = text(body.nom_complet, 200), telephone = phone(body.telephone), email = text(body.email || '', 200);
      if (!nom || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error('Nom ou email invalide.');
      const pin = randomPin();
      const authEmail = crypto.randomUUID() + '@clients.hope.invalid';
      const created = await service.auth.admin.createUser({ email: authEmail, password: pin, email_confirm: true, app_metadata: { hope_client: true } });
      if (created.error || !created.data.user) { console.error('[studio-clients] Création Auth refusée'); throw new Error('Le compte client n’a pas pu être créé. Vérifiez la politique Auth : le PIN à 6 chiffres doit être accepté.'); }
      const registered = await service.rpc('hope_register_client', { p_user: created.data.user.id, p_auth_email: authEmail, p_nom: nom, p_telephone: telephone, p_email: email || null }).single();
      if (registered.error) { await service.auth.admin.deleteUser(created.data.user.id); throw new Error(registered.error.code === '23505' ? 'Ce téléphone appartient déjà à un compte client.' : 'Le compte client n’a pas pu être enregistré.'); }
      console.info('[studio-clients] Compte client créé');
      return response({ client: registered.data, pin });
    }
    if (body.action === 'reset-pin') {
      if (identity.role !== 'admin') throw new Error('Seul l’administrateur peut réinitialiser un PIN.');
      const c = await service.from('hope_clients').select('id,profile_id,code_client,nom_complet,telephone').eq('id', body.client_id).single();
      if (c.error) throw new Error('Client introuvable.');
      const pin = randomPin();
      const update = await service.auth.admin.updateUserById(c.data.profile_id, { password: pin });
      if (update.error) throw new Error('Le PIN n’a pas pu être réinitialisé.');
      const unlocked = await service.rpc('hope_reset_client_lock', { p_id: c.data.id });
      if (unlocked.error) throw new Error('PIN modifié mais accès non débloqué. Réessayez la réinitialisation.');
      await service.from('hope_client_logs').insert({ client_id: c.data.id, type: 'reinitialisation_pin' });
      return response({ client: c.data, pin });
    }
    if (body.action === 'refuse-request') {
      const result = await service.from('hope_booking_requests').update({ statut: 'refusee' }).eq('id', body.request_id).eq('statut', 'nouvelle').select('id').single();
      if (result.error) throw new Error('Cette demande n’est plus disponible.');
      return response({ success: true });
    }
    throw new Error('Action inconnue.');
  } catch (error) {
    console.error('[studio-clients] Requête refusée');
    return response({ error: error instanceof Error ? error.message : 'Opération indisponible.' }, 400);
  }
});
