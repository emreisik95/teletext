import { parseNote } from "./notes";

interface Note {
  frequency: number;
  duration: number;
}

export class TeletextSynthesizer {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;

  private ensureContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.audioContext.destination);
    }
    return this.audioContext;
  }

  async playMelody(noteString: string): Promise<void> {
    if (this.isPlaying) {
      this.stop();
      return;
    }

    const ctx = this.ensureContext();
    this.isPlaying = true;

    const notes = this.parseNoteString(noteString);
    let currentTime = ctx.currentTime;

    for (const note of notes) {
      if (!this.isPlaying) break;
      this.playNote(note.frequency, note.duration, currentTime);
      currentTime += note.duration / 1000 + 0.05; // Small gap between notes
    }

    // Wait for melody to finish
    const totalDuration = notes.reduce((sum, n) => sum + n.duration + 50, 0);
    await new Promise((resolve) => setTimeout(resolve, totalDuration));
    this.isPlaying = false;
  }

  private parseNoteString(noteString: string): Note[] {
    const noteNames = noteString.split(" ").filter((n) => n.trim());
    return noteNames.map((name) => ({
      frequency: parseNote(name),
      duration: 200, // 200ms per note
    }));
  }

  private playNote(frequency: number, duration: number, startTime: number): void {
    if (!this.audioContext || !this.masterGain) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // Square wave for authentic Nokia/teletext sound
    oscillator.type = "square";
    oscillator.frequency.value = frequency;

    // Simple envelope
    const attack = 0.01;
    const release = 0.05;
    const durationSec = duration / 1000;

    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.8, startTime + attack);
    gainNode.gain.setValueAtTime(0.8, startTime + durationSec - release);
    gainNode.gain.linearRampToValueAtTime(0, startTime + durationSec);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);

    oscillator.start(startTime);
    oscillator.stop(startTime + durationSec);
  }

  stop(): void {
    this.isPlaying = false;
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.masterGain = null;
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

// Singleton instance
let synthInstance: TeletextSynthesizer | null = null;

export function getSynthesizer(): TeletextSynthesizer {
  if (!synthInstance) {
    synthInstance = new TeletextSynthesizer();
  }
  return synthInstance;
}
