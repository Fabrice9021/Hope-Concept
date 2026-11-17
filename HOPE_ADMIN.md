# HOPE CONCEPT — Centre QR et paramètres

## Centre QR (`/admin/qr`, admin uniquement)

- QR suivis pour le site du studio, la réservation publique, les cartes clients, le matériel et les événements.
- Un QR par `(source_type, source_id)` : enregistrer une destination existante renomme le QR sans changer son lien. Les cartes clients créées depuis leurs fiches utilisent également ces QR suivis ; admin/gestionnaire peut préparer une carte, sans accès au centre de gestion pour le gestionnaire.
- Recherche, filtres de type/disponibilité, périodes 7/30/90/365 jours, compteurs, dernières ouvertures, export CSV journalisé. Le compteur représente des ouvertures du lien, pas des visiteurs uniques ni des scans physiques garantis.
- Copie du lien, exports SVG et PNG (1024 px), trois couleurs contrastées, tailles d’aperçu, sélection multiple, affiches et planches A4 imprimables/enregistrables en PDF. Correction QR niveau H et marge blanche.
- Activation/désactivation et rotation. La rotation du jeton invalide les anciens supports imprimés ; la désactivation peut être annulée.
- Le lien `/q/:token` est une capacité publique aléatoire, mais pas une connexion. La fonction `studio-qr` valide la destination côté serveur et ne produit que des routes internes autorisées. Le matériel exige toujours une session équipe ; après connexion email/mot de passe, la fiche du matériel est retrouvée. Un client doit encore saisir son PIN.
- Un QR événement dépend de la publication, de l’expiration et de l’activation du code invités. La rotation du code invités ne remplace pas le jeton QR : la destination est résolue à chaque ouverture. Pour retirer un support QR imprimé, désactiver/renouveler le QR dans le centre.
- Les anciens QR directs de matériel et les anciennes cartes imprimées restent utilisables, mais leurs liens directs ne sont pas comptabilisés. Réimprimer depuis le centre pour obtenir le suivi.
- L’origine HTTPS définitive se configure dans Paramètres → Identité. Sans origine, le navigateur courant sert de base. Configurer l’origine de production avant d’imprimer pour les clients ; un domaine de prévisualisation ne devient pas automatiquement un domaine de production.

## Paramètres (`/admin/parametres`, admin uniquement)

### Identité

Nom, signature, email, téléphone/WhatsApp, adresse, origine de production et logo public (PNG/JPEG/WebP, 2 Mo et 4096 px maximum par côté). La marque de navigation, coordonnées publiques, cartes/QR et noms des principaux documents sont raccordés. `hope_studio_settings` est la seule table de paramètres publique : elle ne contient aucun secret ni donnée d’accès. Le logo est dans `hope-brand`, distinct des buckets privés des médias et justificatifs.

### Équipe et accès

Liste des comptes équipe avec email, rôle, activité et dernière connexion Auth. Nom/rôle/activation sont modifiables ; les sessions existantes sont soumises aux contrôles serveur immédiatement et les profils sont réactualisés côté navigateur toutes les 30 secondes. Le dernier admin et le retrait de son propre accès sont protégés par trigger. Les profils ne se suppriment pas : les désactiver.

Création d’un nouveau compte avec mot de passe cryptographiquement aléatoire, non exposé, et email Auth pour choisir son mot de passe. L’API Admin confirme/provisionne le compte ; l’accès au lien email est nécessaire pour connaître un mot de passe utilisable. Les nouveaux comptes portent le marqueur serveur d’isolation Auth existant `hope_client: true` et `hope_team: true`, afin que le trigger déjà en place retire uniquement la ligne agent fraîchement générée par l’autre application. Leur rôle studio vient exclusivement de `profiles`.

Un compte Auth existant n’est rattaché que via le choix explicite de l’administrateur. Son mot de passe et les rôles de l’autre application ne sont pas changés. Un compte studio client PIN ne peut pas devenir un compte équipe. L’envoi d’un nouveau lien de mot de passe est une action distincte et avertit qu’un compte Auth peut être partagé.

`studio-settings` vérifie le JWT réel puis le profil admin actif. Les emails précisent l’URL absolue `/reset-password` de cette application. L’origine et la route reçues sont contrôlées ; Supabase doit également autoriser les URLs de preview/production. SMTP, limites d’envoi et allowlist Auth sont des prérequis du service Supabase, pas des secrets stockés dans l’interface. Si un email échoue après création, le compte reste visible et l’interface permet de renvoyer l’accès ; aucune prétendue invitation réussie n’est affichée.

### Finances

Taux de change via `exchange_rates` et règles d’épargne existantes, avec synchronisation du module Finances. Les transactions passées gardent leurs snapshots ; USD/CDF et les caisses natives ne sont jamais fusionnés. Modifier une règle ne déclenche aucun mouvement. Français, UTC+2 et USD/CDF restent les conventions fixes des modules existants.

### Conservation

Choix prudent : expiration bloque l’accès, originaux conservés, aucune suppression automatique. Durée des nouveaux événements : 90 jours initialement ; albums liés aux réservations : durée du service. Délai de grâce initial : 30 jours, configurable entre 7 et 365 jours. Les valeurs ne changent pas l’expiration des albums déjà créés.

Purge manuelle après grâce, inventaire du nombre/poids et confirmation `PURGER`. Un verrou `purge_pending` bloque toute republication/modification pendant la purge. Les suppressions de stockage réussies sont ensuite retirées des métadonnées ; les erreurs sont signalées et une purge partielle se reprend. Les fiches d’albums, réservations, reçus, rémunérations, écritures et historiques restent conservés. Aucun selfie n’est collecté.

### Journal et exports

`hope_audit_log` est consultable/exportable uniquement par admin, sans INSERT/UPDATE/DELETE/TRUNCATE depuis le navigateur. Triggers séparés des triggers métier existants : paramètres, QR, profils, clients, réservations/paiements, matériel/fournisseurs, finance/budgets/épargne, équipe/paie, événements/médias et activité clients. Aucun événement antérieur à l’activation n’est reconstitué. Le journal stocke les actions et noms des champs changés, pas les secrets ni copies complètes de fiches clients. Les événements serveur peuvent avoir un auteur système ; les actions administratives privilégiées ont aussi une entrée nominative. Les ouvertures QR sont dans `hope_qr_scans`, sans IP, et les téléchargements gardent leur journal Livraison.

Filtres par période/module/auteur/action, pagination de 50 entrées et CSV complet de la sélection. Les exports JSON du studio et CSV de journal/QR sont eux-mêmes journalisés.

Export JSON des tables studio uniquement, avec métadonnées de fichiers mais sans fichiers binaires, Auth, mots de passe, PIN, secrets, codes invités ou jetons QR. C’est un export de données confidentielles, pas une restauration automatique ni une sauvegarde intégrale. Aucun import destructif n’est proposé. Le thème clair/sombre/système est une préférence locale au navigateur.

## Vérifications réalisées

TypeScript et tests SQL avec fixtures entièrement annulées : QR uniques, rotation/révocation, comptage, disponibilité événement, cartes clients gestionnaire, isolation des nouveaux comptes Auth, refus photographe/client/gestionnaire aux paramètres privés, protection des comptes PIN, de son propre accès et du dernier administrateur, journal non supprimable, exports tracés, purge avant grâce refusée, verrou/reprise et conservation des snapshots après changement de taux. Aucun compte, QR, taux, transaction ou fichier fictif conservé.

Les tests SQL ne prouvent pas la délivrance des emails, la lecture d’un QR imprimé par un téléphone, l’export PNG dans tous les navigateurs ou la suppression d’un fichier réel par le service Storage. Ces parcours nécessitent une validation en conditions réelles ; les erreurs sont gérées et visibles.
