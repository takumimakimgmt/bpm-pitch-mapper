"use client";

import { useEffect, useRef, useState } from "react";
import { BPM_PRECISION, prettyNote, type MapRow } from "../lib/pitch";

export default function ResultTable({ rows }: { rows: MapRow[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copySequence = useRef(0);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function copyBpm(value: string) {
    const sequence = ++copySequence.current;
    if (timer.current) clearTimeout(timer.current);
    setCopied(null);
    setMessage("");
    try {
      await navigator.clipboard.writeText(value);
      if (sequence !== copySequence.current) return;
      setCopied(value);
      setMessage(`${value} BPM をコピーしました`);
    } catch {
      if (sequence !== copySequence.current) return;
      setMessage("コピーできませんでした。BPMを選択して手動でコピーしてください。");
    }
    timer.current = setTimeout(() => { setCopied(null); setMessage(""); }, 2200);
  }

  return (
    <>
      <table className="result-table">
        <thead><tr>
          <th scope="col">ピッチ</th>
          <th scope="col">BPM</th>
          <th scope="col">キー</th>
          <th scope="col">音色変化</th>
        </tr></thead>
        <tbody>
          {rows.map(row => {
            const bpm = row.bpm.toFixed(BPM_PRECISION);
            const shift = Math.abs(row.semitones);
            const intensity = shift < 2 ? "小" : shift < 4 ? "中" : shift < 6 ? "やや大" : "大";
            const isCopied = copied === bpm;
            return (
              <tr key={row.semitones}>
                <td className="pitch">{row.semitones > 0 ? "+" : ""}{row.semitones}<span className="unit"> st</span></td>
                <td>
                  <button type="button" className={`bpm-copy ${isCopied ? "copied" : ""}`}
                    onClick={() => void copyBpm(bpm)} aria-label={`${bpm} BPMをコピー`}>
                    <span>{bpm}</span><span className={isCopied ? "copy-check" : "copy-icon"} aria-hidden="true" />
                  </button>
                </td>
                <td className="result-key">{row.approx_key === "unknown" ? "—" : prettyNote(row.approx_key)}</td>
                <td><span className={`intensity intensity-${shift < 4 ? "low" : shift < 6 ? "mid" : "high"}`}>{intensity}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="copy-feedback" role="status" aria-live="polite">{message}</div>
    </>
  );
}
