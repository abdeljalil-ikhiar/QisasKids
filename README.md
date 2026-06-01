# Qisas Kids

Application mobile educative islamique pour enfants.

Stack cible:

- Mobile: React Native / Expo, iOS et Android.
- Backend: Laravel API + MySQL.
- Contenu dynamique: histoires, quiz, du'as, profils enfants, progression, badges.

## Structure

- `mobile/`: application Expo TypeScript.
- `backend/`: contrat API Laravel source, garde comme reference.
- `backend-app/`: application Laravel executable avec API Qisas Kids integree.
- `docs/`: design system et tokens fournis.

## Mobile

```powershell
cd mobile
npm install
npm run start
```

Pour tester sur telephone avec Expo Go, cree `mobile/.env` avec l'IP de ton PC:

```powershell
EXPO_PUBLIC_API_URL=http://192.168.1.15:8000/api/v1
```

Remplace `192.168.1.15` si Expo affiche une autre IP.

La premiere version contient:

- onboarding court inspire du cahier des charges;
- paywall essai 7 jours / lifetime / mensuel;
- accueil avec les 4 piliers;
- parcours des prophetes;
- lecture d'histoire;
- quiz;
- du'as;
- mode S'endormir;
- profil etoiles/badges;
- Coin Parents avec PIN local configurable et dashboard.
- persistance locale profil/theme;
- API layer vers Laravel;
- helpers audio et notifications.
- creation profil via API quand le backend est lance;
- progression histoire/quiz envoyee au backend;
- dashboard parent connecte aux stats backend;
- contenu mode dormir recupere depuis `/sleep`.
- file d'attente offline pour resynchroniser la progression histoire/quiz;
- notifications configurees depuis le Coin Parents;
- protection des profils enfants lies a un compte parent par token API;
- badges debloques depuis les etoiles cote backend.

## Backend Executable

Le dossier `backend-app/` est l'application Laravel qui tourne vraiment:

```powershell
cd backend-app
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Admin API protection:

```powershell
QISAS_ADMIN_TOKEN=change-me-before-production
```

Send admin requests with `Authorization: Bearer <token>`.

Endpoints principaux:

- `GET /api/v1/health`
- `GET /api/v1/catalog`
- `GET /api/v1/prophets/{prophet}/story`
- `GET /api/v1/duas`
- `GET /api/v1/sleep`
- `POST /api/v1/profiles`
- `GET /api/v1/profiles/{profile}/parent-dashboard`
- `POST /api/v1/profiles/{profile}/progress/story`
- `POST /api/v1/profiles/{profile}/progress/quiz`
- `POST /api/v1/parent-settings`
- `POST /api/v1/subscriptions`
- `POST /api/v1/admin/prophets`
- `POST /api/v1/admin/duas`
- `POST /api/v1/admin/story-pages`
- `POST /api/v1/admin/quiz-questions`

Le dossier `backend/` contient le meme contrat API sous forme compacte pour reference technique.

## Reste A Brancher Avec Comptes Externes

- Validation reelle StoreKit / Google Play Billing.
- Comptes developpeur Apple et Google.
- Fichiers audio finaux et textes valides.
- Politique de confidentialite et CGU finales.
- Authentification admin forte et interface CRUD complete avant production.
- Brouillons legaux dans `docs/PRIVACY_POLICY_DRAFT.md` et `docs/TERMS_DRAFT.md`.

Le paiement reste volontairement en dernier: le paywall existe deja cote mobile, et le backend a un endpoint `subscriptions` en attente de verification store.

## Regles Produit

- Aucune publicite.
- Aucun lien externe sortant dans l'espace enfant.
- Aucune representation visuelle de prophete: pas de visage, silhouette, dos, personnage.
- Les illustrations doivent utiliser uniquement des symboles, paysages, objets, calligraphie.
- Les etoiles sont la seule monnaie de progression; badges et niveaux en decoulent.

## Phase 1

La phase 1 cible les 6 premiers prophetes et les modules coeur:

- onboarding;
- histoires + audio;
- quiz;
- mode S'endormir;
- du'as;
- Coin Parents;
- paiement in-app;
- notifications;
- conformite RGPD/COPPA.
