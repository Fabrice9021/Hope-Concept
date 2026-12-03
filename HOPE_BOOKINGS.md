# HOPE CONCEPT — Clients et réservations (étape 4)

## Espaces

- Administration : `/admin/clients`, `/admin/clients/:id`, `/admin/reservations`, accès admin/gestionnaire.
- Connexion client : `/client/login`, téléphone +243 ou code STD-…, PIN à six chiffres. Les cartes QR préremplissent uniquement l’identifiant.
- Espace client : prestations et reçus personnels sur `/client`, modification des coordonnées/consentements et du PIN sur `/client/profil`.
- Catalogue et demandes publiques : `/studio#reservation`. `/` exige une connexion et oriente vers l’espace autorisé ; aucun portail de cartes d’accès anonyme n’est proposé.

## Isolation du projet partagé

Les tables studio portent le préfixe `hope_` : `hope_clients`, `hope_services`, `hope_bookings`, `hope_booking_payments`, `hope_booking_requests`, `hope_client_logs`. Ne jamais les remplacer par les `clients`, `commandes` ou `paiements` de l’autre application.

Le trigger Auth existant de l’autre application attribue automatiquement un rôle agent aux nouveaux comptes. `zz_hope_client_auth_isolation` s’exécute après lui : uniquement pour un NOUVEAU compte dont les app_metadata de confiance contiennent `hope_client: true`, il enlève cette ligne agent qui vient d’être générée. Aucun compte existant ni fonction/trigger de l’autre application n’est modifié. Seule l’API Admin Auth serveur positionne cette app_metadata, jamais les métadonnées fournies par le client.

## PIN et données privées

- `studio-clients` vérifie le JWT avec Supabase Auth puis le rôle actif avant toute action privilégiée. Admin/gestionnaire crée un client ; seul l’admin réinitialise son PIN.
- Le PIN est généré cryptographiquement, utilisé comme mot de passe Supabase Auth, puis retourné une seule fois. Aucun PIN n’est enregistré en clair en base ou dans les logs. Ne pas ajouter le PIN aux cartes QR, URLs ou exports.
- L’email technique Auth est aléatoire et conservé uniquement dans `hope_private.client_access`. Il ne figure pas dans les requêtes publiques ou les fiches client. Le projet Auth doit accepter les mots de passe de six chiffres pour respecter le cahier des charges.
- `client-login` réserve chaque tentative atomiquement. Après cinq essais, l’accès est bloqué quinze minutes. Seule une authentification Auth valide peut réinitialiser le compteur via un ticket serveur ; les RPC de gestion des tentatives sont réservées au service_role.
- Le client change son PIN via `studio-clients` avec vérification du PIN actuel. La réinitialisation admin débloque aussi le compteur.
- `hope_clients` n’est lisible directement que par l’équipe autorisée. `hope_client_profile` renvoie au client uniquement ses coordonnées et consentements, jamais les notes internes ni l’email technique. `hope_client_update` modifie uniquement le profil du client connecté.
- Les requêtes TanStack Query personnelles sont cloisonnées par identifiant Auth. Les réservations et reçus ont une RLS propriétaire via `hope_owns_client`. Aucun client ne peut comptabiliser une entrée financière ou lire les finances du studio.

## Réservations et paiements

- Les huit services du cahier des charges sont créés, sans tarifs fictifs : prix zéro signifie « sur devis ». Renseigner les tarifs, durées, photos incluses et conservation dans Réservations → Services.
- Les horaires sont affichés/saisis en UTC+2 (Lubumbashi), dates JJ/MM/AAAA et heures 24 h. Le calendrier commence le lundi, propose mois/semaine et affiche chaque jour couvert, avec un agenda sur mobile.
- Les réservations précisent `lieu_type` (studio/extérieur), `couverture` (photo/vidéo/les deux) et `type_prestation` (séance, mariage, dot, anniversaire, podcast, émission, autre). Les valeurs historiques restent nulles tant qu’elles ne sont pas renseignées. La période début-fin se conserve via `date_heure` et `duree_minutes`, de 15 minutes à 7 jours, sans nouvelle source de durée.
- Les membres assignés sont des `team_members.id`. Le matériel réservé est une liste d’`equipment.id`. Les collisions temporelles de membres/matériel sont contrôlées côté base sous verrou lors de la confirmation. Les demandes et annulations ne bloquent pas les ressources. `hope_booking_capacity_guard` impose au moins un membre actif et un équipement utilisable pour les créations/changements de planning confirmés, réalisés ou livrés ; les mises à jour de paiement seules ne déclenchent pas ce contrôle. Chaque ressource est bloquée sur toute la période, y compris la nuit entre deux journées. La disponibilité ne déduit pas automatiquement les compétences photo/vidéo : l’équipe choisit les ressources adaptées.
- `hope_pay_booking` accepte un identifiant de paiement stable pour les retries. Chaque acompte possède son PROPRE identifiant : `transactions(source_type='booking', source_id=hope_booking_payments.id)`. Ne jamais utiliser le booking.id comme source_id, car cela empêcherait les acomptes multiples.
- Le paiement et son écriture sont atomiques. Le total reçu (`acompte`) est recalculé côté base ; le solde est `montant_total - acompte`. Aucun dépassement de solde n’est accepté.
- Les paiements sont réalisés dans la devise du contrat ; la conversion USD et le taux sont des snapshots du journal financier. Les paiements clients et les écritures liées ne sont pas modifiables directement depuis le navigateur.
- Les reçus sont numérotés et imprimables en PDF. Le nom du service est conservé dans la réservation pour l’historique. Une réservation payée ne peut plus changer de client, devise ou service.
- Les participations du module Capital humain peuvent maintenant référencer `assignments.booking_id` (clé étrangère ajoutée).

## Demandes publiques

Une demande arrive dans `hope_booking_requests`, visible dans Réservations → Demandes et sur le tableau de bord. Elle ne crée pas silencieusement un compte Auth ou une réservation confirmée. L’équipe la convertit en booking `demande` après rattachement à un compte client (créé si nécessaire), précise le devis et les ressources, puis confirme. Les appels publics sont limités côté serveur.

## Livraison et prochaines étapes

L’onglet Albums, les liens de livraison des prestations et les historiques sont raccordés au module Livraison. Les galeries d’événements et l’accès invités par code sont opérationnels ; voir `HOPE_DELIVERY.md`. La reconnaissance faciale n’est pas commencée (service et règles de consentement/conservation à définir). Centre QR et Paramètres (7) sont opérationnels ; les nouvelles cartes clients utilisent des QR suivis, sans PIN dans le QR. Voir `HOPE_ADMIN.md`. La PWA est implémentée avec installation et mises à jour approuvées, sans cache métier ni notifications push.

Les fiches de préparation, devis imprimables/PDF, export ICS et suivi commercial sont présents. Le devis est produit depuis les données actuelles : pas de numérotation commerciale persistante, de version envoyée archivée, d’acceptation électronique ou de contrat signé. Les relances préparent des messages WhatsApp à envoyer manuellement ; aucune échéance ni preuve d’envoi n’est enregistrée. Un solde restant ne signifie donc pas automatiquement un retard.

Voir `HOPE_RELEASE.md` pour les critères de livraison des devis/contrats, relances automatiques, synchronisation calendrier et les tests réels après reconnexion Supabase.

## Vérifications

Tests SQL transactionnels annulés après vérification : isolation des nouveaux clients Auth, confidentialité des notes, accès propriétaire aux réservations/reçus, refus des paiements par un client, conflit d’équipe, acomptes multiples idempotents, surpaiement refusé, blocage après cinq essais et remise à zéro après succès, paiement CDF/snapshot USD par un gestionnaire. Toutes les nouvelles tables publiques ont RLS et aucun droit TRUNCATE pour anon/authenticated. Aucun compte, demande, taux ou paiement fictif n’est conservé.
