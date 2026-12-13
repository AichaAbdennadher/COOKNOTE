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
- JDK 17 + Android SDK (API 35/36)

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

### Générer l'APK Debug Android
```bash
cd android
./gradlew assembleDebug
```
L'APK est généré dans `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Fonctionnalités & Bonus implémentés

- Catalogue local de 25 recettes réparties sur 5 catégories (`entree`, `plat`, `dessert`, `petit-dejeuner`, `snack`) validé au chargement par type guard `isRecipe`.
- Repository asynchrone (`300–800 ms`) avec mode développeur « Simuler des erreurs » (1 requête sur 3) et bouton Réessayer.
- Recette du jour aléatoire, recherche avec debounce (`400 ms`), filtres difficulté et durée maximale.
- Détail recette avec recalcul dynamique des quantités (1 à 8 personnes), favoris et ajout à la liste de courses.
- Création / modification / suppression de recettes personnelles avec photo caméra/galerie persistée dans `DocumentDirectoryPath/cooknote_photos`.
- Liste de courses (`SectionList`) groupée par recette avec compteur dérivé « x / y articles achetés ».
- Carnet de cuisine avec photo (VisionCamera / galerie), note 1–5, remarques et scan QR (`cooknote://recipe/{id}`) avec gestion de `RecipeNotFoundError` et permission caméra.
- **Bonus X1** : Génération de QR code de partage (`react-native-qrcode-svg`).
- **Bonus X2** : Fusion automatique des ingrédients identiques dans la liste de courses.
- **Bonus X3** : Export / import JSON des recettes personnelles.
- **Bonus X4** : Tests unitaires Jest (`scaleQuantity`, `validators`, `guards`, `useShoppingStore`).
- **Bonus Profil** : Suppression complète du compte et de ses données associées.
