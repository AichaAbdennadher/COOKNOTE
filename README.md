# CookNote — Recettes étudiantes, liste de courses & carnet de cuisine

Application mobile **100 % locale** (aucun backend, aucun appel réseau) développée en **React Native CLI** avec **TypeScript strict**, **Zustand + MMKV**, **React Navigation**, **VisionCamera** et **BootSplash**.

---

## Choix techniques

- **Type de projet : React Native CLI (`0.89.0`)**
  - Permet l'intégration native complète (MMKV v4 Nitro, QuickCrypto PBKDF2, VisionCamera v5, BootSplash, icônes adaptatives Android) sans dépendre d'Expo Go ni de services cloud.
- **Navigation : React Navigation v7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`)**
  - Architecture claire avec flux public (`AuthStack`: Connexion / Inscription) et flux privé (`AppTabs` à 4 onglets : Découvrir, Mes recettes, Courses, Carnet) avec Stacks imbriqués, écran Profil dans le header et modales (`QRScannerModal`, `CameraCaptureModal`) fortement typées via `ParamList`.
- **Persistance & Sécurité locale : Zustand + MMKV (`react-native-mmkv` + `react-native-quick-crypto`)**
  - 5 stores Zustand typés (`useAuthStore`, `useRecipesStore`, `useFavoritesStore`, `useShoppingStore`, `useJournalStore`) persistés dans MMKV via `createJSONStorage`.
  - Données strictement isolées par utilisateur (`Record<userId, ...>`).
  - Mots de passe jamais stockés en clair : hachage `PBKDF2-SHA256` avec sel aléatoire par compte.
  - Réhydratation complète attendue (`useStoresHydrated`) avant de masquer le `BootSplash`.

---

## Architecture (`src/`)

```text
src/
├── components/
│   ├── atoms/       (AppText, AppButton, AppInput, Badge, IconButton, Divider)
│   ├── molecules/   (SearchBar, RecipeCard, RatingStars, EmptyState, ErrorState, ServingsSelector)
│   ├── organisms/   (Header, RecipeList, CategoryGrid, RecipeForm, QRShareModal)
│   └── templates/   (AppLayout)
├── hooks/           (useDebounce, useCurrentUserData)
├── navigation/      (RootNavigator, AuthStack, AppTabs, DiscoverStack, MyRecipesStack, JournalStack, types, modalCallbacks)
├── repositories/    (recipeRepository.ts, errors.ts — seul point d'accès à assets/data/recipes.json)
├── screens/         (auth/, discover/, myRecipes/, shopping/, journal/, profile/, modals/)
├── store/           (storage.ts, hydration.ts, 5 stores Zustand)
├── theme/           (colors.ts, spacing.ts, typography.ts, ThemeContext.tsx)
├── types/           (recipe.ts, user.ts, shopping.ts, journal.ts)
└── utils/           (guards.ts, scaleQuantity.ts, validators.ts, crypto.ts, fileStorage.ts, recipeImages.ts)
```

---

## Installation et lancement

### Prérequis
- Node.js >= 22
- JDK 17 + Android SDK (API 37, NDK 29.0.14206865)

### Installation
```bash
npm install
```

### Lancement Android
```bash
npm run android
```

### Tests unitaires & TypeScript
```bash
npx tsc --noEmit
npm test
```

### Générer l'APK Android (Release autonome)
```bash
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```
L'APK autonome (bundle JS embarqué, utilisable sans Metro) est généré dans `android/app/build/outputs/apk/release/app-release.apk`.

*(Pour un APK Debug : `./gradlew assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk`.)*

---

## Fonctionnalités & Bonus implémentés

- Catalogue local de 30 recettes réparties sur 6 catégories (`entree`, `plat`, `dessert`, `petit-dejeuner`, `snack`, `boisson`) avec photos culinaires locales, validé au chargement par type guard `isRecipe`.
- Repository asynchrone (`300–800 ms`) avec mode développeur « Simuler des erreurs » (1 requête sur 3) et bouton Réessayer.
- Recette du jour aléatoire, recherche avec debounce (`400 ms`), filtres difficulté et durée maximale.
- Détail recette avec recalcul dynamique des quantités (1 à 8 personnes), favoris et ajout à la liste de courses.
- Création / modification / suppression de recettes personnelles avec photo caméra/galerie persistée dans `DocumentDirectoryPath/cooknote_photos`.
- Liste de courses (`SectionList`) groupée par recette avec barre de progression et compteur dérivé « x / y articles achetés ».
- Carnet de cuisine avec photo (VisionCamera / galerie), note 1–5, remarques et scan QR (`cooknote://recipe/{id}`) — décodage natif MLKit sur Android (`QRDecoderModule`) et `useObjectOutput` sur iOS — avec gestion de `RecipeNotFoundError` et du refus de permission caméra.
- **Bonus X1** : Génération de QR code de partage (`react-native-qrcode-svg`).
- **Bonus X2** : Fusion automatique des ingrédients identiques dans la liste de courses.
- **Bonus X3** : Export / import JSON des recettes personnelles.
- **Bonus X4** : Tests unitaires Jest (`scaleQuantity`, `validators`, `guards`, `useShoppingStore`).
- **Bonus Profil** : Suppression complète du compte et de ses données associées.

---

## Captures d'écran

| Découvrir | Catégorie (Plats) | Détail recette |
| :---: | :---: | :---: |
| ![Découvrir](docs/screenshots/df7a9691-72af-42ee-8d39-1a3037c99505.jpg) | ![Catégorie Plats](docs/screenshots/b454b705-488d-45d5-a8ea-0311991d45f5.jpg) | ![Détail recette](docs/screenshots/e0d189d8-58c4-4cd2-a019-85533178997a.jpg) |

| Partage QR Code | Mes recettes | Ma liste de courses |
| :---: | :---: | :---: |
| ![Partage QR Code](docs/screenshots/e84bbe9c-d39e-4032-ade3-ba284c31ff47.jpg) | ![Mes recettes](docs/screenshots/cdedb3e6-bcd1-4ac0-a57e-6191e2d84fb4.jpg) | ![Ma liste de courses](docs/screenshots/d127b619-dc39-4e5c-8c82-c13ac72f05a7.jpg) |

| Carnet de cuisine | Nouvelle réalisation | Profil |
| :---: | :---: | :---: |
| ![Carnet de cuisine](docs/screenshots/5940afd1-0be8-4c3b-8e44-8ceb0a864898.jpg) | ![Nouvelle réalisation](docs/screenshots/fd93ce62-9d99-4b7f-b7a4-9894cd16a62f.jpg) | ![Profil](docs/screenshots/cba0b213-1257-4e02-a112-2bf04323ffe9.jpg) |

---

## Branches de fonctionnalités (`feature/*`)

Toutes les fonctionnalités ont été développées sur des branches dédiées puis fusionnées dans `main` :

| Branche | Description |
| :--- | :--- |
| `feature/setup-config` | Configuration TypeScript strict (`noUncheckedIndexedAccess`), alias `@/` et permissions Android |
| `feature/design-system` | `ThemeContext` (clair/sombre), adaptateur MMKV et composants Atomic Design |
| `feature/types-utils-repository` | Types métier, gardes de type (`isRecipe`), validateurs, crypto (`PBKDF2`) et `recipeRepository` |
| `feature/catalog-and-assets` | Catalogue JSON initial, images locales, icône adaptative et `BootSplash` |
| `feature/zustand-stores` | 5 stores Zustand persistés dans MMKV, `useStoresHydrated` et hooks utilisateur |
| `feature/navigation-and-auth` | Navigation typée, `AuthStack`, `LoginScreen` et `RegisterScreen` |
| `feature/discover-and-recipes` | Écrans Découvrir, Catégorie, Détail recette, Mes recettes et formulaire dynamique |
| `feature/shopping-journal-profile` | Onglets Courses, Carnet, Profil, `RootNavigator` et modales VisionCamera |
| `feature/tests-and-docs` | Tests unitaires Jest (`scaleQuantity`, `validators`, `guards`, `useShoppingStore`) et `README.md` |
| `feature/ui-auth-redesign` | Refonte UI/UX Connexion & Inscription avec arrière-plan culinaire |
| `feature/recipes-catalog-and-discover` | Refonte Découvrir & Détail recette, ajout de la catégorie **Boissons** et photos réelles |
| `feature/my-recipes-and-shopping` | Refonte Mes recettes et Liste de courses (`SectionList`, progression et sélecteur Zustand) |
| `feature/journal-qr-and-native` | Décodeur QR natif MLKit (`QRDecoderModule`), mise à jour du logo et du `BootSplash` |
