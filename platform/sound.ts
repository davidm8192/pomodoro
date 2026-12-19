import type { Sound } from "@/content/sounds";

let context: AudioContext | null = null;

/** Browsers stay silent until the user has interacted, so call this from any click or key press. */
export function unlockSound() {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

/** Plays at once, or not at all if the browser hasn't allowed sound yet. */
export function playSound(sound: Sound, volume: number, { falling = false } = {}) {
  if (!context || context.state !== "running" || volume <= 0) return;
  const master = context.createGain();
  // Ears hear loudness in steps, so squaring makes the slider feel even.
  master.gain.value = volume ** 2 * sound.gain * 0.5;
  master.connect(context.destination);

  const notes = falling ? [...sound.notes].reverse() : sound.notes;
  const start = context.currentTime + 0.02;
  let last: OscillatorNode | null = null;
  notes.forEach((frequency, i) => {
    const at = start + i * sound.step;
    const envelope = context!.createGain();
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(1, at + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + sound.fade);
    envelope.connect(master);
    last = context!.createOscillator();
    last.type = sound.wave;
    last.frequency.value = frequency;
    last.connect(envelope);
    last.start(at);
    last.stop(at + sound.fade);
  });
  last!.onended = () => master.disconnect();
}
