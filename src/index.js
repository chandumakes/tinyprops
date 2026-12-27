import { loader } from "./element.js";
import { names } from "./names.js";
export { TinyProp, setLook, register } from "./element.js";
export { names };

// A prop is fetched the first time a page uses it.
loader((name) => names.includes(name) && import(`./props/${name}.js`));
