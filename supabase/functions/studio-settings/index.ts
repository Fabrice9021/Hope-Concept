import { cors, response, service, caller, limit, text } from '../_shared/hope-http.ts';
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return response({ error: 'Méthode refusée.' }, 405);
  try {
    const identity = await caller(req);
    if (identity.role !== 'admin') return response({ error: 'Accès administrateur requis.' }, 403);
    await limit(req, 'settings-' + identity.user.id, 30, 60);
    const body = await req.json();
    if (body.action === 'purge') {
      if (body.confirmation !== 'PURGER') throw new Error('Confirmation PURGER requise.');
      const album = text(body.album_id, 36);
      if (!/^[a-f0-9-]{36}$/i.test(album)) throw new Error('Album invalide.');
      const prepared = await service.rpc('hope_prepare_album_purge', { p_actor: identity.user.id, p_album: album });
      if (prepared.error) throw new Error(prepared.error.message);
      let deleted = 0;
      for (const media of prepared.data as { id: string; path: string }[]) {
        const removed = await service.storage.from('hope-deliveries').remove([media.path]);
        if (removed.error) { console.warn('[studio-settings] Purge de fichier refusée', { album }); continue; }
        const row = await service.from('hope_album_media').delete().eq('id', media.id).eq('album_id', album);
        if (row.error) { console.warn('[studio-settings] Purge de métadonnée refusée', { album }); continue; }
        deleted++;
      }
      const finished = await service.rpc('hope_finish_album_purge', { p_actor: identity.user.id, p_album: album });
      if (finished.error) throw new Error('Purge partielle. Relancez-la pour terminer.');
      console.info('[studio-settings] Résultat de purge', { album, deleted, remaining: finished.data });
      return response({ deleted, remaining: finished.data });
    }
    if (!['add-team','send-access'].includes(body.action)) throw new Error('Action inconnue.');
    const callback = new URL(text(body.redirect_to, 500));
    const origin = req.headers.get('origin');
    if (!origin || callback.origin !== origin || callback.pathname !== '/reset-password' || callback.search || callback.hash || (callback.protocol !== 'https:' && !(callback.protocol === 'http:' && (callback.hostname === 'localhost' || callback.hostname.endsWith('.localhost') || callback.hostname === '127.0.0.1')))) throw new Error('URL de retour de cette application requise.');
    if (body.action === 'send-access') {
      const profile = await service.from('profiles').select('id,role,actif').eq('id', body.profile_id).single();
      if (profile.error || !profile.data.actif || profile.data.role === 'client') throw new Error('Compte équipe actif requis.');
      const account = await service.auth.admin.getUserById(profile.data.id);
      if (account.error || !account.data.user.email) throw new Error('Adresse du compte indisponible.');
      const sent = await service.auth.resetPasswordForEmail(account.data.user.email, { redirectTo: callback.href });
      if (sent.error) throw new Error('Envoi refusé par le service email. Vérifiez la configuration SMTP et réessayez.');
      await service.from('hope_audit_log').insert({ actor_id: identity.user.id, action: 'envoi_acces', table_name: 'profiles', entity_id: profile.data.id });
      return response({ success: true });
    }
    const email = text(body.email, 200).toLowerCase(), nom = text(body.nom, 200), role = text(body.role, 20);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !nom || !['admin','gestionnaire','photographe'].includes(role)) throw new Error('Nom, email ou rôle invalide.');
    const lookup = await service.rpc('hope_find_team_email', { p_email: email });
    if (lookup.error) throw new Error('Vérification du compte indisponible.');
    if (lookup.data?.client_pin) throw new Error('Un compte client PIN ne peut pas devenir un compte équipe.');
    if (lookup.data && !body.attach_existing) throw new Error('Ce compte existe déjà. Choisissez le rattachement explicite pour ne pas modifier son mot de passe.');
    if (!lookup.data && body.attach_existing) throw new Error('Compte inexistant. Choisissez la création.');
    if (lookup.data?.id === identity.user.id) throw new Error('Votre propre compte se modifie via la fiche existante, sans retrait de droits.');
    let userId = lookup.data?.id as string | undefined;
    let created = false;
    if (!userId) {
      const password = crypto.randomUUID() + crypto.randomUUID() + 'Aa1!';
      // Ce marqueur serveur isole les NOUVEAUX comptes de l’autre application partagée.
      const result = await service.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { hope_client: true, hope_team: true } });
      if (result.error || !result.data.user) throw new Error('Création du compte refusée.');
      userId = result.data.user.id; created = true;
    }
    const registered = await service.rpc('hope_register_team', { p_actor: identity.user.id, p_user: userId, p_nom: nom, p_role: role });
    if (registered.error) { if (created) await service.auth.admin.deleteUser(userId); throw new Error(registered.error.message); }
    let mailSent = false;
    if (created) { const sent = await service.auth.resetPasswordForEmail(email, { redirectTo: callback.href }); mailSent = !sent.error; }
    console.info('[studio-settings] Compte équipe configuré', { created, mailSent });
    return response({ success: true, created, mail_sent: mailSent });
  } catch (error) {
    console.warn('[studio-settings] Action refusée');
    return response({ error: error instanceof Error ? error.message : 'Opération indisponible.' }, 400);
  }
});
