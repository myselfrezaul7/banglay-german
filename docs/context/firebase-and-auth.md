<!-- tracked-sources: src/lib/firebase.ts, src/contexts/AuthContext.tsx, firestore.rules, src/app/login/page.tsx, src/app/leaderboard/page.tsx, src/types/index.ts -->
# Firebase, Auth & State Reference

## Initialization (`src/lib/firebase.ts`)
- Singleton Firebase app (`getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]`) exporting `auth` (`getAuth`) and `db` (`getFirestore`).
- Lazy analytics helper `getFirebaseAnalytics()` checks `typeof window !== 'undefined' && await isSupported()`.
- Required environment variables in `.env.local` (gitignored via `.gitignore`):
  - `NEXT_PUBLIC_FIREBASE_API_KEY`
  - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
  - `NEXT_PUBLIC_FIREBASE_APP_ID`
  - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`

## Session & Real-Time Sync (`src/contexts/AuthContext.tsx`)
- **Hydration cache:** Reads `localStorage` key `banglay-german-storage` on mount through `normalizeUser()` for instant UI hydration, removing invalid JSON on parse error.
- **Auth & Firestore listener:** `onAuthStateChanged(auth, ...)` attaches a real-time `onSnapshot(doc(db, 'users', firebaseUser.uid))` listener whenever signed in, and unsubscribes any previous snapshot listener before re-subscribing or logging out.
- **Sign-in methods:** `login` (`signInWithEmailAndPassword`), `loginWithGoogle` (`GoogleAuthProvider` + `signInWithPopup`), `signup` (`createUserWithEmailAndPassword`). Each calls `syncUserFromFirestore()`, which initializes a new Firestore document (`xp: 0, streak: 0, level: 1, achievements: ['first-login'], learnedWords: [], favorites: []`) if none exists yet.
- **Writes (`saveUser`):** Normalizes with `normalizeUser()`, updates React state and `localStorage` immediately, and persists via `setDoc(doc(db, 'users', normalized.id), normalized, { merge: true })` when `auth.currentUser` is present.

## `User` Schema Parity
Keep `User` fields aligned across `src/types/index.ts`, `normalizeUser()` in `src/contexts/AuthContext.tsx`, and `firestore.rules`:
- `id: string`, `name: string`, `email: string`, `avatar?: string`
- `xp: number`, `streak: number`, `level: number`
- `achievements: string[]`, `learnedWords: string[]`, `favorites: string[]`, `joinedAt: string`

## Firestore Security Rules (`firestore.rules`)
- Collection path: `/users/{userId}`
- **Read:** `allow read: if true;` — intentionally public to support the global leaderboard query. Do **not** store private secrets inside `/users/{userId}` documents.
- **Write:** `request.auth != null && request.auth.uid == userId` plus validation enforcing:
  - `xp` is `number` and `>= 0`
  - `level` is `number` and `>= 1`
  - `streak` is `number` and `>= 0`
  - `achievements`, `learnedWords`, `favorites` are `list` values (when present)

## Leaderboard & Auth Error Mapping
- `src/app/leaderboard/page.tsx` queries `collection(db, 'users')` with `orderBy('xp', 'desc'), limit(50)`, handles fetch failures gracefully with an error banner, and shows a Sign-In CTA for guests.
- `src/app/login/page.tsx` (`mapAuthError`) handles common Firebase Auth error codes (`auth/email-already-in-use`, `auth/invalid-credential`, `auth/weak-password`, `auth/too-many-requests`, `auth/popup-blocked`, silently ignoring user-cancelled popups).
