export type PropName =
  | "mailbox"
  | "check"
  | "dog"
  | "heart"
  | "padlock"
  | "cart"
  | "goats"
  | "bell"
  | "cat"
  | "butterfly"
  | "rocket"
  | "puffer"
  | "todo"
  | "typewriter"
  | "letter"
  | "hamster"
  | "castle"
  | "wifi"
  | "turtle"
  | "register"
  | "undo"
  | "chick"
  | "trophy"
  | "plane"
  | "pigeon"
  | "bug"
  | "chart"
  | "gift"
  | "bouquet"
  | "code"
  | "cloud"
  | "warning"
  | "cards"
  | "robot"
  | "link"
  | "qr"
  | "team"
  | "parrot"
  | "bag"
  | "terminal"
  | "folder"
  | "boomerang"
  | "bunny"
  | "branch"
  | "stop"
  | "compass"
  | "combo"
  | "kanban"
  | "progress"
  | "burst"
  | "cctv"
  | "chat"
  | "popper"
  | "credit"
  | "mood"
  | "sorter"
  | "database"
  | "picture"
  | "door"
  | "hourglass"
  | "doorbell"
  | "bulb"
  | "calendar"
  | "at"
  | "note"
  | "gavel"
  | "server"
  | "cabinet"
  | "star"
  | "key"
  | "washer"
  | "jar"
  | "magnifier"
  | "clock"
  | "tag"
  | "bolt"
  | "chest"
  | "gauge"
  | "shield"
  | "battery"
  | "webcam"
  | "ticket"
  | "balloon"
  | "lifebuoy"
  | "pencil"
  | "wand"
  | "ufo"
  | "finger"
  | "light"
  | "truck"
  | "phone"
  | "puzzle"
  | "sync"
  | "book"
  | "pushpin"
  | "safe"
  | "cone"
  | "parachute"
  | "rope"
  | "medal"
  | "plug"
  | "bin"
  | "eye"
  | "cap"
  | "headset"
  | "wallet"
  | "ghost"
  | "keycap"
  | "clip"
  | "podium"
  | "coin"
  | "badge"
  | "box"
  | "clapper"
  | "vote"
  | "cursor"
  | "camera"
  | "megaphone"
  | "piggy"
  | "toggle"
  | "moon"
  | "mobile"
  | "printer"
  | "pin"
  | "funnel"
  | "levelup"
  | "open"
  | "mic"
  | "gears"
  | "snail"
  | "duck"
  | "stamp"
  | "burger"
  | "lamp"
  | "plant"
  | "sliders"
  | "umbrella"
  | "candle"
  | "hammer"
  | "eraser"
  | "radio"
  | "crown"
  | "cup"
  | "target"
  | "chameleon"
  | "thermometer"
  | "extinguisher"
  | "toaster"
  | "gem"
  | "dice"
  | "scissors"
  | "vinyl"
  | "flag"
  | "globe"
  | "icecream"
  | "flask"
  | "bookmark"
  | "infinity"
  | "cookie"
  | "tomato";

export interface Prop {
  name: string;
  title: string;
  /** The moment it fits, like "Deleted". */
  use: string;
  action: string;
  /** Resting turn, in radians. */
  yaw: number;
  /** Seconds the action takes. */
  length: number;
  /** The second `hold` stops at. */
  hold: number;
  /** The second it carries on from when `hold` is taken away. Same as `hold` if left out. */
  back?: number;
  make(root: any, light: any, text?: string | null): (t: number) => void;
  sound?(sounds: any, text?: string | null): void;
}

export interface TinyPropAttributes {
  name: PropName | (string & {});
  /** Pixels, or any CSS length. 160 by default, 48 at the smallest. */
  size?: number | string;
  /** What starts it: a click (default), hover, scrolling into view, or only your code. */
  play?: "click" | "hover" | "view" | "none";
  /** Stops at its key moment and stays there: the padlock stays open, the lamp stays on. */
  hold?: boolean | "";
  /** Turns its sound on. One prop is heard at a time. */
  sound?: boolean | "";
  /** What the pencil writes, up to 32 letters. Without it, it signs a scribble. */
  text?: string;
  /** 0 to 2. 1 is normal. */
  color?: number | string;
  /** 0 to 2. 1 is normal. */
  contrast?: number | string;
  /** What screen readers say. */
  label?: string;
}

export class TinyProp extends HTMLElement {
  /** Plays the action once. Resolves when it's finished. */
  play(options?: { silent?: boolean; volume?: number }): Promise<void>;
  /** Fades out its sound. The motion carries on. */
  hush(): void;
  /** Shows one exact second of the action. */
  show(t: number): void;
}

/** Colour and contrast for every prop that doesn't set its own. */
export function setLook(look: { color?: number; contrast?: number }): void;
/** Adds your own props. */
export function register(...props: Prop[]): void;
/** The name of every prop. */
export const names: PropName[];

declare global {
  interface HTMLElementTagNameMap {
    "tiny-prop": TinyProp;
  }
}
