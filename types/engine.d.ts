type P2 = [number, number, number?];
type P3 = [number, number, number];
export interface Shape {
  p: number[];
  n: number[];
  t: number[];
}
export interface Material {
  c: number[];
  q: number[];
  glow: number[];
  f: number[];
}
export interface Part {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
  /** How much of it is drawn, from the start of a line. */ drawn: number;
  show: boolean;
  noShadow?: boolean;
  kids: Part[];
}
export function group(parent: Part, x?: number, y?: number, z?: number): Part;
export function add(
  parent: Part,
  shape: Shape,
  material: Material,
  x?: number,
  y?: number,
  z?: number,
): Part;
export function box(w: number, h: number, d: number, r?: number): Shape;
export function cyl(top: number, bottom: number, h: number, r?: number): Shape;
export function ball(r: number, squash?: number): Shape;
export function lathe(points: P2[]): Shape;
export function tube(path: P3[], r: number, sides?: number): Shape;
export function plate(
  outline: P2[],
  depth: number,
  options?: { bevel?: number; wall?: number },
): Shape;
export function crumple(r: number, seed?: number): Shape;
export function pit(a: number, b?: number): Shape;
export function hollow(color: string, a: number, b: number, depth: number): Material;
export function paint(color: string, rough?: number): Material;
export function matte(color: string): Material;
export function metal(color: string, rough?: number, shine?: number): Material;
export function wood(color: string): Material;
export function card(color: string): Material;
export function wax(color: string): Material;
export function sand(color: string): Material;
export function rubber(color: string): Material;
export function foil(color: string): Material;
export function glass(color?: string, alpha?: number): Material;
export function smoke(color: string): Material;
export function flame(): Material;
export function beam(color: string, top: number, length: number): Material;
export function pool(color: string, r: number): Material;
export const steel: Material, brass: Material, ink: Material;
export function clamp(v: number, a?: number, b?: number): number;
export function ease(t: number, from: number, to: number): number;
export function wobble(t: number, from: number, speed?: number, fade?: number): number;
export function spring(t: number, from: number, speed?: number, fade?: number): number;
export function toss(t: number, from: number, to: number): number;
export function squash(part: Part, amount: number): void;
export function tip(part: Part, angle: number, half: number): void;
