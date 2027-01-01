import { parseMelody } from "./notation";

/** Silence at the end of each note, so repeated notes stay distinct. */
const GAP_SECONDS = 0.02;
const VOLUME = 0.12;

/** Plays melodies with the square wave of a nineties phone. */
export class MelodyPlayer {
  private context: AudioContext | null = null;
  private stopCurrent: (() => void) | null = null;

  /** Resolves when the melody has ended or was stopped. */
  async play(notes: string, tempo: number): Promise<void> {
    this.stop();
    const context = (this.context ??= new AudioContext());

    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    const oscillator = context.createOscillator();
    oscillator.type = "square";
    oscillator.connect(gain);

    const finished = new Promise<void>((resolve) => {
      oscillator.onended = () => {
        gain.disconnect();
        resolve();
      };
    });
    let started = false;
    let cancelled = false;
    const stop = () => {
      cancelled = true;
      if (started) oscillator.stop();
    };
    this.stopCurrent = stop;

    await context.resume();
    if (cancelled) {
      gain.disconnect();
      return;
    }

    let time = context.currentTime + 0.05;
    for (const { frequency, beats } of parseMelody(notes)) {
      const length = (beats * 60) / tempo;
      if (frequency !== null) {
        oscillator.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(VOLUME, time);
        gain.gain.setValueAtTime(0, time + Math.max(length - GAP_SECONDS, length / 2));
      }
      time += length;
    }
    oscillator.start();
    oscillator.stop(time);
    started = true;

    await finished;
    if (this.stopCurrent === stop) this.stopCurrent = null;
  }

  stop(): void {
    this.stopCurrent?.();
    this.stopCurrent = null;
  }

  dispose(): void {
    this.stop();
    void this.context?.close();
    this.context = null;
  }
}
