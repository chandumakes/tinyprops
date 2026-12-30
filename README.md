<div align="center">

<a href="https://tinyprops.dev"><img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/logo.webp" width="300" alt="tinyprops"></a>

**Animated 3D icons that react to your app.**<br>
Delete a file and the bin eats it. Unlock a feature and the padlock springs open.

[Try them all](https://tinyprops.dev) &nbsp;&nbsp; [Docs](https://tinyprops.dev/docs) &nbsp;&nbsp; [Ask for a prop](https://github.com/chandumakes/tinyprops/issues/new)

<img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/demo.gif" width="830" alt="Eight props playing: a bin, padlock, rocket, ghost, heart, mailbox, tomato timer and lightning bolt">

</div>

- **Tiny.** About 15 KB to start, then under 2 KB for each prop you use (compressed).
- **No dependencies.** Its own small WebGL engine, and no image, model or sound files.
- **Works in any web app.** Plain HTML, React, Vue, Svelte and the rest, with types included.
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

No build step? Use this instead of installing:

```html
<script type="module" src="https://tinyprops.dev/tinyprops.js"></script>
```

React, Vue, Svelte and Next.js examples, and every setting, are in [the docs](https://tinyprops.dev/docs).

## The props

<a href="https://tinyprops.dev"><img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/props.webp" alt="All the props in rows"></a>

Open any of them on [the website](https://tinyprops.dev) to play it, copy its code, or download a GIF, MP4 or PNG.

## Will it fit your app?

**Good for** the moments people should notice: a success or error, an empty screen, a first run, a wait. One on a screen is usually enough.

**Not for** small icons in menus and toolbars, since props need at least 48px. They don’t work in React Native, Flutter or other native apps.

**Browsers:** Chrome and Edge 97, Firefox 104, Safari 15.4, or newer.

## Let your AI do it

```sh
npx skills add chandumakes/tinyprops
```

It picks the right prop for a moment in your app, or makes a new one in the same style.

## Work on it

`npm install`, then `npm run dev`. To add a prop, follow [the guide](https://github.com/chandumakes/tinyprops/blob/main/skills/tinyprops/references/make-a-prop.md), save it in `src/props`, put its name in `site/src/groups.json` and run `npm run sync`. Pull requests and ideas are welcome.

## Thanks

Inspired by [Trinkets](https://drawtrinkets.com) by Jay Kadam and [Thiings](https://www.thiings.co). All props here are drawn from scratch in code.

Free for any project, also paid work. MIT licence.
