# Auth & Firebase State Scope (`src/contexts/`, `src/lib/`, `firestore.rules`)

Deep references: `docs/context/firebase-and-auth.md`.

## Architecture & Sync Contract
- `src/lib/firebase.ts` initializes Firebase client SDK (`auth`, `db`, lazy `getFirebaseAnalytics()`) using `NEXT_PUBLIC_FIREBASE_*` env vars from `.env.local` (never committed).
- `src/contexts/AuthContext.tsx` manages authentication (`login`, `loginWithGoogle`, `signup`, `logout`), optimistic `localStorage` caching (`banglay-german-storage`), and real-time Firestore sync (`users/{uid}`).
- `onAuthStateChanged` subscribes via `onSnapshot` and always unsubscribes previous listeners on auth transitions or unmount.
- Always pass loaded or persisted user objects through `normalizeUser()` to guarantee safe types/defaults.

## Gamification & Security Rules Parity
- Level formula: `Math.floor(xp / 100) + 1` in `addXP()`; crossing a boundary opens `LevelUpModal`.
- Achievement IDs unlocked in `AuthContext.tsx` (`first-login`, `first-word`, `ten-words`, `fifty-words`, `hundred-words`, `streak-3`, `streak-7`, `streak-30`) and `src/app/practice/page.tsx` must match `achievementsData` in `src/app/profile/page.tsx`.
- `firestore.rules` permits public reads on `/users/{userId}` (needed by `src/app/leaderboard/page.tsx`) and restricts writes to `request.auth.uid == userId` with strict type/bound checks (`xp >= 0`, `level >= 1`, `streak >= 0`, list fields).
- Any change to `User` fields requires updating `src/types/index.ts`, `src/contexts/AuthContext.tsx` (`normalizeUser` + initial user doc), and `firestore.rules` together.
