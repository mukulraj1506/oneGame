# oneGame

A **Sports Community** app — one place for sports enthusiasts to find playpals, discover venues, level up, manage activities, and get gear. Built with Expo and React Native.

## What it does

- **Intro** — Animated logo and tagline on first open, then navigates to login.
- **Auth** — Login (Google or mobile number). Mobile flow: enter phone → OTP → profile setup.
- **Profile setup** (multi-step, same route):
  1. Full name, gender, birthday  
  2. User type (Player / Coach) and sports (multi-select)  
  3. Skill rating per sport (slider: Beginner / Intermediate / Advanced) → “Let’s begin”
- **Main app** — After onboarding, user lands on the main (tabs) screen.

Options for gender, user type, sports, and rating levels are in constants today; they’re intended to be loaded from your backend later.

## Tech stack

- **Expo** ~53, **React Native** 0.79, **React** 19  
- **Expo Router** (file-based routing, typed routes)  
- **TypeScript**  
- **react-native-reanimated** (intro animations)  
- **@react-native-community/datetimepicker** (birthday; native on iOS/Android, web fallback)  
- **expo-image-picker** (optional profile photo in step 1)

## Prerequisites

- **Node.js** 18+  
- **npm** (or yarn / pnpm)  
- **Expo Go** on device (optional) for quick testing  
- **iOS Simulator** / **Android Emulator** (optional) for local runs  

## Setup

1. **Clone and go to the project**
   ```bash
   cd oneGame
   ```

2. **Install dependencies**
   ```bash
   npm install
   npx expo install expo-image-picker
   ```
   (The second command ensures the image picker is installed for the optional profile photo.)

3. **Start the dev server**
   ```bash
   npm start
   ```

4. **Run on a platform**
   - **Web:** press `w` in the terminal, or run `npm run web`  
   - **Android:** press `a`, or run `npm run android`  
   - **iOS:** press `i`, or run `npm run ios`  

(Expo Go: scan the QR code with the Expo Go app when prompted.)

## Scripts

| Command           | Description                |
|-------------------|----------------------------|
| `npm start`       | Start Expo dev server      |
| `npm run web`     | Run for web                |
| `npm run android` | Run on Android             |
| `npm run ios`     | Run on iOS                 |
| `npm run lint`    | Run ESLint                 |

## Project structure

```
oneGame/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout, theme, stack (index → auth → tabs)
│   ├── index.tsx           # Intro (logo + animation) → /login
│   ├── +not-found.tsx      # 404
│   ├── (auth)/             # Auth flow (same route group)
│   │   ├── _layout.tsx     # Auth stack
│   │   ├── login.tsx       # Google / mobile number
│   │   ├── phone.tsx       # Enter mobile, validation, → OTP
│   │   ├── otp.tsx         # OTP entry → profile
│   │   └── profile.tsx     # Multi-step profile container + back
│   └── (tabs)/              # Main app after login
│       ├── _layout.tsx
│       └── index.tsx       # Home
├── components/
│   ├── Logo.tsx            # oneGame logo (theme-aware)
│   └── setup-profile/      # Profile steps (reusable)
│       ├── index.ts
│       ├── types.ts        # StepOneData, StepTwoData, StepThreeData
│       ├── StepOnePersonal.tsx   # Name, gender, birthday
│       ├── StepTwoPlayerCoach.tsx # User type + sports
│       └── StepThreeSportRatings.tsx # Rating slider + Let’s begin
├── constants/
│   ├── theme.ts            # Colors, spacing, typography, defaultColorScheme
│   └── profile.ts          # GENDER_OPTIONS, USER_TYPE_OPTIONS, SPORT_OPTIONS, RATING_OPTIONS
├── hooks/
│   └── useColorScheme.ts   # Uses defaultColorScheme from theme
├── utils/
│   └── validation.ts       # validatePhone, validateOtp, validateFullName
├── app.json                # Expo config (name, scheme, plugins)
└── package.json
```

- **Theme:** Edit `constants/theme.ts` for app-wide colors and default light/dark.  
- **Backend-ready options:** Gender, user type, sports, and rating levels live in `constants/profile.ts` (and as props where needed); replace with API data when your backend is ready.

## Configuration

- **App name / scheme:** `app.json` → `expo.name`, `expo.slug`, `expo.scheme`  
- **Default theme:** `constants/theme.ts` → `defaultColorScheme` (`'light'` | `'dark'`)  
- **Path alias:** `@/*` → project root (`tsconfig.json`)

---

**oneGame** — *Happiness is a dish best served on the field.*
