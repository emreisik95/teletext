/**
 * Melody notation: note, octave, duration - for example "F#4q" or "C5h-".
 *
 *   w whole, h half, q quarter, e eighth, s sixteenth
 *   r a rest; a quarter unless it carries its own duration ("re")
 *   - ties the note on for half of its length again
 */
export interface Note {
  /** Hertz, or null for a rest. */
  frequency: number | null;
  /** Length in quarter notes. */
  beats: number;
}

const BEATS: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function parseNote(token: string): Note {
  const match = /^(?:(r)|([A-G])(#?)(\d))([whqes]?)(-?)$/.exec(token);
  if (!match) throw new Error(`Unknown note "${token}"`);
  const [, rest, letter, sharp, octave, duration, tie] = match;
  const beats = BEATS[duration || "q"] * (tie ? 1.5 : 1);
  if (rest) return { frequency: null, beats };
  const semitone = SEMITONES[letter] + (sharp ? 1 : 0) + (Number(octave) - 4) * 12;
  // A4 (440 Hz) is nine semitones above C4.
  return { frequency: 440 * 2 ** ((semitone - 9) / 12), beats };
}

export function parseMelody(notes: string): Note[] {
  return notes.split(/\s+/).filter(Boolean).map(parseNote);
}
