export interface Sound {
  id: string;
  name: string;
  wave: OscillatorType;
  /** Seconds for a note to fade out. */
  fade: number;
  /** Evens out waves that sound louder than others. */
  gain: number;
  /** Rises to announce a break. Played backwards, it falls to call you back to study. */
  notes: readonly number[];
  /** Seconds between notes. */
  step: number;
}

const DEFS: Sound[] = [
  { id: "bell", name: "cabin bell", wave: "sine", fade: 1.4, gain: 0.9, notes: [659.25, 783.99, 1046.5], step: 0.28 },
  { id: "chime", name: "wind chime", wave: "triangle", fade: 1.1, gain: 0.8, notes: [880, 1174.66, 1318.51, 1760, 1567.98], step: 0.16 },
  { id: "marimba", name: "marimba", wave: "triangle", fade: 0.35, gain: 1, notes: [392, 523.25, 659.25, 783.99], step: 0.15 },
  { id: "arcade", name: "arcade", wave: "square", fade: 0.14, gain: 0.35, notes: [523.25, 659.25, 783.99, 1046.5, 1318.51], step: 0.09 },
];

export const SOUNDS: Record<string, Sound> = Object.fromEntries(DEFS.map((sound) => [sound.id, sound]));

/** Saved as the alarm when the user wants silence. */
export const NO_SOUND = "none";
