# HOPE CONCEPT — Finalisation et recette de mise en service

## État et limites de cette vérification

Cette checklist distingue les fonctions présentes dans le code, les contrôles locaux et les validations à effectuer sur les services réels. Elle n'atteste ni un déploiement, ni l'état actuel des tables, politiques, emails ou sauvegardes Supabase.

L'organisation Supabase liée est actuellement inaccessible à l'assistant. Reconnecter cette organisation dans Dyad avant toute opération sur la base, les fonctions serveur, le stockage ou les comptes. Conserver le projet existant : il est partagé avec une autre application. Ne pas recréer ses tables ni remplacer ses fonctions. Aucune migration manuelle n'est autorisée pendant la déconnexion.

## 1. Fonctions présentes à ne pas refaire

- Gestion du matériel, finances USD/CDF, équipe et paie, clients et réservations, acomptes, reçus et livraison d'albums.
- Galeries d'événements accessibles aux clients invités ou par capacité privée activée. Le code invités donne accès à la galerie entière, pas uniquement aux photos d'une personne.
- Devis imprimable depuis la réservation : pas de version envoyée archivée, de preuve d'acceptation ou de contrat signé.
- Relances WhatsApp manuelles : pas d'envoi programmé, d'historique d'envoi ni d'échéance de paiement persistante.
- Export ICS du calendrier : pas de synchronisation avec un compte externe.
- PWA installable et mises à jour approuvées par l'utilisateur : cache limité aux icônes publiques et à l'écran informatif hors connexion. Pas de cache métier, de file d'écritures hors ligne ni de notifications push.
- Configuration de l'origine de production : le formulaire Identité valide une origine HTTPS sans chemin, identifiants, paramètres ni fragment.
- Export JSON du studio : données et métadonnées seulement ; pas de fichiers binaires, comptes Auth ou restauration automatique.
- Recherche par selfie non activée. Aucun selfie ni descripteur facial n'est collecté.

## 2. Ordre de travail et conditions de démarrage

1. Reconnecter l'organisation Supabase existante, puis vérifier schéma, fonctions, grants et RLS sans toucher à l'autre application.
2. Valider les parcours actuels avec des données de test isolées avant d'ajouter de nouvelles écritures métier.
3. Mettre en place et tester les sauvegardes et leur restauration avant toute modification de schéma.
4. Livrer les devis numérotés, archivés et acceptables, puis les contrats et signatures.
5. Livrer les échéances et relances automatiques avec un service d'envoi configuré.
6. Configurer HTTPS, emails et QR ; réaliser la recette sur appareils réels.
7. Connecter notifications push et calendrier externe. Traiter la biométrie séparément après choix du service et validation des règles de consentement.

Ne pas simuler signatures, acceptations, envois ou biométrie dans localStorage. Les nouvelles fonctions doivent être complètes et vérifiables, avec autorisation serveur et stockage approprié.

### Choix de finalisation confirmés

- Contrats : signature électronique simple dans l’espace client, document figé et preuve de validation. Ne pas la présenter comme une signature qualifiée ou certifiée par un prestataire.
- Rappels : email ET WhatsApp Business API. Configurer un service d’envoi d’emails métier et l’accès WhatsApp Business avant les tests d’envoi ; le SMTP des emails Auth n’atteste pas un service de rappels opérationnel.
- Calendriers : Google Calendar ET Microsoft Outlook, avec deux connexions OAuth révocables et des jetons serveur privés. Les accès aux comptes et configurations OAuth ne sont pas encore disponibles.
- Recherche par selfie : le propriétaire laisse le choix technique. Décision de priorité : reporter cette fonction après la recette du circuit commercial. Ne pas engager de service biométrique ni collecter de selfies avant validation de l’hébergement, du consentement, des coûts et de la suppression.
- Notifications push : conserver une permission volontaire et des abonnements liés au compte ; aucune notification ni clé privée n’est créée pendant la déconnexion Supabase.

Ces choix définissent le périmètre ; ils ne constituent pas une implémentation ni une connexion effective des services.

## 3. Critères de livraison des fonctions nouvelles

### Devis archivés et acceptés — non implémenté

- Numéro attribué de façon atomique et unique, même en cas de requêtes concurrentes ou répétées.
- Version envoyée figée : identité du studio et du client, prestations, prix, devise, validité et conditions.
- États brouillon, envoyé, accepté, refusé et expiré avec transitions autorisées côté serveur.
- L'acceptation du client porte sur une version précise, identifie le compte autorisé et conserve une date serveur.
- Un client ne consulte et ne valide que ses propres devis. Une réservation modifiée ne réécrit pas le devis déjà envoyé.
- PDF archivé dans un stockage privé, rendu par URL signée. Relance ou nouvel export ne produit pas de double acceptation.

### Contrats et signatures — non implémenté

- Choisir le niveau de signature nécessaire et faire valider les conditions : une image dessinée seule ne garantit pas une signature juridiquement qualifiée.
- Figer les conditions de couverture, lieux, horaires, prix, livrables, délais et règles d'annulation convenus.
- Présenter le document intégral au client avant son consentement explicite et la signature.
- Conserver document/version, preuve d'identité disponible, date serveur et preuve de validation dans un stockage privé.
- Protéger les documents signés contre la réécriture ; toute nouvelle version suit un nouveau circuit de validation.
- Maintenir les permissions métier et l'isolation entre clients. Ne pas enregistrer de signature en clair dans les logs ou exports généraux.

### Échéances et relances automatiques — non implémenté

- Enregistrer les échéances et modalités convenues ; un solde restant n'est pas automatiquement un retard.
- Configurer un fournisseur d'envoi et les autorisations nécessaires. Un lien wa.me ne permet pas un envoi automatique.
- Stocker planning, état d'envoi, identifiant fournisseur, tentatives et erreurs sans recopier les secrets dans les journaux.
- Dédupliquer chaque notification par événement métier, destinataire et canal ; gérer les reprises et les requêtes concurrentes.
- Annuler les rappels devenus inutiles après paiement, annulation ou retrait de consentement, et revérifier l'état avant l'envoi.
- Distinguer message programmé, transmis au fournisseur, délivré et échoué selon les preuves réellement disponibles.

### Recherche par selfie — non implémenté, phase distincte

- Choisir le service et l'hébergement, puis définir consentement spécifique, finalité, conservation et suppression.
- Autorisation limitée à l'événement concerné. Le consentement général d'un profil ne déclenche pas le traitement.
- Ne pas collecter de selfie avant le consentement explicite. Aucun gabarit biométrique en cache PWA, localStorage ou journal applicatif.
- Prévoir retrait du consentement, suppression vérifiable et traitement des erreurs ou faux positifs.
- Tester les limites de rapprochement ; ne pas promettre une identification certaine ou laisser la recherche ouvrir des galeries non autorisées.

### Notifications push — non implémenté

- Demande de permission volontaire, abonnements rattachés au bon compte et retrait possible.
- Clés privées exclusivement serveur ; aucune donnée sensible dans le contenu affiché sur un écran verrouillé.
- Révoquer ou dissocier l'abonnement lors de la déconnexion et revérifier les droits avant l'envoi.
- Conserver la politique PWA actuelle : aucun cache de sessions, routes privées, API ou fichiers privés.

### Synchronisation calendrier — non implémenté

- Choisir le fournisseur et le sens de synchronisation avant de définir les permissions OAuth minimales.
- Implémenter le callback public de l'application ; stocker les secrets et jetons de renouvellement côté serveur uniquement.
- Utiliser un identifiant stable par réservation et calendrier ; modification et annulation ne doivent pas créer de doublons.
- Préserver UTC+2, les périodes multijours et la distinction entre réservation et galerie informative.
- Prévoir révocation, renouvellement et erreurs fournisseur. L'export ICS manuel reste clairement distinct.

## 4. Matrice de recette des accès

Les protections de route ne remplacent pas les contrôles serveur : tester aussi les requêtes directes autorisées/refusées. Grants et RLS sont deux couches indépendantes.

| Profil | Vérifications attendues |
| --- | --- |
| Visiteur | `/` mène à la connexion ; les données administratives sont refusées. `/studio` et les demandes publiques restent disponibles selon leurs limites serveur. |
| Administrateur actif | Gestion des modules, comptes et paramètres. Impossible de retirer son propre accès ou le dernier administrateur. |
| Gestionnaire actif | Clients/réservations et matériel autorisés ; finances en lecture seule. Capital humain, centre QR et paramètres privés refusés. |
| Photographe actif | Matériel en lecture ; albums/événements autorisés selon les règles du module. Finances, gestion clients et comptes refusées. |
| Client actif | Uniquement ses prestations, reçus, profil, albums et événements où il est invité ; aucune note interne, finance studio ou fiche d'un autre client. |
| Compte inactif | Données et opérations privées refusées, y compris depuis une session précédemment ouverte. |
| Invité par code | Uniquement la galerie associée au code actif et non expiré. Tester code invalide, désactivé, renouvelé et galerie retirée. Une URL déjà signée peut survivre au retrait au maximum selon sa courte durée de validité. |

## 5. Recette métier réelle — à effectuer après reconnexion

Utiliser des données isolées et identifiables, sans envoyer de messages aux vrais clients. Ne pas réaliser de purges destructives ni de tests financiers irréversibles sur les données de production.

- Demande publique : arrivée dans l'équipe sans création silencieuse de réservation confirmée ou de compte client.
- Conversion : rattachement au bon client, choix service, couverture, période et ressources disponibles.
- Conflit : confirmation refusée en cas de chevauchement réel, y compris multijour ; une galerie ne réserve pas de ressources.
- Paiement : deux acomptes distincts donnent deux écritures ; rejouer le même paiement ne le double pas ; surpaiement refusé.
- Finance : préserver devise native et snapshot USD ; accès gestionnaire en lecture, client/photographe refusés.
- Livraison : publication vide refusée ; publication valide et statut livré cohérents ; dépôt partiel repris sans doublonner les médias.
- Client : visibilité limitée à ses albums et reçus, téléchargement réel, expiration et retrait d'accès contrôlés.
- Email : invitation, récupération et lien expiré testés dans une boîte réelle ; choix du nouveau mot de passe avant navigation privée.
- Journal : opérations tracées, sans secrets, PIN ou copies de signatures.

Pour chaque cas, consigner résultat observé, date, environnement, rôle et référence non sensible. Les validations TypeScript ou les anciennes vérifications SQL ne suffisent pas à déclarer ces parcours réussis aujourd'hui.

## 6. HTTPS, appareils et publication — à vérifier en conditions réelles

- Configurer l'adresse publique définitive dans Paramètres → Identité avant l'impression des QR.
- Autoriser les URLs absolues de l'application pour `/auth/callback` et `/reset-password` dans Supabase Auth ; ne pas modifier Site URL pour masquer un callback incorrect.
- Vérifier SMTP, expéditeur et limites d'envoi ; les clés ne doivent pas être saisies dans un formulaire public.
- Tester lien QR imprimé depuis Android et iPhone, avec/sans session, sans PIN dans le QR.
- Tester PWA depuis l'adresse HTTPS publiée, hors iframe de développement : installation, lancement, perte du réseau, mise à jour acceptée/refusée et maintien d'un formulaire non enregistré.
- Tester Android 360–430 px et tablettes 768–1024 px, portrait/paysage et texte agrandi : onglets, formulaires, dialogues, noms longs et défilement local des tableaux.

## 7. Sauvegarde et restauration — non validées

- Sauvegarde PostgreSQL et données Auth par un mécanisme serveur/provider autorisé, avec contrôle d'accès et chiffrement adaptés.
- Copie séparée des fichiers privés et correspondance avec les chemins stockés en base ; une sauvegarde de base seule n'inclut pas nécessairement les objets Storage.
- Conservation sûre des paramètres de déploiement et secrets dans un gestionnaire prévu pour cela, jamais dans un export navigateur ou ce document.
- Définir fréquence, rétention, responsable, délai de reprise acceptable et perte maximale de données acceptable.
- Tester une restauration dans un environnement isolé avant de la déclarer utilisable ; contrôler connexions, fichiers, réservations, finances et absence de doublons.
- Préserver explicitement les tables et fonctions de l'autre application du projet partagé. Ne pas lancer de restauration destructive sur ce projet pour vérifier la procédure.

## Références

- `HOPE_SETUP.md` : première connexion, Auth et modules.
- `HOPE_BOOKINGS.md` : réservations, paiements et isolation des clients.
- `HOPE_DELIVERY.md` : galeries, fichiers privés et expiration.
- `HOPE_ADMIN.md` : identité HTTPS, QR, comptes, conservation et exports.
- `src/pwa/` et `src/components/pwa/` : comportement PWA actuel.
