<div align="center">

<a href="https://tinyprops.dev"><img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/logo.webp" width="300" alt="tinyprops"></a>

**Animated 3D icons that react to your app.**<br>
Delete a file and the bin eats it. Unlock a feature and the padlock springs open.

[Try them all](https://tinyprops.dev) &nbsp;&nbsp; [Use it](#use-it) &nbsp;&nbsp; [Will it fit?](#will-it-fit-your-app) &nbsp;&nbsp; [Ask for a prop](https://github.com/chandumakes/tinyprops/issues/new)

<img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/demo.gif" width="830" alt="Eight props playing: a bin, padlock, rocket, ghost, heart, mailbox, tomato timer and lightning bolt">

</div>

- **Tiny.** About 14 KB to start, then about 1.4 KB for each prop you use (compressed, as browsers download it).
- **No dependencies.** Its own small WebGL engine, and no image, model or sound files.
- **Works in any web app.** One web component for plain HTML, React, Vue, Svelte and the rest.
- **Considerate.** Follows light and dark, respects reduced motion, and stays silent until you turn sound on.

## Use it

```sh
npm install tinyprops
```

```html
<tiny-prop name="bin" size="120"></tiny-prop>
```

```js
import "tinyprops"

document.querySelector("tiny-prop").play() // when the file is deleted
```

In React, play it once the thing has really happened:

```jsx
import { useRef } from "react"
import "tinyprops"

export function DeleteButton({ onDelete }) {
  const bin = useRef(null)

  const remove = async () => {
    await onDelete()
    bin.current.play()
  }

  return (
    <button onClick={remove}>
      <tiny-prop ref={bin} name="bin" size="48" play="none" /> Delete file
    </button>
  )
}
```

In Next.js, put that in a client component. For TypeScript in React, add `import type {} from "tinyprops/react"`.

No build step? Add this instead of installing:

```html
<script type="module" src="https://tinyprops.dev/tinyprops.js"></script>
```

## Will it fit your app?

| | |
| --- | --- |
| **Works with** | Plain HTML, React 18 and 19, Next.js, Vue, Svelte, Solid and Preact |
| **Languages** | JavaScript and TypeScript, with types included |
| **Browsers** | Chrome and Edge 97, Firefox 104, Safari 15.4, or newer |
| **Phones** | Mobile websites, and web views inside an app. Not React Native, Flutter, SwiftUI or Jetpack Compose |
| **Price** | Free, also for paid work. MIT licence |

**Good for** the moments people should notice: a success or error, an empty screen, a first run, a wait. One on a screen is usually enough.

**Not for** small icons in menus and toolbars, since props need at least 48px. They also can't play in emails, PDFs or pages without JavaScript.

## The props

<a href="https://tinyprops.dev"><img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/props.webp" alt="All the props in rows"></a>

<details>
<summary>Every name, and what it's for</summary>

**Status**: `check` done, `warning` warning, `stop` access denied, `wifi` offline, `hourglass` loading, `washer` refreshing, `battery` charging, `light` status, `cone` error, `ghost` page not found, `box` no results, `moon` do not disturb, `snail` slow connection, `umbrella` covered, `thermometer` almost full, `icecream` ends soon, `progress` in progress

**Account**: `chick` signed up, `bunny` logged in, `door` logged out, `padlock` locked, `key` access granted, `code` code verified, `shield` protected, `finger` verified, `safe` password saved, `eye` password shown, `badge` profile, `team` member added, `toggle` turned on, `gears` settings, `sliders` customized, `chameleon` theme changed, `globe` language, `rope` on the waitlist, `cookie` cookies accepted

**Files**: `folder` files, `picture` photo added, `cabinet` archived, `chest` downloaded, `ufo` upload, `sync` synced, `cloud` backed up, `bin` deleted, `clip` attached, `camera` screenshot, `printer` exported, `stamp` copied, `eraser` undo, `toaster` saved, `bookmark` bookmarked

**Work**: `todo` task done, `tomato` focus session, `kanban` task moved, `chart` report ready, `calendar` scheduled, `clock` reminder, `pencil` signed, `pushpin` pinned, `vote` voted, `funnel` filtered, `plant` growing, `target` goal hit, `flag` milestone

**Build**: `rocket` launch, `terminal` build passed, `database` data imported, `server` server down, `bug` bug found, `bolt` automation ran, `robot` AI thinking, `wand` made by ai, `puzzle` integration added, `plug` connected, `keycap` shortcut, `cursor` click here, `mobile` app installed, `duck` debugging, `hammer` under construction, `extinguisher` fixed, `flask` beta feature, `branch` branch merged

**Messages**: `mailbox` inbox, `bell` notifications, `plane` sent, `chat` new message, `at` mentioned, `letter` invited, `link` link shared, `webcam` video call, `phone` incoming call, `headset` support online, `megaphone` announcement, `mic` recording, `radio` live now, `scissors` unsubscribed, `mood` feedback sent

**Shop**: `cart` checkout, `register` paid, `bag` added to cart, `qr` scan to pay, `credit` card added, `note` payment failed, `tag` price drop, `ticket` coupon, `truck` shipped, `parachute` delivered, `wallet` balance added, `coin` cashback, `piggy` savings, `open` now open, `burger` order ready, `crown` upgraded, `gem` premium, `infinity` unlimited

**Wins**: `heart` liked, `trophy` achievement, `popper` success, `star` rated, `gift` reward, `balloon` birthday, `medal` badge earned, `podium` leaderboard, `levelup` level up, `candle` streak, `dice` surprise me

**Learn**: `compass` getting started, `bulb` new idea, `magnifier` search, `lifebuoy` help, `book` docs, `cap` course finished, `clapper` video ready, `pin` location, `lamp` focus mode, `cup` take a break, `vinyl` now playing, `burst` what’s new

</details>

## Settings

| Attribute | What it does |
| --- | --- |
| `size` | Pixels or any CSS length. 160 by default. 48 is the smallest that reads well |
| `play` | What starts it: `click` (default), `hover`, `view` or `none` |
| `hold` | Stops at the key moment and stays there. The padlock stays open, the lamp stays on |
| `sound` | Turns its sound on. Off by default. Only one prop is heard at a time |
| `color`, `contrast` | 0 to 2, where 1 is normal |
| `text` | What the pencil writes, like `<tiny-prop name="pencil" text="Asha Rao">`. Up to 32 letters, accents included. Without it, or in a script it can't write yet, it signs a scribble |
| `label` | What screen readers say |

`play()` returns a promise that resolves when the action is done. `play({ silent: true })` skips the sound, `play({ volume: 0.5 })` halves it, and `hush()` fades it out. To change every prop at once: `setLook({ color: 1.2, contrast: 0.9 })`.

A prop is fetched the first time a page uses it, so the size of the set doesn't matter. To have them all ready from the start, for an app that works offline, use `import "tinyprops/all"` instead. For only the ones you choose:

```js
import { register } from "tinyprops/element"
import { bin } from "tinyprops/props/bin"
register(bin)
```

## Good to know

- Things fly a little outside their box. If your page scrolls sideways on phones, add `overflow-x: clip` to the parent.
- Shadows get stronger on a dark page, and props notice the theme by themselves. On pure black no shadow can show, so use a dark grey.
- With reduced motion on, a prop shows its key moment as a still instead of moving.
- Browsers block sound until the first tap or key press on a page, so a hover before that is silent.
- In Vue, set `isCustomElement: (tag) => tag === "tiny-prop"` in the compiler options, or it warns about an unknown component.
- In React 18, turn `hold` and `sound` off with `undefined`, not `false`: `hold={open || undefined}`.
- It needs WebGL 2, which a few browsers have turned off. Put a picture or an emoji inside, and those people see that instead of an empty space:

  ```html
  <tiny-prop name="bin" size="120"><img src="/bin.png" alt="" width="120"></tiny-prop>
  ```
- A misspelled name shows the same backup, and a warning in the console.

## Let your AI do it

```sh
npx skills add chandumakes/tinyprops
```

It picks the right prop for a moment in your app, or makes a new one in the same style.

## Work on it

```sh
npm install
npm run dev # http://localhost:3300
```

| Folder | What's inside |
| --- | --- |
| `src/props` | The props, one file each |
| `src/engine` | Shapes, materials, motion, light and sound |
| `src/element.js` | The `<tiny-prop>` element |
| `site` | The website |
| `skills` | The skill for AI coding tools |

To add a prop, follow [the guide](https://github.com/chandumakes/tinyprops/blob/main/skills/tinyprops/references/make-a-prop.md), save it in `src/props`, put its name in `site/src/groups.json` and run `npm run sync`. Pull requests and ideas are welcome.

## Thanks

Inspired by [Trinkets](https://drawtrinkets.com) by Jay Kadam and [Thiings](https://www.thiings.co). All props here are drawn from scratch in code.

MIT licence.
