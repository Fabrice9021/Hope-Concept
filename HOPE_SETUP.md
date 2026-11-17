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

Thème clair/sombre, site public de présentation, layouts des quatre espaces, navigation responsive, authentification de l’équipe, récupération de mot de passe, profils et accès par rôle.

Les pages client et événement ne donnent accès à aucune donnée privée. Les modules 1 à 7, la connexion PIN, la livraison, la reconnaissance faciale et l’installation PWA ne sont pas encore développés. Les illustrations éditoriales ne sont pas des photos du studio ni de clients.

## Vérification manuelle

- Ouvrir `/admin` sans session : retour à la connexion.
- Connexion avec l’adresse fondatrice confirmée : accès administrateur.
- Profil photographe : matériel, albums et événements uniquement, en plus de la vue d’ensemble. Accès direct à `/admin/finances` refusé.
- Profil gestionnaire : pas de capital humain, QR ou paramètres. Les permissions de lecture/écriture des futurs modules seront ajoutées à leurs tables à leur création.
- Profil client ou inactif : accès équipe refusé.
- Lien de récupération valide : choix d’un nouveau mot de passe avant la navigation interne.
- Bascule du thème et ouverture/repli du menu mobile.
