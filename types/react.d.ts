import type { ClassAttributes, HTMLAttributes } from "react";
import type { TinyProp, TinyPropAttributes } from "./index.js";
export * from "./index.js";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "tiny-prop": TinyPropAttributes &
        Omit<HTMLAttributes<TinyProp>, "color"> &
        ClassAttributes<TinyProp>;
    }
  }
}
