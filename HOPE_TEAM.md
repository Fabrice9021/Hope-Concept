# HOPE CONCEPT — Capital humain (étape 3)

## Accès

`/admin/equipe` et `/admin/equipe/:id` sont réservés aux administrateurs actifs, dans l’interface et par RLS. Les fiches du personnel ne confèrent aucun droit de connexion. Le rôle Owner dans l’organisation Supabase ne remplace pas `profiles.role = 'admin'` dans HOPE.

Le compte Auth confirmé `mwangalafabrice@gmail.com` a été explicitement activé comme administrateur à la demande du propriétaire. Son profil est lié à la fiche MWANGWALA NDUWA Fabrice. Le bouton « Actualiser mes droits » relit le profil après une modification des permissions.

## Personnel

Les trois associés fondateurs du cahier des charges sont enregistrés. Les parts, salaires et taux journaliers restent à zéro tant que leurs valeurs réelles ne sont pas renseignées. Les portraits sont des chemins privés dans `team-photos`, affichés avec des URLs signées.

Le matériel peut être affecté à un compte équipe (`equipment.affecte_a`) ou à une fiche du personnel (`affecte_membre_id`), jamais aux deux simultanément. `hope_equipment_directory` expose uniquement les noms et identifiants nécessaires aux affectations aux rôles équipe ; aucune donnée salariale ou coordonnée RH n’y figure.

## Paie

- `hope_generate_payroll(p_month)` crée une seule ligne de salaire par salarié actif et mois, avec un salaire de base positif et une date d’entrée antérieure à la fin du mois. Les lignes déjà créées ne sont pas recalculées.
- Les rémunérations libres à payer peuvent être ajoutées et supprimées. Les cachets préparés depuis une participation et toutes les lignes payées sont protégés.
- `hope_pay_remuneration(p_id,p_date,p_mode,p_reference)` sérialise les paiements, déduit les avances payées disponibles dans la même devise et comptabilise uniquement le net dans les finances. La source unique est `('remuneration', remuneration.id)`.
- Le montant brut reste dans `remunerations.montant`. `hope_advance_deductions` conserve chaque montant absorbé par un salaire. Un reliquat d’avance est déduit du salaire suivant. Aucune conversion implicite des avances n’est effectuée.
- Un salaire entièrement compensé est marqué payé sans transaction à zéro. Toute erreur financière (notamment un taux CDF absent) annule le paiement et les déductions du même appel.
- Le rapport de coût humain suit les sorties réellement payées à la date du paiement, en USD avec les taux figés du journal. Les avances ne sont donc jamais comptées deux fois. La fiche membre affiche également les montants reçus en USD et CDF séparément.
- Les fiches de rémunération payées s’impriment via le navigateur (choisir « Enregistrer en PDF »).

## Prestations et étapes suivantes

Les participations se saisissent actuellement avec un intitulé, une date, un rôle, des heures et un cachet. `hope_assignment_remuneration` prépare une seule rémunération par participation. `assignments.booking_id` référence désormais `hope_bookings` et peut être sélectionné dans une participation. `event_id` reste réservé : ajouter sa clé étrangère et sa sélection avec le module 6. Ne pas les rattacher aux commandes ou clients de l’autre application.

La répartition des bénéfices est une simulation : les parts réelles des associés actifs ne peuvent pas dépasser 100 % au total ; aucune transaction n’est créée.

## Tests serveur

Des tests transactionnels annulés après vérification couvrent : génération unique, paiement idempotent, compensation totale, report d’avance sur deux salaires, interdiction des faux paiements directs, protection des écritures liées, refus RLS et RPC pour gestionnaire/photographe/client et compte inactif. Aucun membre, salaire, taux ou paiement de test n’est conservé.
