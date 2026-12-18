# Job Tracker (React Native + Expo, plain JavaScript)

Track job applications offline: add, edit, delete, search, filter by status, and see quick stats.

## Run
```bash
npm install
npx expo install --fix   # aligns native package versions with your Expo SDK
npx expo start
```
Scan the QR code with Expo Go, or press `a` / `i` for an emulator.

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
