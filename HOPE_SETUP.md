# HOPE CONCEPT — Étape 0

## Première connexion de l’équipe

L’application n’a pas envoyé d’invitation automatiquement et ne comporte pas d’inscription publique.

1. Dans Supabase → Authentication → Users, créez ou invitez le compte `gracendala2@gmail.com`. Si ce compte existe déjà dans ce projet, utilisez-le sans le recréer.
2. Pour une invitation, utilisez comme URL de retour l’URL absolue de cette application suivie de `/reset-password`, si l’interface permet de la préciser. La page permet de choisir le mot de passe. Un retour contenant `type=invite` est également dirigé vers cette page.
3. Après confirmation de l’adresse et connexion, le profil de cette adresse fondatrice reçoit le rôle `admin`. Ce contrôle s’appuie sur l’adresse confirmée de Supabase Auth, jamais sur des métadonnées fournies par le navigateur.
4. Pour les autres membres, créez ou invitez leur compte Auth. Après leur première connexion, un profil `client` est créé sans accès à l’administration. Dans Table Editor → profiles, attribuez ensuite le rôle `gestionnaire` ou `photographe` (ou `admin` pour un autre administrateur). La gestion des invitations et rôles depuis l’application est prévue à l’étape 7.

## URLs d’authentification

Dans Authentication → URL Configuration → Redirect URLs, autorisez les URLs absolues de la prévisualisation et du déploiement pour `/auth/callback` et `/reset-password`. Les envois de réinitialisation réalisés par l’application précisent toujours l’origine courante et `/reset-password` ; ne modifiez pas Site URL pour corriger un retour local.

## Sécurité

- `profiles` a RLS et des grants explicites ; aucun accès anonyme.
- Un utilisateur lit son profil. Seul un administrateur actif peut gérer les profils.
- Aucun utilisateur ne peut se promouvoir via une modification de ses métadonnées personnelles.
- Les fonctions `hope_current_role` et `hope_ensure_profile` sont distinctes des fonctions de l’autre application présente dans ce projet Supabase.
- Les tables existantes et leurs triggers n’ont pas été modifiés. Le projet contient notamment déjà une table `clients` d’un autre domaine : ne pas la réutiliser pour le studio sans vérifier ce partage.

## Périmètre livré

Étapes 0 à 2 : thème clair/sombre, portail d’accès sur `/`, site vitrine séparé sur `/studio`, layouts des quatre espaces, authentification de l’équipe, récupération de mot de passe, profils et accès par rôle.

Module Matériel opérationnel sur `/admin/materiel` : 14 catégories et 11 équipements initiaux, cartes/tableau, recherche et filtres, fiches, fournisseurs, photos compressées et prise de photo, justificatifs privés, affectation aux comptes équipe, amortissement linéaire, journal automatique, interventions payantes, QR imprimables, CSV et impression PDF.

Le bucket privé `equipment-photos` contient les photos et factures ; les colonnes `photos` et `facture_url` stockent des chemins, convertis en URLs signées à l’affichage. Les utilisateurs admin/gestionnaire peuvent écrire ; les photographes peuvent uniquement consulter. `hope_team_directory` expose uniquement les noms et identifiants des comptes équipe pour les affectations ; le rattachement aux membres sans compte viendra au module Capital humain.

Module Finances opérationnel sur `/admin/finances` : journal USD/CDF et reçus privés (`receipts`), budgets, charges, épargne, patrimoine, rapports mensuels/annuels et CSV/PDF. Admin écrit, gestionnaire lit, photographe/client n’ont aucun accès. Aucun taux ni mouvement fictif n’est initialisé. Configurer un taux réel dans « Taux USD/CDF » pour saisir du CDF ; son effet s’étend jusqu’au prochain taux. `transactions.montant_usd` et `taux_utilise` sont calculés côté base et figés sauf modification du montant/date/devise d’une écriture manuelle.

`hope_add_equipment_event` prend maintenant `p_mode` en plus des six paramètres initiaux. Une réparation payante et sa transaction de sortie sont créées atomiquement. `hope_post_repair` permet de reprendre les réparations antérieures marquées `finance_pending`, puis remplit `transaction_id` et désactive ce marqueur. `hope_post_acquisition` crée un achat sur confirmation admin depuis la fiche ou le patrimoine. Le couple `(source_type, source_id)` est unique : réutiliser cet invariant pour la paie (`remuneration`) et les paiements de réservation (`booking`). Les colonnes `membre_id`/`client_id` attendent les tables propres au studio ; ne jamais référencer la table `clients` de l’autre application.

L’épargne reste en devises réelles : un dépôt requiert un solde suffisant dans sa caisse/devise et un retrait requiert une réserve suffisante dans sa devise. Les transferts sont sérialisés côté base. `hope_transfer_month_savings(p_month,p_mode,p_devise)` propose le pourcentage d’un mois terminé, comptabilisé aujourd’hui, une fois par mois. Les écritures d’épargne se corrigent par mouvements inverses et les écritures liées sont protégées. La caisse historique USD est la somme des équivalents figés ; les soldes natifs USD/CDF sont également affichés. La valeur USD actuelle de l’épargne utilise les réserves natives et le taux du jour, sans fausse conversion entre caisses.

Les pages client et événement ne donnent accès à aucune donnée privée. Les modules 3 à 7, la connexion PIN, la livraison, la reconnaissance faciale et l’installation PWA restent à développer dans l’ordre. Les illustrations éditoriales ne sont pas des photos du studio ni de clients.

## Vérification manuelle

- Ouvrir `/admin` sans session : retour à la connexion.
- Connexion avec l’adresse fondatrice confirmée : accès administrateur.
- Profil photographe : matériel, albums et événements uniquement, en plus de la vue d’ensemble. Accès direct à `/admin/finances` refusé.
- Profil gestionnaire : pas de capital humain, QR ou paramètres. Les permissions de lecture/écriture des futurs modules seront ajoutées à leurs tables à leur création.
- Profil client ou inactif : accès équipe refusé.
- Lien de récupération valide : choix d’un nouveau mot de passe avant la navigation interne.
- Bascule du thème et ouverture/repli du menu mobile.
