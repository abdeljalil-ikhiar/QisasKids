# Qisas Kids — Design System

> Application mobile éducative islamique pour enfants
> Version 1.0 — Mai 2026

---

## 🎯 Brand Principles

1. **Doux & Apaisant** — Tout est arrondi, jamais agressif. Aucune arête vive.
2. **Spirituel & Authentique** — Inspiré de la tradition islamique, sources authentiques.
3. **Joyeux mais Calme** — Engageant pour enfants sans être stimulant à l'excès.
4. **Premium & Soigné** — Qualité éditoriale digne d'un livre jeunesse haut de gamme.
5. **Sécurisant** — Zéro publicité, zéro lien externe, environnement 100% sain.

---

## 🎨 Color Palette

### Thème Jardin (mode jour / lecture active)

| Token | Hex | Usage |
|---|---|---|
| `sage-50` | `#F2F5EE` | Backgrounds très clairs |
| `sage-100` | `#D9E0CF` | Cartes, surfaces secondaires |
| `sage-500` | `#A8B89E` | **Couleur primaire** — boutons, accents |
| `sage-700` | `#7A8770` | Texte sage, icônes |
| `sage-900` | `#4A5443` | Texte foncé sur fond clair |
| `beige-50` | `#FAF6EE` | Background principal mode jour |
| `beige-100` | `#F5EDE0` | Cards, modals |
| `beige-500` | `#E8DCC4` | Surfaces neutres |
| `beige-700` | `#D4C5A8` | Bordures, séparateurs |
| `terracotta-500` | `#C97D5D` | **Couleur accent** — CTA, badges |
| `terracotta-300` | `#E89B7D` | Hovers, états actifs |
| `terracotta-700` | `#9A5C42` | Texte d'accent, liens |
| `gold-500` | `#D4A574` | Étoiles, récompenses, décorations |
| `gold-300` | `#E8C490` | Particules, halos |
| `cream` | `#F5EDE0` | Texte sur fonds sombres |
| `rose` | `#D4A8A0` | Accents tendres, feedback positif |
| `teal` | `#7FA8A3` | Eau, ciel, profondeur |

### Thème Nuit étoilée (mode coucher / S'endormir)

| Token | Hex | Usage |
|---|---|---|
| `night-900` | `#131B33` | Background principal nuit |
| `night-700` | `#1E2A4A` | Cards, surfaces |
| `night-500` | `#2E3D63` | Surfaces élevées |
| `violet-700` | `#3D3458` | Accents nocturnes |
| `violet-500` | `#5A4E7C` | Éléments décoratifs |
| `violet-300` | `#7A6B9C` | Texte violet sur fond sombre |
| `star-gold` | `#F5D785` | Étoiles, lune, accents lumineux |
| `star-cream` | `#F5EDE0` | Texte sur fond nuit |

### Feedback colors

| Token | Hex | Usage |
|---|---|---|
| `success` | `#A8B89E` (sage) | Bonne réponse, validation |
| `error` | `#D4A8A0` (rose doux — JAMAIS rouge agressif) | Erreur bienveillante |
| `warning` | `#D4A574` (gold) | Information, attention |
| `info` | `#7FA8A3` (teal) | Conseils, astuces |

> ⚠️ **Règle stricte** : aucune couleur vive saturée, pas de néon, pas de noir pur. Uniquement des tons terreux et doux.

---

## ✍️ Typography

### Polices

| Rôle | Police suggérée | Fallback | Caractéristiques |
|---|---|---|---|
| **Display (titres enfant)** | Quicksand | Nunito, sans-serif rounded | Arrondi, ludique, lisible |
| **Body (texte courant)** | Inter | -apple-system, sans-serif | Claire, neutre, accessible |
| **Arabic** | Amiri | Lateef, Noto Naskh Arabic | Lisibilité enfant, élégante |
| **Decorative (calligraphie)** | Aref Ruqaa | Reem Kufi | Décorative uniquement |

### Scale typographique

| Token | Size | Line-height | Weight | Usage |
|---|---|---|---|---|
| `display-xl` | 36px | 44px | 700 | Titres écran (Onboarding, Récompenses) |
| `display-lg` | 28px | 36px | 700 | Titres de section principale |
| `display-md` | 22px | 28px | 600 | Titres de carte, modals |
| `body-lg` | 18px | 26px | 500 | Texte des histoires (lecture confortable) |
| `body-md` | 16px | 24px | 400 | Texte courant |
| `body-sm` | 14px | 20px | 400 | Métadonnées, descriptions courtes |
| `caption` | 12px | 16px | 500 | Labels, badges |
| `arabic-lg` | 28px | 44px | 400 | Versets, du'as (Amiri) |
| `arabic-md` | 22px | 36px | 400 | Texte arabe courant |

### Règles
- **3 niveaux d'agrandissement** doivent être supportés (accessibilité)
- **Contraste minimum WCAG AA** sur tous les textes
- **Pas de texte en tout-majuscules** pour les titres enfant (ça fait crier)
- **Tracking légèrement aéré** sur les titres (+0.5px)

---

## 📐 Spacing System

Échelle basée sur **4px** (base unit) :

| Token | Valeur | Usage |
|---|---|---|
| `space-1` | 4px | Espacement très serré (icônes/texte) |
| `space-2` | 8px | Padding interne petit |
| `space-3` | 12px | Espacement entre éléments proches |
| `space-4` | 16px | **Padding standard cartes** |
| `space-5` | 20px | Espacement entre groupes |
| `space-6` | 24px | **Padding écran (mobile)** |
| `space-8` | 32px | Espacement sections |
| `space-10` | 40px | Espacement large |
| `space-12` | 48px | Très large (entre blocs majeurs) |
| `space-16` | 64px | Hero space |

---

## 🔘 Border Radius

| Token | Valeur | Usage |
|---|---|---|
| `radius-sm` | 8px | Petits éléments (badges, tags) |
| `radius-md` | 16px | Boutons, inputs |
| `radius-lg` | 24px | **Cartes (standard)** |
| `radius-xl` | 32px | Modals, panels |
| `radius-2xl` | 40px | Hero cards |
| `radius-full` | 9999px | Avatars, pills, FAB |

> 🎯 **Principe** : tout doit être arrondi. Plus c'est gros, plus le radius est généreux.

---

## 🌑 Shadows

```css
--shadow-sm:  0 1px 2px rgba(74, 84, 67, 0.06);
--shadow-md:  0 4px 12px rgba(74, 84, 67, 0.08);
--shadow-lg:  0 8px 24px rgba(74, 84, 67, 0.10);
--shadow-xl:  0 16px 40px rgba(74, 84, 67, 0.12);

/* Glow doré pour mode nuit / récompenses */
--shadow-glow-gold: 0 0 40px rgba(212, 165, 116, 0.4);
--shadow-glow-star: 0 0 24px rgba(245, 215, 133, 0.6);
```

---

## 🧩 Component Patterns

### Boutons

**Primary CTA** (terracotta)
- Background: `terracotta-500`
- Texte: `cream` ou `white`
- Radius: `radius-md` (16px)
- Padding: 14px 24px
- Min-height: 48px (touch target)
- Hover/Active: `terracotta-300`

**Secondary** (sage outline)
- Background: transparent
- Border: 2px solid `sage-500`
- Texte: `sage-700`
- Mêmes dimensions

**Ghost** (sans bordure)
- Background: `sage-50`
- Texte: `sage-700`

### Cards

```
Background: cream / beige-100
Border-radius: radius-lg (24px)
Padding: space-5 (20px)
Shadow: shadow-md
Border: 1px solid beige-700 (optional, very subtle)
```

### Inputs

```
Background: cream
Border: 2px solid beige-700
Border-radius: radius-md (16px)
Padding: 14px 16px
Min-height: 48px
Focus: border-color terracotta-500, no outline
```

### Bottom Navigation (4 onglets)

- Position: fixed bottom
- Background: cream + backdrop-blur
- Padding: 12px 16px (with safe-area)
- Icons: 24px, sage-700 inactive / terracotta-500 active
- Label: caption (12px) en dessous
- Active state: subtle dot ou underline en terracotta

### Avatar

- Forme: circle (radius-full)
- Sizes: 32px (small) / 48px (medium) / 80px (profil) / 120px (large)
- Border: 3px solid cream (sur fonds sombres)
- Shadow: shadow-md

---

## 🎭 Iconography Rules

- **Style** : line + soft fill, weight 1.5px-2px
- **Coins** : tous arrondis (stroke-linecap: round, stroke-linejoin: round)
- **Taille standard** : 24x24px (touch zone 44x44 minimum)
- **Palette** : utiliser uniquement les tokens définis
- **JAMAIS** : icônes anguleuses, néon, photoréalistes
- **TOUJOURS** : style cohérent à travers toute l'app

---

## 🚫 Strict Visual Rules (NON-NEGOTIABLE)

1. **Aucune représentation visuelle de prophète** (ni visage, ni silhouette, ni dos)
2. **Aucune représentation de visage humain réaliste** (même pour les avatars : animaux/objets uniquement)
3. **Aucun élément effrayant** (pas de figures menaçantes, monstres, violence)
4. **Aucune publicité, aucun tracker tiers visible**
5. **Aucun lien externe sortant**

---

## 🎬 Motion & Animation

### Durations
- `motion-instant` : 100ms (micro-feedback)
- `motion-fast` : 200ms (transitions UI)
- `motion-medium` : 400ms (transitions d'écran)
- `motion-slow` : 800ms (animations contemplatives)

### Easing
- `ease-out-soft` : cubic-bezier(0.16, 1, 0.3, 1) — pour entrées
- `ease-in-soft` : cubic-bezier(0.7, 0, 0.84, 0) — pour sorties
- `ease-magic` : cubic-bezier(0.25, 1.5, 0.5, 1) — pour récompenses (léger overshoot)

### Animations signature
- **Étoiles qui scintillent** : 3s loop, opacity 0.3→1, scale 0.8→1.2
- **Particules dorées** : flottent 8s loop, translate vertical
- **Étoile filante** : 5s loop, trajectoire diagonale
- **Badge unlock** : scale 0→1.2→1 avec halo doré
- **Page transition** : slide horizontal 400ms ease-out-soft

---

## ♿ Accessibility

- **Touch targets** : minimum 44x44pt (iOS) / 48x48dp (Android)
- **Contraste** : WCAG AA minimum sur tous les textes
- **Tailles de texte** : 3 niveaux ajustables (1x, 1.2x, 1.5x)
- **Screen readers** : VoiceOver iOS + TalkBack Android supportés
- **Animations** : respecter `prefers-reduced-motion`
- **Mode sombre** : automatique (Nuit étoilée = équivalent dark mode)

---

## 📱 Layout & Breakpoints

- **Mobile portrait** (par défaut) : 320-428px width
- **Tablette portrait** : 768px+
- **Tablette landscape** : 1024px+ (optionnel)
- **Safe areas** : toujours respecter notch + home indicator iOS / system bars Android
- **Max content width** sur tablette : 600px centré

---

## 🌍 Localization Ready

- **Direction texte** : LTR (V1) avec préparation RTL pour version arabe (V2)
- **Pluralisation** : ICU MessageFormat
- **Formats date/heure** : selon locale
- **Caractères arabes** : toujours via police dédiée (Amiri)

---

## 📦 Tone of Voice

- **Bienveillant** : jamais culpabilisant, toujours encourageant
- **Simple** : vocabulaire accessible à 4-10 ans
- **Chaleureux** : utiliser des mots doux ("petit explorateur", "bravo")
- **Respectueux** : formules religieuses systématiques (عليه السلام, ﷺ)
- **Concis** : phrases courtes, pas de jargon
