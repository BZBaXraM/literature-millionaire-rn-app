# AGENTS.md

This file provides guidance to the AI agent when working with code in this repository.

Expo SDK 58 (`expo ~58.1.1`) · React Native 0.88 · React 19.3 · Expo Router · NativeWind v5 preview + Tailwind v4 · Gluestack UI.
Before writing code against an Expo/RN/EAS API, check https://docs.expo.dev/versions/v58.0.0/ and https://docs.expo.dev/llms.txt rather than relying on memory.

## Commands

Package manager is `bun` (`bunx`, `bun run <script>`). Both `bun.lock` and `package-lock.json` are committed — do not delete or regenerate either.

```bash
bun install
bun run start          # expo start --dev-client — requires a dev build; Expo Go lacks these native modules
bun run ios | android  # expo run:ios | expo run:android
bun run typecheck      # tsc --noEmit
bun run lint           # eslint .
bun run test           # jest
bun run test:coverage  # jest --coverage — fails under 80% lines/statements/functions, 75% branches
bunx jest __tests__/domain/deadline.test.ts  # single test file (or -t "name" for one test)
npx expo install <pkg> # ALWAYS for Expo modules / anything with native code (resolves SDK-compatible versions)
```

Run lint and typecheck before declaring a task done. There is no format script or CI in this repo; `.prettierrc` is semi + single quotes + width 100. Coverage only counts `src/domain`, `src/application`, `src/infrastructure`, and `src/features/**/components` — screens/hooks are excluded, so don't chase those numbers.

## Architecture

Strict Clean Architecture in `src/`, imported through aliases `@domain/*`, `@application/*`, `@infrastructure/*`, `@features/*`, `@shared/*` (declared in both `tsconfig.json` and `jest.config.js`). ESLint `no-restricted-imports` enforces the layer boundaries — respect them, don't route around them:

- `src/domain` — pure TypeScript (models, ports, rules). No React, Expo, axios, zod, zustand, TanStack, or outer-layer imports.
- `src/application` — zustand stores and use cases. May import only `@domain/*` and `zustand`; all IO/native capability arrives as injected domain ports.
- `src/infrastructure` — axios repositories, Zod schemas (`http/schemas.ts`), native adapters (secure store, haptics), SignalR hub (`realtime/signalRGameTimerHub.ts`), DI container (`di/container.tsx`). Features reach it only via `useContainer()`.
- `src/features` — per-feature `screens/`, `components/`, `hooks/` (TanStack Query hooks). Features must not import `axios`, `expo-secure-store`, `expo-haptics`, or `expo-web-browser` directly.
- `src/shared` — Gluestack UI wrappers + NativeWind primitives (`@shared/ui`), theme tokens, shared components.

Routes live in the **root `app/`** directory (there is no `src/app/`). Each route file is a thin wrapper rendering a screen from `src/features/<feature>/screens/` — keep logic out of `app/`. Typed routes are enabled, so `router.push({ pathname, params })` params are strings.

## Styling & theming

Token colors exist in two places and the runtime one wins: `global.css` only maps Tailwind classes (`bg-background-0`, `text-typography-950`, …) to `var(--t-*)`; `GluestackUIProvider` supplies the `--t-*` values at runtime from `src/shared/ui/gluestack-ui-provider/config.ts`. Edit colors in `config.ts`. **Never declare a `--t-*` value in `global.css`** — react-native-css inlines singly-declared variables and freezes the palette, breaking theme switching (see the comment at the top of `global.css`). Inline `style={{}}` colors come from `useAppPalette()` / `src/shared/theme/tokens.ts`, which duplicates the palette — update both together.

Use `@shared/ui` components (`Text`, `Box`, `Card`, `Pressable`, `StyledView`, …) when you need `className`; raw `react-native` components (`ScrollView`, `FlatList`, `View`, …) are still used throughout features.

## Conventions

- All user-facing copy is **Azerbaijani** — keep new strings in Azerbaijani.
- Every API response is parsed with a Zod schema from `src/infrastructure/http/schemas.ts`; extend the schema instead of hand-typing response shapes.
- ESLint enforces inline type-only imports (`import { type Foo }`) and allows `_`-prefixed unused args/vars.
- Tests live in `__tests__/` mirroring the `src/` layers. `jest.setup.ts` mocks expo-haptics, expo-secure-store, expo-image, nativewind, lucide-react-native and `@react-aria/utils`; `__mocks__/@microsoft/signalr.js` covers SignalR.

## Environment & backend

`EXPO_PUBLIC_API_BASE_URL` / `EXPO_PUBLIC_ASSETS_BASE_URL` (see `.env.example`). Unset in dev, the app targets `localhost:5169` (iOS) / `10.0.2.2:5169` (Android) and falls back to `https://book.qrlog.az` on network errors — see `src/infrastructure/config/env.ts` and the retry interceptor in `http/apiClient.ts` (network errors only, never HTTP responses; a successful fallback becomes the new default base URL). Cleartext HTTP is enabled when `APP_ENV=development`, or when `APP_ENV` is unset and `NODE_ENV !== 'production'` (see `app.config.ts`).

The API is the ASP.NET Core backend in `../backend` (port 5169, SignalR hub at `/api/hubs/game`); `../GEMINI.md` and `../docs/mobile-react-native-guide.md` describe the contracts. Do not change backend contracts from this app.

`ios/` and `android/` are generated by Continuous Native Generation — never create or edit them by hand; configure native behavior in `app.config.ts` and config plugins.
