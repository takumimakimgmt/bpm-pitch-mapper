// components/ResultTable.tsx
"use client";

type Row = {
  semitones: number;
  bpm: number;
  ratio: number;
  approx_key: string;
  artifacts_hint: string;
};

export default function ResultTable({ rows }: { rows: Row[] }) {
  if (!rows || rows.length === 0) {
    return (
      <div style={{
        color: "#94a3b8",
        fontSize: ".9rem",
        padding: "1rem",
        backgroundColor: "#1e293b",
        borderRadius: "12px",
        border: "1px solid #475569"
      }}>
        結果なし
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: "#1e293b",
      borderRadius: "12px",
      border: "1px solid #475569",
      overflowX: "auto"
    }}>
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: ".9rem",
        color: "#f8fafc"
      }}>
        <thead style={{ backgroundColor: "#334155" }}>
          <tr>
            <th style={thStyle}>Semitone</th>
            <th style={thStyle}>BPM</th>
            <th style={thStyle}>Ratio</th>
            <th style={thStyle}>Key (approx)</th>
            <th style={thStyle}>Artifacts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={idx} style={idx % 2 === 0 ? rowEven : rowOdd}>
              <td style={tdStyle}>{r.semitones}</td>
              <td style={tdStyle}>{r.bpm}</td>
              <td style={tdStyle}>{r.ratio}</td>
              <td style={tdStyle}>{r.approx_key}</td>
              <td style={tdStyle}>{r.artifacts_hint}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{
        padding: "1rem",
        fontSize: ".8rem",
        lineHeight: 1.4,
        color: "#94a3b8"
      }}>
        注:このツールはタイムストレッチせず「再生速度そのまま上げ下げでピッチも上がる」前提。
        DAWでピッチ固定したい場合はタイムストレッチを使用してください。
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: ".75rem",
  fontWeight: 600,
  color: "#f8fafc",
  whiteSpace: "nowrap",
  borderBottom: "1px solid #475569"
};

const tdStyle: React.CSSProperties = {
  padding: ".75rem",
  color: "#f8fafc",
  borderBottom: "1px solid #475569",
  whiteSpace: "nowrap"
};

const rowEven: React.CSSProperties = {
  backgroundColor: "#1e293b"
};

const rowOdd: React.CSSProperties = {
  backgroundColor: "#0f172a"
};
