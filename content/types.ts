import type { PlacedItem } from "@/core/save/schema";
import type { Phase, TimerStatus } from "@/core/timer/types";

/**
 * A PNG holding one or more equal frames. Sizes are in art pixels. Frames sit
 * side by side, or one above another for backdrops, which repeat sideways.
 */
export interface SpriteDef {
  src: string;
  w: number;
  h: number;
  frames?: number;
}

/** Frames in order, each held for its own time. Loops. */
export type Anim = readonly { frame: number; ms: number }[];

export interface Point {
  x: number;
  y: number;
}

/** What an object does. The code for each lives in features/behaviors.ts. */
export type BehaviorId = "clock" | "exit" | "shop" | "tasks" | "window";

/** Live content drawn on top of an object, such as the countdown on the sign. */
export type DisplayId = "timer";

export type Zone = "wall" | "floor" | "surface";

export interface ItemDef {
  id: string;
  name: string;
  zone: Zone;
  sprite: SpriteDef;
  anim?: Anim;
  /** Space taken up when arranging the room. */
  footprint: { w: number; h: number };
  /** Lies flat, like a rug, so everything else on the floor is drawn over it. */
  flat?: boolean;
  /** Named points, from the sprite's top left. `seat` is where a companion sits. */
  anchors?: Record<string, Point>;
  behavior?: BehaviorId;
  display?: DisplayId;
  /** Which frame to show for each state the behaviour reports. */
  states?: Record<string, number>;
  /** Can't be moved. */
  fixed?: boolean;
  /** Owned by everyone from the start. */
  starter?: boolean;
  /** In acorns. Only for decoration, never for anything useful. */
  price?: number;
}

export type CompanionPose = "idle" | "study" | "break" | "sleep" | "celebrate" | "walk";

export interface CompanionDef {
  id: string;
  name: string;
  sheet: SpriteDef;
  /** The point that rests on a seat or the ground. */
  pivot: Point;
  /** Top left of an accessory worn there. */
  anchors: { face: Point; head: Point };
  /** Only `idle` is required. Missing poses use it. */
  animations: { idle: Anim } & Partial<Record<CompanionPose, Anim>>;
  /** Accessories worn in a pose. */
  wears?: Partial<Record<CompanionPose, { sprite: SpriteDef; at: "face" | "head" }>>;
}

export interface BackdropLayer {
  /** Art-pixel rows this layer covers. "top"/"bottom" reach past the stage to the window's edge. */
  from: number | "top";
  to: number | "bottom";
  color?: string;
  sprite?: SpriteDef;
  anim?: Anim;
  /** Moves the pattern sideways forever: milliseconds per art pixel. */
  driftMs?: number;
}

export type SceneId = "outside" | "cabin";

export interface SceneDef {
  id: SceneId;
  name: string;
  /** Columns that must stay in view in a narrow window. The sides are cropped to them. */
  focus: { x: number; w: number };
  backdrop: readonly BackdropLayer[];
  defaultLayout: readonly PlacedItem[];
  /** The placed item whose `seat` anchor the companion uses. */
  companionSeat?: string;
  /** When the scene can be visited. "free" is after a finished plan. */
  openDuring: readonly (Phase | "free" | Extract<TimerStatus, "idle">)[];
}
