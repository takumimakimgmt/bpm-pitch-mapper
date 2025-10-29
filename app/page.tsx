"use client";

import { useState } from "react";
import ResultTable from "../components/ResultTable";

export default function Home() {
  const [baseBpm, setBaseBpm] = useState("85");
  const [baseKey, setBaseKey] = useState("Am");
  const [minBpm, setMinBpm] = useState("120");
  const [maxBpm, setMaxBpm] = useState("150");
  const [step, setStep] = useState("1.0");
  const [precision, setPrecision] = useState("4");

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<any[]>([]);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_bpm: parseFloat(baseBpm),
          base_key: baseKey,
          search_min_bpm: parseFloat(minBpm),
          search_max_bpm: parseFloat(maxBpm),
          semitone_step: parseFloat(step),
          bpm_precision: parseInt(precision, 10)
        })
      });

      const data = await res.json();
      setRows(data.results || []);
    } catch (err) {
      console.error(err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={mainStyle}>
      <section style={cardStyle}>
        <h1 style={h1Style}>BPM ⇄ Pitch Mapper</h1>
        <p style={subtitleStyle}>
          元BPMから等分平均律（半音/分割）に沿ったBPMリストを素早く生成します。
        </p>

        <div style={fieldGroup}>
          <label style={labelStyle}>元BPM</label>
          <input
            style={inputStyle}
            value={baseBpm}
            onChange={e => setBaseBpm(e.target.value)}
          />

          <label style={labelStyle}>元キー（表示用）</label>
          <input
            style={inputStyle}
            value={baseKey}
            onChange={e => setBaseKey(e.target.value)}
            placeholder="Am / G#m / etc"
          />

          <label style={labelStyle}>検索開始 BPM</label>
          <input
            style={inputStyle}
            value={minBpm}
            onChange={e => setMinBpm(e.target.value)}
          />

          <label style={labelStyle}>検索終了 BPM</label>
          <input
            style={inputStyle}
            value={maxBpm}
            onChange={e => setMaxBpm(e.target.value)}
          />

          <label style={labelStyle}>ステップ（半音単位）</label>
          <input
            style={inputStyle}
            value={step}
            onChange={e => setStep(e.target.value)}
          />

          <label style={labelStyle}>小数点精度（BPM）</label>
          <input
            style={inputStyle}
            value={precision}
            onChange={e => setPrecision(e.target.value)}
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            ...buttonStyle,
            backgroundColor: loading ? "#475569" : "#10b981"
          }}
        >
          {loading ? "生成中..." : "生成"}
        </button>
      </section>

      <section style={cardStyle}>
        <h2 style={h2Style}>結果</h2>
        <ResultTable rows={rows} />
      </section>

      <footer style={{ color: "#94a3b8", fontSize: ".75rem", lineHeight: 1.4, textAlign: "center", maxWidth: "480px" }}>
        Built for quick modulation — change base BPM, set a target range,
        choose semitone resolution.
      </footer>
    </main>
  );
}

const mainStyle: React.CSSProperties = {
  minHeight: "100vh",
  backgroundColor: "#0f172a",
  color: "#f8fafc",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "2rem",
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif',
  gap: "2rem"
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "#1e293b",
  borderRadius: "12px",
  border: "1px solid #475569",
  width: "100%",
  maxWidth: "480px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
  padding: "1.5rem"
};

const h1Style: React.CSSProperties = {
  fontSize: "1.4rem",
  fontWeight: 600,
  margin: 0,
  color: "#f8fafc"
};

const h2Style: React.CSSProperties = {
  fontSize: "1.1rem",
  fontWeight: 600,
  margin: "0 0 .75rem",
  color: "#f8fafc"
};

const subtitleStyle: React.CSSProperties = {
  fontSize: ".9rem",
  color: "#94a3b8",
  lineHeight: 1.4,
  margin: ".5rem 0 1.5rem"
};

const fieldGroup: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr",
  gap: ".75rem",
  marginBottom: "1rem"
};

const labelStyle: React.CSSProperties = {
  fontSize: ".8rem",
  fontWeight: 500,
  color: "#f8fafc"
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  backgroundColor: "#0f172a",
  color: "#f8fafc",
  borderRadius: "8px",
  border: "1px solid #475569",
  padding: ".6rem .75rem",
  fontSize: ".9rem"
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: "8px",
  padding: ".75rem 1rem",
  fontWeight: 600,
  fontSize: ".95rem",
  color: "#0f172a",
  border: "none",
  cursor: "pointer"
};
