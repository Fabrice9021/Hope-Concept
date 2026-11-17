# HOPE CONCEPT — Livraison et événements

## Accès et parcours

- `/admin/albums` : équipe active (admin, gestionnaire, photographe), création et dépôt d’originaux JPEG/PNG/WebP/MP4/WebM, maximum 100 Mo par fichier, publication, retrait, archivage et modification de l’expiration.
- Un album par réservation. Les liens Albums / livrer des prestations et l’onglet Albums des fiches clients sont raccordés. Le catalogue fournit la durée de conservation initiale.
- Publication : au moins un média enregistré, expiration future et réservation `realise` ou `livre`. La publication et le passage à `livre` sont atomiques, sous le même verrou que les réservations/paiements. Aucune transaction financière n’est créée par la livraison.
- Le client d’une réservation possédant un album ne peut plus être changé. Les métadonnées et statuts des albums se gèrent par RPC autorisées, pas par mutation directe.
- `/client/albums` : uniquement les albums personnels publiés, non expirés, et les événements où le client actif a été invité explicitement. Aucun média anonyme n’est exposé par le Data API.
- `/admin/evenements` : création d’un événement et de sa galerie, date/lieu et sélection des comptes clients invités. Les participations de Capital humain peuvent référencer cet événement ; le circuit des cachets/paie est inchangé.
- Un code invités facultatif de 32 caractères hexadécimaux peut être activé, changé ou désactivé. Le lien `/e/:code` et `/evenement` sont opérationnels. La possession du code donne accès à toute la galerie, sans connexion ; le partage doit rester limité aux participants.

## Stockage et sécurité

Tables studio distinctes : `hope_events`, `hope_event_clients`, `hope_albums`, `hope_album_media`, `hope_delivery_logs`. RLS et grants explicites sur toutes les tables publiques. Aucun grant anon sur ces tables. Les secrets invités sont exclusivement dans `hope_private.event_access`.

Bucket privé `hope-deliveries`. Les lignes médias contiennent des chemins, jamais des URLs publiques. Les fichiers des albums publiés ne peuvent pas être modifiés : retirer l’accès et repasser en brouillon avant un nouveau dépôt ou une suppression. Les dépôts sont séquentiels, les réussites partielles sont conservées et les erreurs signalées.

Les aperçus sont signés pour 60 secondes au maximum, limités à l’expiration pour clients et invités, et renouvelés pendant la consultation. Les accès client aux fichiers téléchargés sont vérifiés par les règles de stockage. L’équipe conserve l’accès aux originaux expirés ou archivés. L’expiration bloque l’accès, mais ne supprime pas automatiquement les fichiers. Un téléchargement déjà effectué ne peut pas être révoqué.

La fonction `studio-event-gallery` est volontairement accessible sans JWT client : son autorisation est la capacité secrète vérifiée côté serveur via `hope_guest_event`, réservée au service_role. Elle ne fournit que des médias appartenant à la galerie du code actif, publiée et non expirée. Pagination de 24 médias, limites globales et par album, aucun secret/code dans les logs. Les liens invités sont signés à nouveau au téléchargement. Les téléchargements clients sont journalisés après récupération ; pour les invités, le journal atteste la délivrance du lien, pas l’enregistrement final sur leur appareil.

Une URL signée déjà émise peut survivre à un retrait d’accès ou un changement de code au maximum une minute. Les médias et publications ne génèrent pas de paie ni de paiement automatique.

Paramètres et centre QR sont maintenant raccordés : durée des nouveaux événements, purge manuelle après grâce avec verrou `purge_pending`, et QR d’événements suivis/révocables. Aucun fichier n’est supprimé automatiquement ; les fiches et historiques sont conservés lors d’une purge. Voir `HOPE_ADMIN.md`.

## Biométrie — non commencée

Aucun selfie, modèle facial ou descripteur biométrique n’est collecté. Pas de bouton factice de recherche. L’activation nécessite de choisir un service de reconnaissance, préciser l’hébergement, les règles de consentement spécifique, conservation, révocation et suppression. Le consentement général des profils clients ne déclenche aucun traitement.

## Vérifications

Contrôle TypeScript et tests SQL transactionnels annulés : publication vide refusée, publication/livraison liées, médias publiés protégés, lecture du propriétaire, événements réservés aux invités, retrait de l’invitation, expiration des lignes et du stockage, refus des actions équipe par un client, code actif/désactivé et refus sans profil. Aucune fixture de test n’est conservée. Les parcours de dépôt/téléchargement dans un navigateur et la recherche biométrique ne sont pas couverts par ces tests SQL.
