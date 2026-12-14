# AXIOM 2 · The Last Law

This development branch adds eight optional boss arenas, date-generated challenges, a level workshop and optional online play. Read [the release and test notes](EDITION.md) before a store build.


A puzzle platformer where you rewrite the laws of physics in plain language. It has 96 levels across 8 worlds and runs on iOS and Android from one codebase.

```
game/       the game: engine, 96 levels, solver, UI, audio (TypeScript + Vite, builds to one HTML file)
app/        the Expo (React Native) shell: WebView host, storage, haptics, voice, sharing, purchases
supabase/   compile-law: the Edge Function that turns creative sentences into rules with Groq
.github/    CI: unsigned iOS .ipa for Sideloadly, Android .apk, level verification
```

## How it works

0. **The law builder** (`game/src/picker.ts`) needs no typing: pick what (Me, World, a material, a colour, Everything), then pick what it does. You can also point at something in the world. Every level can be solved this way (`npm run check-picker`), which makes the game playable by kids.

1. The **offline parser** (`game/src/engine/parser.ts`) reads common phrasings on the device in under 5 ms.
2. Anything it can't read goes to **compile-law** on Supabase. That function calls Groq (`openai/gpt-oss-20b`, strict JSON schema) and returns one rule.
3. The **validator** (`validate()` in `core.ts`) checks every rule against a closed vocabulary. The engine only ever runs valid rules.
4. The **engine** (`core.ts`) is deterministic and runs at a fixed 120 Hz. The game, the solver and the tests all share it.
5. The **solver** (`game/tools/solver.ts`) proves that every level can't be beaten without laws and can be beaten with each solution listed in its hints.

## 1. Run it in a browser (fastest test)

```bash
cd game
npm install
npm run dev          # open the URL on your PC; keyboard: arrows/WASD, Space, "/" to write a law
npm run solve        # verify all 96 levels (takes about 15-25 minutes)
npx tsx tools/audit.ts 1-8   # difficulty audit: which single laws already beat each level
```

## 2. Set up the law compiler (Groq + Supabase)

```bash
npm i -g supabase
supabase login
supabase link --project-ref YOUR-PROJECT-REF          # create a free project on supabase.com first
supabase secrets set GROQ_API_KEY=gsk_...             # from console.groq.com
supabase functions deploy compile-law --no-verify-jwt
```

Test it:

```bash
curl -X POST https://YOUR-PROJECT-REF.supabase.co/functions/v1/compile-law \
  -H "Content-Type: application/json" -d '{"text":"the floor fears me"}'
```

To change the model later: `supabase secrets set GROQ_MODEL=openai/gpt-oss-120b`.

## 3. Build for your iPhone without a Mac (Sideloadly)

1. Push this folder to a GitHub repository. Private repos get a limited number of free macOS minutes; a public repo gets more.
2. In the repo, go to **Settings > Secrets and variables > Actions** and add:
   - `EXPO_PUBLIC_COMPILE_URL` = `https://YOUR-PROJECT-REF.supabase.co/functions/v1/compile-law`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
3. Go to **Actions > iOS unsigned IPA > Run workflow**. When it finishes, download `AXIOM-ipa`.
4. Open **Sideloadly**, drop in `AXIOM-unsigned.ipa`, sign in with your Apple ID and install.

These test builds set `EXPO_PUBLIC_DEV_UNLOCK=1`, so the Unlock button removes the purchase gate without a store. Progression still applies.

**Android:** go to **Actions > Android APK > Run workflow**, download `AXIOM-apk` and install it on the phone.

## 4. Build locally instead (optional)

```bash
cd game && npm install && npm run build      # also copies the game into app/src/gameHtml.ts
cd ../app && npm install
cp .env.example .env                         # fill in the values
npx expo prebuild --clean
npx expo run:android                         # needs Android Studio
```

## 5. Ship to the stores (when you have the Apple Developer account)

1. **RevenueCat** (free tier): create a project, then add:
   - one non-consumable product, `axiom_full_constitution`, in App Store Connect and in the Play Console
   - an entitlement named `full`
   - a "current" offering that contains that product
2. Put the public SDK keys in `EXPO_PUBLIC_RC_IOS_KEY` and `EXPO_PUBLIC_RC_ANDROID_KEY`, and set `EXPO_PUBLIC_DEV_UNLOCK=0`.
3. Build and submit:
   ```bash
   npm i -g eas-cli && eas login
   cd app
   eas build --platform ios --profile production
   eas submit --platform ios
   ```
   EAS builds and signs in the cloud, so you don't need a Mac. Do the same with `--platform android`.
4. Store listing checklist:
   - **Privacy:** sentences the parser can't read are sent anonymously to the compiler. Arcade uses optional email sign-in. Review the disclosures in EDITION.md.
   - **Age rating:** 4+.
   - **Category:** Games > Puzzle.
   - **Screenshots:** use the 2-1, 4-4, 6-6 and 7-12 levels.

## Game design summary

| World | Theme | Teaches | Free |
| --- | --- | --- | --- |
| 1 Foundations | Stone lab | Gravity and body laws | Yes |
| 2 Matter | Crystal caves | Solid/passable, water, the timing of a law | Yes |
| 3 Elements | Volcano | Lava, fire, ice, wood, transforms | Unlock |
| 4 Combination | Observatory | Bounce (hold jump to pump), colours, "everything", pairs of laws | Unlock |
| 5 Timing | Clock tower | Rising lava, time laws, drones you can ride | Unlock |
| 6 Relations | Factory | Crates, plates, gates, swapping, floating crates | Unlock |
| 7 Opposition | Courtroom | The Judge enacts laws on his own clock (time laws cannot delay him); yours override his | Unlock |
| 8 The Last Axiom | The void | One to three slots, everything combined | Unlock |

The full level list with every verified solution is in [LEVELS.md](LEVELS.md).

### Rules of the constitution
- Laws about **everything** take two slots.
- Gravity can be weakened to 0.3 at most. You can double jump but not triple jump.
- A level has 1 to 3 law slots. One law has one effect.
- Laws apply to the whole world, including you. Laws stay in force after a death.
- Earn one star for completion, one for meeting the authored slot target and one for the optional challenge. The best previous score is preserved.
- Your laws always override the Judge's decrees.
- A world opens after you solve 8 levels of the previous world. Worlds 3 to 8 need the one-time unlock.

### New modes

Tap Workshop to paint a level and test it. Tap Arcade for suits, challenges and optional online services. The world screen unlocks each boss after eight solves.
