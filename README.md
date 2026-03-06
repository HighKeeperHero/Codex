# Codex — Heroes' Veritas

> The official record of your heroic journey.

## Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- For iOS: Xcode 15+ and an Apple Developer account (for TestFlight)
- Expo Go app on your iPhone (for instant preview without Xcode)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npx expo start

# 3a. Scan the QR code with your iPhone camera → opens in Expo Go
# 3b. Or press 'i' to open in iOS Simulator (requires Xcode)
```

## Project Structure

```
codex/
├── App.tsx                          # Root entry — fonts, providers, nav
├── app.json                         # Expo config
├── src/
│   ├── constants/
│   │   └── theme.ts                 # Full design token system (colors, type, spacing)
│   ├── api/
│   │   └── pik.ts                   # PIK API client + types + mock fallback
│   ├── context/
│   │   └── AuthContext.tsx          # Hero session — SecureStore persistence
│   ├── navigation/
│   │   ├── RootNavigator.tsx        # Auth gate + nav container
│   │   └── TabNavigator.tsx         # 4-tab bottom nav
│   ├── screens/
│   │   ├── auth/LoginScreen.tsx     # Hero selection screen
│   │   ├── home/HomeScreen.tsx      # Identity card + XP + chronicle ✅ BUILT
│   │   ├── quests/                  # Sprint 2
│   │   ├── leaderboard/             # Sprint 2
│   │   └── profile/                 # Sprint 2
│   └── components/
│       ├── XPBar.tsx                # Animated Fate XP progress bar
│       ├── ActivityFeed.tsx         # Codex-styled event log
│       └── CodexDivider.tsx         # Bronze ruled divider with optional label
```

## PIK Backend

Live at: `https://pik-prd-production.up.railway.app`

The API client automatically falls back to mock data if the backend is unreachable,
so development works offline. Mock mode is indicated with a "DEMO MODE" badge on login.

## Building for TestFlight

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure builds (first time only)
eas build:configure

# Submit a build to TestFlight
eas build --platform ios --profile production
eas submit --platform ios
```

## Design System

Full visual spec in `src/constants/theme.ts`. Key tokens:

| Token | Value | Purpose |
|---|---|---|
| `Colors.background` | `#0D0C0A` | Obsidian base |
| `Colors.gold` | `#D4A853` | Forged Gold — prestige |
| `Colors.bronzeLight` | `#7C5C3A` | Ancient Bronze — structure |
| `Colors.ember` | `#D4682A` | Ember Orange — XP / progression |
| `Colors.sapphire` | `#2D5F8A` | Deep Sapphire — arcane |
| `Colors.textPrimary` | `#EDE8DE` | Ivory — readable text |
| `Typography.family.serif` | `Cinzel_400Regular` | Ceremonial headers |

## Sprint Roadmap

| Sprint | Focus | Status |
|---|---|---|
| 1 | Foundation, auth, Home screen | ✅ Current |
| 2 | Quests screen (live from PIK API) | Next |
| 3 | Leaderboard screen | — |
| 4 | Profile — titles, relics, wristband | — |
| 5 | Push notifications, referral flow | — |
| 6 | In-app purchases scaffold | — |
