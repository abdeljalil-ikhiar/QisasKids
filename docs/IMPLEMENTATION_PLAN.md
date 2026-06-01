# Plan D'Implementation

## Mobile

1. Remplacer la navigation interne par React Navigation.
2. Brancher toutes les mutations progression sur l'API Laravel. Fait pour histoire/quiz avec queue offline.
3. Ajouter progression offline minimale avec resynchronisation. Fait via `mobile/src/services/progressSync.ts`.
4. Remplacer les placeholders audio par les vrais fichiers.
5. Completer les notifications configurees depuis le Coin Parents. Fait pour rappels histoire/sommeil.
6. Integrer RevenueCat ou wrappers StoreKit/Google Play Billing selon choix final. Exclu de cette passe, a garder pour la derniere phase.

## Backend

1. Continuer depuis `backend-app/`, l'application Laravel executable.
2. Ajouter Sanctum et l'auth parent. Auth token actuelle renforcee; migration Sanctum reste option production.
3. Ajouter policies: parent ne voit que ses profils enfants. Fait via controles token sur profils/dashboard/progression.
4. Proteger les endpoints admin et ajouter interface CRUD. Token admin existe; auth forte/interface CRUD complete restent production.
5. Ajouter verification receipts achat in-app. Exclu de cette passe.
6. Ajouter exports PDF et tableau de bord parent. Dashboard connecte; export PDF reste a faire.

## Contenu

1. Integrer les 6 premiers prophetes.
2. Verifier chaque texte avec les sources fournies.
3. Ajouter 5 questions par histoire.
4. Ajouter audio MP3/AAC optimise mobile.
5. Controler tous les visuels: aucun prophete represente.
