# Job Tracker (React Native + Expo SDK 58, plain JavaScript)

Track job applications offline: add, edit, delete, search, filter by status, and see quick stats.

## Run
Requires Node 20+ (22 recommended).
```bash
npm run setup     # installs deps and lets Expo pick the exact SDK 58 versions
npx expo start
```
Expo Go for SDK 58 may not be in the app stores yet. If it isn't, use a development build
(`npx expo run:android` / `npx expo run:ios`) or `eas go`, or follow https://expo.dev/go.
Run `npm run doctor` to check dependency versions.

## Test
```bash
npm test
```

## Ship
1. Change `bundleIdentifier` / `package` in `app.json`.
2. Add `icon.png` (1024x1024) and `splash` assets under `assets/` and reference them in `app.json`.
3. `npm i -g eas-cli && eas login && eas build:configure`
4. `npm run build:android` / `npm run build:ios`, then `eas submit`.

## Structure
```
App.js                    navigation, theme, providers
src/store/                reducer + context (state, persistence)
src/storage.js            AsyncStorage load/save with validation
src/screens/              JobListScreen, JobFormScreen
src/components/           JobCard, StatusBadge, StatusFilter, EmptyState, ErrorBoundary
src/utils/validation.js   form validation, ids, dates
__tests__/                reducer + validation tests
```

## Production notes
- Data is stored locally and corrupt entries are filtered on load.
- ErrorBoundary wraps the app; wire in Sentry in `componentDidCatch`.
- Light/dark mode follows the system; screens have accessibility labels.
- Next steps if you outgrow local storage: sync with a backend, push reminders (expo-notifications), a date picker.
