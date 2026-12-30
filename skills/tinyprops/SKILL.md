---
name: tinyprops
description: Add small animated 3D props to a web app so moments like deleted, saved, paid, locked, loading or no results feel real, or make a new 3D prop in the same style. Use when someone asks for tinyprops, a 3D icon or object that reacts, a livelier empty state, or a more playful success, error or loading state.
---

# Tinyprops

`<tiny-prop>` is a web component that draws a small 3D object which does one real action. No dependencies.

## Add one to an app

1. Find the moment. A prop belongs where something **happens** or where a screen is **empty**. Don't decorate headings, and don't put more than one on a screen unless asked.
2. Pick the prop that means that moment:
   mailbox (inbox), check (done), dog (welcome back), heart (liked), padlock (locked), cart (checkout), goats (merge conflict), bell (notifications), cat (all caught up), butterfly (update available), rocket (launch), puffer (file too big), todo (task done), typewriter (typing), letter (invited), hamster (processing), castle (session expired), wifi (offline), turtle (made private), register (paid), undo (rolled back), chick (signed up), trophy (achievement), plane (sent), pigeon (not delivered), bug (bug found), chart (report ready), gift (reward), bouquet (thank you), code (code verified), cloud (backed up), warning (warning), cards (test failed), robot (AI thinking), link (link shared), qr (scan to pay), team (member added), parrot (voice note), bag (added to cart), terminal (build passed), folder (files), boomerang (refunded), bunny (logged in), branch (branch merged), stop (access denied), compass (getting started), combo (weak password), kanban (task moved), progress (in progress), burst (what’s new), cctv (suspicious login), chat (new message), popper (success), credit (card added), mood (feedback sent), sorter (wrong file type), database (data imported), picture (photo added), door (logged out), hourglass (loading), doorbell (access requested), bulb (new idea), calendar (scheduled), at (mentioned), note (payment failed), gavel (approved), server (server down), cabinet (archived), star (rated), key (access granted), washer (refreshing), jar (out of stock), magnifier (search), clock (reminder), tag (price drop), bolt (automation ran), chest (downloaded), gauge (out of credits), shield (protected), battery (charging), webcam (video call), ticket (coupon), balloon (birthday), lifebuoy (help), pencil (signed), wand (made by ai), ufo (upload), finger (verified), light (status), truck (shipped), phone (incoming call), puzzle (integration added), sync (synced), book (guide), pushpin (pinned), safe (password saved), cone (error), parachute (delivered), rope (on the waitlist), medal (badge earned), plug (connected), bin (deleted), eye (password shown), cap (course finished), headset (support online), wallet (balance added), ghost (page not found), keycap (shortcut), clip (attached), podium (leaderboard), coin (cashback), badge (profile), box (no results), clapper (video ready), vote (voted), cursor (click here), camera (screenshot), megaphone (announcement), piggy (savings), toggle (turned on), moon (do not disturb), mobile (app installed), printer (exported), pin (location), funnel (filtered), levelup (level up), open (now open), mic (recording), gears (settings), snail (slow connection), duck (debugging), stamp (copied), burger (order ready), lamp (focus mode), plant (growing), sliders (customized), umbrella (covered), candle (streak), hammer (under construction), eraser (undo), radio (live now), crown (upgraded), cup (take a break), target (goal hit), chameleon (theme changed), thermometer (almost full), extinguisher (fixed), toaster (saved), gem (premium), dice (surprise me), scissors (unsubscribed), vinyl (now playing), flag (milestone), globe (language), icecream (ends soon), flask (beta feature), bookmark (bookmarked), infinity (unlimited), cookie (cookies accepted), tomato (focus session).
   If none fits, make one: read `references/make-a-prop.md`.
3. Install with the project's package manager (`tinyprops`) and `import "tinyprops"` once in browser code. In Next.js that means a client component.
4. Render `<tiny-prop name="bin" size="120" play="none"></tiny-prop>` and call `.play()` on it when the thing really happens: after the request succeeds, not on the click.
5. Keep the words. A prop never replaces the message that says what happened.

Settings: `size` (48 or more), `play` (`click`, `hover`, `view`, `none`), `hold` (stay at the key moment, for states such as unlocked or lamp on), `sound` (only if asked for), `color` and `contrast` (0 to 2, 1 is normal), `label`, `text` (what the pencil signs: pass the person's own name, up to 32 letters).

`play()` returns a promise, so you can wait for it before leaving a screen. Don't make people wait for it to use the app.

TypeScript in React needs `import type {} from "tinyprops/react"`.

## Before you finish

- Check it at the size used, in light and dark mode, and at phone width. Things fly slightly outside the box, so a parent may need `overflow-x: clip`.
- Say which moment each prop is tied to, and in which file.
