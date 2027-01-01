export const SHARP_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export const FLAT_NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;
export type Notation = "sharp" | "flat";
export type Mode = "major" | "minor";
export type MusicalKey = { root: number; mode: Mode };
export type MapRow = {
  semitones: number;
  bpm: number;
  ratio: number;
  approx_key: string;
  artifacts_hint: string;
};

export const BPM_PRECISION = 4;
const MAX_BPM = 9999;
const mod12 = (n: number) => ((n % 12) + 12) % 12;
export function notesFor(notation: Notation) {
  return notation === "flat" ? FLAT_NOTES : SHARP_NOTES;
}

export function keyName(key: MusicalKey, notation: Notation) {
  return notesFor(notation)[mod12(key.root)] + (key.mode === "minor" ? "m" : "");
}

export function prettyNote(note: string) {
  return note.replaceAll("#", "♯").replaceAll("b", "♭");
}

export function parseKey(value: string): { key: MusicalKey; notation: Notation } | null {
  const match = value.trim().replaceAll("♯", "#").replaceAll("♭", "b")
    .match(/^([A-G])([#b]?)\s*(minor|major|min|maj|m)?$/i);
  if (!match) return null;
  const [, letter, accidental, quality = ""] = match;
  const natural = SHARP_NOTES.indexOf(letter.toUpperCase() as typeof SHARP_NOTES[number]);
  const root = mod12(natural + (accidental === "#" ? 1 : accidental.toLowerCase() === "b" ? -1 : 0));
  return {
    key: { root, mode: /^(m|min|minor)$/i.test(quality) ? "minor" : "major" },
    notation: accidental.toLowerCase() === "b" ? "flat" : "sharp",
  };
}

function artifactHint(semitones: number): string {
  const s = Math.abs(semitones);
  if (s < 2) return "low";
  if (s < 4) return "med";
  if (s < 6) return "medium-high";
  return "high (chipmunk / mud risk)";
}

export function validBpm(value: number): boolean {
  return Number.isFinite(value) && value > 0 && value <= MAX_BPM;
}

export function validateBpmRange(base: number, min: number, max: number): string | null {
  if (![base, min, max].every(validBpm)) return "BPMは0より大きく9999以下の数値を入力してください。";
  if (min > max) return "検索開始BPMは検索終了BPM以下にしてください。";
  return null;
}

export function mapPitch(base: number, min: number, max: number, key: MusicalKey | null, notation: Notation = "sharp"): MapRow[] {
  if (validateBpmRange(base, min, max)) return [];
  const rows: MapRow[] = [];
  // Fixed one-semitone increments, retaining the existing two-octave range.
  for (let semitones = -24; semitones <= 24; semitones++) {
    const ratio = 2 ** (semitones / 12);
    const bpm = base * ratio;
    if (bpm < min || bpm > max) continue;
    rows.push({
      semitones,
      bpm: Number(bpm.toFixed(BPM_PRECISION)),
      ratio: Number(ratio.toFixed(6)),
      approx_key: key ? keyName({ root: key.root + semitones, mode: key.mode }, notation) : "unknown",
      artifacts_hint: artifactHint(semitones),
    });
  }
  return rows;
}
