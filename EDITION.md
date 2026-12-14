# AXIOM 2.1 development build

The menu and eight environments use embedded offline artwork. The campaign and Workshop let players tap the curved arrow or press Q to rewind up to two seconds, including briefly after a fall. Deaths and elapsed time still count. Bosses, daily rooms and multiplayer disable rewind.

The results screen offers a replay of up to ten seconds of the winning attempt. Replays use recorded frames and award no additional progress. Personal best times stay on this device.

Run npm run check-picker in game/ to exercise the boss routes and daily calendar.

## Play and verify

Use Node 22. In game/ run npm ci, npm run typecheck, npm run check-picker, npm run solve and npm run build. The last command replaces app/src/gameHtml.ts with the single-file Vite build. The checked-in bootstrap bundle is a self-contained TypeScript build for direct testing. Treat game/src and game/index.html as the source of truth.

With Playwright available to Node, run node tools/browser-check.cjs and node tools/arcade-check.cjs from game/ after building. Set CHROME_CHANNEL=chrome to use an installed Chrome. Arcade tests intercept the fixture domain. They exercise clients without a live database.

In app/ run npm ci and npm run typecheck. EAS regenerates the game after dependency installation. GitHub APK and IPA workflows are test builds. They do not submit a release. Use an EAS production build only with the corresponding RevenueCat key, real signing credentials and a verified monotonically increasing build number for each platform. Check the existing store versions before submitting.

## Gameplay

- The 96 original rooms retain their IDs. Beat eight rooms in a world to enter its optional timed boss. The 14-second clock resets the room and retains laws.
- A campaign win earns one star. Match the authored budget for a second. Earn the third by completing the challenge shown in Pause. Earlier stars survive upgrades. A run measures the highest simultaneous slot usage. Repealing a law will not lower that peak.
- Daily Axiom uses a local calendar seed. Sunday through Saturday rotate sprint, no flips, expiring laws, Judge, mystery, materials only and free choice. The clock runs during play. Opening the builder pauses it. The best slot count wins, then elapsed play time.
- Workshop is an offline sandbox and editor. Paint, test and return to edit. Move the spawn and ring by placing them elsewhere. Up to 24 crates or drones are supported. Local history retains 32 designs and 32 solved codes. Only a solved design can be shared from the UI. Editing it changes the code. Erasing campaign progress preserves designs and purchases.
- Arcade tracks alternate solutions, suits and boss wins. Five suit colors are earned locally, including the starting color. A sixth uses an optional purchase. English, French and Arabic are available for the main menus and many controls. Narrative, prompts, some controls and offline natural language remain English.

## Optional online staging

Apply supabase/migrations/202612140001_arcade.sql once to a staging Supabase project. Enable email OTP using a template containing {{ .Token }}. Set EXPO_PUBLIC_ONLINE_URL to the HTTPS project origin and EXPO_PUBLIC_SUPABASE_ANON_KEY to the same project's public key. Never bundle a service-role key. Leave the URL unset for offline play. The existing compile-law endpoint has its own setup in README.md.

The session access token is memory-only. Sign in again when it expires. Players explicitly merge campaign stars and medals. Purchases, designs, typed laws and settings are excluded. Progress merges are best-effort and concurrent writes can race. Published rooms contain tile codes, a random ID and a creation date. The feed shows the latest 50. Owners can unpublish. Rankings use a pseudonym over the last seven calendar days. A private room code is an invitation. Matchmaking pairs waiting players. Rooms use server timestamps and poll at 850 ms intervals. Race casts last four seconds, shields five, with ten seconds between casts. Co-op is a two-player relay on matching boards with partner boosts. Both players must finish.

Before opening online play to the public, test access control using two independent staging accounts, expiry, leave and reconnect behavior, database load and deletion of personal data. The client checks the creator's solution. The database does not replay it. Scores and finishes are self-reported. Add server replay checks, moderation and reporting, service rate limits and account deletion before a public launch. Do not use these scores for prizes. Error counts are local and opt-in.

## Purchases and release testing

The RevenueCat current offering may include the following non-consumables. Product pricing and storefront configuration are external.

| Product identifier | Entitlement | Proposed USD price |
| --- | --- | --- |
| axiom_full_constitution | full | 3.99 |
| axiom_prism | prism | 0.99 |
| axiom_supporter | supporter | 6.99 |

Supporter grants both benefits. Worlds 1 and 2 are free. Paywalls and progression are separate. Check product IDs against the existing store before rollout. Test purchases, cancellations, entitlement expiry, restoration, offline launch, and upgrades from real saves on both platforms. Check voice permission denial, audio interruptions, notches, split keyboard, Android Back and reduced motion. Do not use preview or sideloaded test unlocks to verify billing.

The branch does not change the backend deployment, existing store prices, or submitted binaries.
