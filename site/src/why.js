// Why Tinyprops exists: a few words, signed.
import { box } from "../../src/props/box.js";
import { cat } from "../../src/props/cat.js";
import { ghost } from "../../src/props/ghost.js";
import { ask } from "./ask.js";
import { $ } from "./kit.js";
import { side } from "./side.js";

side(box, cat, ghost);
$("#wants").onclick = () => ask("");
