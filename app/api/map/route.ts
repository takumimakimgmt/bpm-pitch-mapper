import { NextRequest, NextResponse } from "next/server";
import { mapPitch, parseKey, validateBpmRange } from "../../../lib/pitch";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { base_bpm, search_min_bpm, search_max_bpm, base_key } = body;
    if (![base_bpm, search_min_bpm, search_max_bpm].every(v => typeof v === "number")) {
      return NextResponse.json({ error: "BPM values must be numbers." }, { status: 400 });
    }
    const error = validateBpmRange(base_bpm, search_min_bpm, search_max_bpm);
    if (error) return NextResponse.json({ error }, { status: 400 });
    const parsed = typeof base_key === "string" ? parseKey(base_key) : null;
    return NextResponse.json({
      results: mapPitch(base_bpm, search_min_bpm, search_max_bpm, parsed?.key ?? null, parsed?.notation ?? "sharp"),
      notes: "Assumes playback speed change without formant correction. One semitone steps; BPM precision four decimal places."
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
}
