# HOPE CONCEPT — Mise en place et modules opérationnels

## Première connexion de l’équipe

L’application n’a pas envoyé d’invitation automatiquement et ne comporte pas d’inscription publique.

1. Dans Supabase → Authentication → Users, créez ou invitez le compte `gracendala2@gmail.com`. Si ce compte existe déjà dans ce projet, utilisez-le sans le recréer.
2. Pour une invitation, utilisez comme URL de retour l’URL absolue de cette application suivie de `/reset-password`, si l’interface permet de la préciser. La page permet de choisir le mot de passe. Un retour contenant `type=invite` est également dirigé vers cette page.
3. Après confirmation de l’adresse et connexion, le profil de cette adresse fondatrice reçoit le rôle `admin`. Ce contrôle s’appuie sur l’adresse confirmée de Supabase Auth, jamais sur des métadonnées fournies par le navigateur.
4. Pour les autres membres, utilisez Paramètres → Équipe & accès : création avec email de choix du mot de passe, ou rattachement explicite d’un compte Auth existant. Les rôles et activations se gèrent dans l’application. Les comptes clients PIN restent distincts ; le dernier administrateur et votre propre accès sont protégés. Voir `HOPE_ADMIN.md`.

## URLs d’authentification

Dans Authentication → URL Configuration → Redirect URLs, autorisez les URLs absolues de la prévisualisation et du déploiement pour `/auth/callback` et `/reset-password`. Les envois de réinitialisation réalisés par l’application précisent toujours l’origine courante et `/reset-password` ; ne modifiez pas Site URL pour corriger un retour local.

## Sécurité

- `profiles` a RLS et des grants explicites ; aucun accès anonyme.
- Un utilisateur lit son profil. Seul un administrateur actif peut gérer les profils.
- Aucun utilisateur ne peut se promouvoir via une modification de ses métadonnées personnelles.
- Les fonctions `hope_current_role` et `hope_ensure_profile` sont distinctes des fonctions de l’autre application présente dans ce projet Supabase.
- Les tables existantes et leurs triggers n’ont pas été modifiés. Le projet contient notamment déjà une table `clients` d’un autre domaine : ne pas la réutiliser pour le studio sans vérifier ce partage.

## Périmètre livré

Étapes 0 à 4 : thème clair/sombre, accès authentifié depuis `/` (visiteur vers `/admin/login`, client actif vers `/client`, équipe autorisée vers `/admin` après validation), site vitrine séparé sur `/studio`, layouts des quatre espaces, authentification de l’équipe, récupération de mot de passe, profils et accès par rôle. Il n’y a pas de portail de cartes d’accès anonyme sur `/`.

Module Matériel opérationnel sur `/admin/materiel` : 14 catégories et 11 équipements initiaux, cartes/tableau, recherche et filtres, fiches, fournisseurs, photos compressées et prise de photo, justificatifs privés, affectation aux comptes équipe, amortissement linéaire, journal automatique, interventions payantes, QR imprimables, CSV et impression PDF.

Le bucket privé `equipment-photos` contient les photos et factures ; les colonnes `photos` et `facture_url` stockent des chemins, convertis en URLs signées à l’affichage. Les utilisateurs admin/gestionnaire peuvent écrire ; les photographes peuvent uniquement consulter. `hope_team_directory` expose uniquement les noms et identifiants des comptes équipe pour les affectations ; le rattachement aux membres sans compte utilise désormais `equipment.affecte_membre_id` et l’annuaire minimal `hope_equipment_directory`.

Module Finances opérationnel sur `/admin/finances` : journal USD/CDF et reçus privés (`receipts`), budgets, charges, épargne, patrimoine, rapports mensuels/annuels et CSV/PDF. Admin écrit, gestionnaire lit, photographe/client n’ont aucun accès. Aucun taux ni mouvement fictif n’est initialisé. Configurer un taux réel dans « Taux USD/CDF » pour saisir du CDF ; son effet s’étend jusqu’au prochain taux. `transactions.montant_usd` et `taux_utilise` sont calculés côté base et figés sauf modification du montant/date/devise d’une écriture manuelle.

`hope_add_equipment_event` prend maintenant `p_mode` en plus des six paramètres initiaux. Une réparation payante et sa transaction de sortie sont créées atomiquement. `hope_post_repair` permet de reprendre les réparations antérieures marquées `finance_pending`, puis remplit `transaction_id` et désactive ce marqueur. `hope_post_acquisition` crée un achat sur confirmation admin depuis la fiche ou le patrimoine. Le couple `(source_type, source_id)` est unique : réutiliser cet invariant pour la paie (`remuneration`) et les paiements de réservation (`booking`). Les colonnes `membre_id`/`client_id` référencent désormais `team_members` et `hope_clients` ; ne jamais référencer la table `clients` de l’autre application.

L’épargne reste en devises réelles : un dépôt requiert un solde suffisant dans sa caisse/devise et un retrait requiert une réserve suffisante dans sa devise. Les transferts sont sérialisés côté base. `hope_transfer_month_savings(p_month,p_mode,p_devise)` propose le pourcentage d’un mois terminé, comptabilisé aujourd’hui, une fois par mois. Les écritures d’épargne se corrigent par mouvements inverses et les écritures liées sont protégées. La caisse historique USD est la somme des équivalents figés ; les soldes natifs USD/CDF sont également affichés. La valeur USD actuelle de l’épargne utilise les réserves natives et le taux du jour, sans fausse conversion entre caisses.

Module Capital humain opérationnel sur `/admin/equipe` : fiches et portraits privés, trois associés fondateurs, salaires mensuels, primes, indemnités, avances reportables, participations et cachets, paiement atomique dans Finances, fiches de paie PDF, coûts humains et simulation des parts associés. Accès admin uniquement. Voir `HOPE_TEAM.md` pour les règles de paie et les intégrations avec les prochaines étapes. Le compte confirmé `mwangalafabrice@gmail.com` est administrateur actif, conformément à la demande explicite du propriétaire ; le rôle Owner de Supabase ne donne pas automatiquement ce rôle dans l’application.

Module Clients et Réservations opérationnel : `/admin/clients`, `/admin/reservations`, connexion client PIN sur `/client/login`, prestations/reçus et profil personnel, cartes QR/WhatsApp, catalogue et demandes sur `/studio#reservation`, conflits de ressources et acomptes atomiques. Voir `HOPE_BOOKINGS.md` pour la sécurité et l’isolation des comptes Auth du projet partagé.

Livraison opérationnelle sur `/admin/albums`, raccordée aux clients et réservations, et `/client/albums`. Événements sur `/admin/evenements` : galeries réservées aux clients invités, accès par code privé facultatif sur `/e/:code`, participation de l’équipe raccordée. Médias originaux dans le bucket privé `hope-deliveries`, publication et passage de réservation à « Livré » atomiques, expiration et historique. Voir `HOPE_DELIVERY.md` pour les permissions et limites.

Centre QR (`/admin/qr`) et Paramètres (`/admin/parametres`) opérationnels, admin uniquement : QR suivis, révocation, SVG/PNG, planches/affiches PDF, identité/logo, accès équipe et emails, taux/épargne, conservation et purge manuelle après grâce, journal immuable et exports. Voir `HOPE_ADMIN.md` pour les parcours, prérequis email/URLs Auth et origine de production des QR.

PWA implémentée dans le code : installation, instructions par navigateur, avis réseau et mises à jour soumises à l’accord de l’utilisateur. Le worker de production conserve uniquement les icônes publiques et l’écran informatif hors connexion, jamais les données privées, sessions, API ou callbacks. Aucun envoi différé hors ligne ni notification push. L’installation et les mises à jour nécessitent une recette sur l’adresse HTTPS publiée, hors aperçu de développement.

Le calendrier propose l’export ICS, les fiches de préparation et les devis imprimables ; les relances WhatsApp restent manuelles. Les devis envoyés ne sont pas archivés/acceptés électroniquement et aucun contrat signé n’est créé.

La recherche biométrique n’est pas commencée : service et règles de consentement/conservation à définir ; aucun selfie collecté. Les illustrations éditoriales ne sont pas des photos du studio ni de clients.

Voir `HOPE_RELEASE.md` pour les fonctions restantes, les dépendances de service, les tests par rôle et la recette de sauvegarde/restauration. Les descriptions de modules et anciennes vérifications ci-dessous ne prouvent pas l’état actuel du projet Supabase ni la réussite des parcours réels.

## Vérification manuelle

- Ouvrir `/admin` sans session : retour à la connexion.
- Connexion avec l’adresse fondatrice confirmée : accès administrateur.
- Profil photographe : matériel, albums et événements uniquement, en plus de la vue d’ensemble. Accès direct à `/admin/finances` refusé.
- Profil gestionnaire : pas de capital humain, QR ou paramètres. Les permissions de lecture/écriture des futurs modules seront ajoutées à leurs tables à leur création.
- Profil client ou inactif : accès équipe refusé.
- Lien de récupération valide : choix d’un nouveau mot de passe avant la navigation interne.
- Bascule du thème et ouverture/repli du menu mobile.
