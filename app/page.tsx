"use client";

import { useState } from "react";
import KeyPicker from "../components/KeyPicker";
import ResultTable from "../components/ResultTable";
import { mapPitch, validateBpmRange, type MusicalKey, type Notation } from "../lib/pitch";

export default function Home() {
  const [baseBpm, setBaseBpm] = useState("85");
  const [musicalKey, setMusicalKey] = useState<MusicalKey | null>({ root: 9, mode: "minor" });
  const [notation, setNotation] = useState<Notation>("sharp");
  const [minBpm, setMinBpm] = useState("120");
  const [maxBpm, setMaxBpm] = useState("150");

  const base = Number(baseBpm), min = Number(minBpm), max = Number(maxBpm);
  const error = validateBpmRange(base, min, max);
  const rows = error ? [] : mapPitch(base, min, max, musicalKey, notation);

  return (
    <main className="workspace">
      <header className="app-header">
        <div className="brand"><span className="brand-mark" aria-hidden="true">⇄</span><h1>BPM / Pitch Mapper</h1></div>
        <p>再生速度を変えたときの BPM とキーを計算</p>
      </header>
      <div className="workspace-grid">
        <section className="panel inputs" aria-labelledby="settings-title">
          <h2 id="settings-title">元の音源</h2>
          <div className="input-field">
            <label htmlFor="base-bpm">元BPM</label>
            <div className="number-wrap">
              <input id="base-bpm" type="number" min="0.0001" max="9999" step="any" inputMode="decimal"
                value={baseBpm} onChange={e => setBaseBpm(e.target.value)} onFocus={e => e.target.select()} />
              <span className="input-unit">BPM</span>
            </div>
          </div>
          <KeyPicker musicalKey={musicalKey} notation={notation} onKeyChange={setMusicalKey} onNotationChange={setNotation} />
          <div className="range-section">
            <h2>検索範囲</h2>
            <div className="range-grid">
              <div className="input-field">
                <label htmlFor="min-bpm">開始 BPM</label>
                <input id="min-bpm" type="number" min="0.0001" max="9999" step="any" inputMode="decimal"
                  value={minBpm} onChange={e => setMinBpm(e.target.value)} onFocus={e => e.target.select()} />
              </div>
              <span className="range-dash" aria-hidden="true">–</span>
              <div className="input-field">
                <label htmlFor="max-bpm">終了 BPM</label>
                <input id="max-bpm" type="number" min="0.0001" max="9999" step="any" inputMode="decimal"
                  value={maxBpm} onChange={e => setMaxBpm(e.target.value)} onFocus={e => e.target.select()} />
              </div>
            </div>
          </div>
          {error && <p className="input-error" role="alert">{error}</p>}
        </section>
        <section className="panel results" aria-labelledby="results-title">
          <div className="results-header">
            <div>
              <h2 id="results-title">変換先 BPM <span className="result-count">{rows.length} 件</span></h2>
              <p>BPMをクリック・タップしてコピー</p>
            </div>
          </div>
          {error ? <p className="empty-state">入力内容を確認してください。</p> :
            rows.length ? <ResultTable rows={rows} /> :
              <p className="empty-state">±24半音の範囲内に候補がありません。検索範囲を変更してください。</p>}
          <p className="method-note">ピッチを固定しない再生速度の変更（Varispeed）を想定。音色変化は移調幅による目安です。</p>
        </section>
      </div>
      <footer className="footer">BPM ⇄ Pitch Mapper · crafted by 呼吸震源 / REM起動核</footer>
    </main>
  );
}
