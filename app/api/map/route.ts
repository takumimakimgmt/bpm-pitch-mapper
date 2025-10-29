// app/api/map/route.ts

import { NextRequest, NextResponse } from "next/server";

// 音名シフト用：#系で統一（簡易）
// 例: "Am" -> root "A", quality "m"
const NOTE_SEQUENCE_SHARP = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

function shiftKey(baseKey: string, semitones: number): string {
  if (!baseKey) return "unknown";

  let quality = "";
  let root = baseKey;

  if (baseKey.endsWith("m")) {
    quality = "m";
    root = baseKey.slice(0, -1); // "Am" -> "A"
  }

  if (!NOTE_SEQUENCE_SHARP.includes(root)) {
    // 想定外表記 (例: フラット記号系など) はそのまま返す
    return baseKey;
  }

  const baseIndex = NOTE_SEQUENCE_SHARP.indexOf(root);
  // 半音を整数に丸める（0.5とか来ても近い半音に揃える）
  const shiftRounded = Math.round(semitones);
  const newIndex = (baseIndex + shiftRounded + NOTE_SEQUENCE_SHARP.length) % NOTE_SEQUENCE_SHARP.length;
  const newRoot = NOTE_SEQUENCE_SHARP[newIndex];

  return `${newRoot}${quality}`;
}

function artifactHint(semitones: number): string {
  const s = Math.abs(semitones);
  if (s < 2) return "low";
  if (s < 4) return "med";
  if (s < 6) return "medium-high";
  return "high (chipmunk / mud risk)";
}

type MapRequest = {
  base_bpm: number;
  base_key?: string;
  search_min_bpm: number;
  search_max_bpm: number;
  semitone_step?: number;
  bpm_precision?: number;
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as MapRequest;

  const baseBpm = body.base_bpm;
  const baseKey = body.base_key ?? "";
  const minBpm = body.search_min_bpm;
  const maxBpm = body.search_max_bpm;
  const step = body.semitone_step ?? 1.0;
  const precision = body.bpm_precision ?? 4;

  // -24〜+24 半音をscan (2オクターブ幅)
  const results: any[] = [];
  const low = Math.floor(-24 / step);
  const high = Math.floor(24 / step);

  for (let i = low; i <= high; i++) {
    const semitoneShift = i * step;

    // 再生速度倍率 = 2^(n/12)
    const ratio = Math.pow(2, semitoneShift / 12);
    const newBpm = baseBpm * ratio;

    if (newBpm >= minBpm && newBpm <= maxBpm) {
      const roundedBpm = Number(newBpm.toFixed(precision));
      const roundedRatio = Number(ratio.toFixed(6));

      results.push({
        semitones: Number(semitoneShift.toFixed(6)),
        bpm: roundedBpm,
        ratio: roundedRatio,
        approx_key: shiftKey(baseKey, semitoneShift),
        artifacts_hint: artifactHint(semitoneShift),
      });
    }
  }

  return NextResponse.json({
    results,
    notes:
      "Assumes playback speed change without formant correction. For clean pitch without tempo change, use time-stretch in DAW."
  });
}
