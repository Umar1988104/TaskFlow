# TaskFlow · Ember redesign: what changed

Build 2026.12.17.19. All seven parts are in this project.

## Design system (src/ember.css)
- One set of tokens for colour (separate light and dark themes), spacing (4 8 12 16 24 32 48), radius, type scale, three soft layered shadows, and one gradient ("ember").
- Motion tokens: curves `.32,.72,0,1` (sheets, pages), `.16,1,.3,1` (reveals), a spring; durations 120 / 200 / 320 / 520 / 800 ms; 40 ms stagger.
- Only transform, opacity, blur and clip-path animate. Reduced motion and the app's low-power mode switch moves off.
- Text on gradient fills uses a deeper gradient (`--em-grad-on`) so white text passes 4.5:1.

## Pages
| Part | Area | What is new |
|---|---|---|
| 1 | Tab bar | Floating pill, sliding capsule, spring icon pop, raised ember + button, hides under sheets |
| 2 | Home | Day dial (sunrise to sunset arc), next-up row, bento tiles, staggered entrance after the splash |
| 3 | Tasks | Time rail, week strip with gradient pill, progress line, check bloom + confetti, letters-orbit delete with Undo toast |
| 4 | Money | Odometer figure, self-drawing chart with scrub marker, tilted card stack, Ember donut palette |
| 5 | + sheet, More | Live parse chips, focus-ring bloom, error shake, tile grid, Appearance switch |
| 6 | Moments | Circular theme reveal, blur-fade page transitions, card-to-sheet morph, spring toasts, skeleton shimmer |
| 7 | Polish | Wallet lock removed, accessibility pass (contrast, 44 px targets, focus ring), final tests |

## Wallet
- The Wallet no longer has its own PIN or auto-lock. The app lock is the only lock.
- Cause of "card not adding": Auto-lock defaulted to Instant, so picking a photo (camera or gallery) sent the app to the background and locked the Wallet mid-add.
- Existing Wallet with cards under an old PIN: asks for the old PIN once, then never again. Empty or new wallets open directly.
- Card photos stay encrypted on the phone; the key is now kept on the phone, so they rely on the app lock and the phone's screen lock.

## Earlier fixes (before the redesign)
- Blank pages after the first tab (a function wrapper broke a counter).
- The + menu hid the tab bar and never brought it back.

## Libraries
None added. Everything uses plain CSS, the Web Animations API and View Transitions.
