// app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";

export const metadata: Metadata = {
  title: "BPM ⇄ Pitch Mapper",
  description:
    "元BPMから等分平均律（半音/分割）に沿ったBPMリストを素早く生成します。再生速度そのままピッチ変化前提のBPM候補を一括で可視化。"
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body
        style={{
          minHeight: "100vh",
          backgroundColor: "#0f172a",
          color: "#f8fafc",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "2rem",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif',
          gap: "2rem",
        }}
      >
        {children}

        {/* フッター署名（全ページ共通で入れておくと強い） */}
        <footer
          style={{
            color: "#94a3b8",
            fontSize: ".7rem",
            lineHeight: 1.4,
            textAlign: "center",
            maxWidth: "480px",
            marginTop: "2rem",
          }}
        >
          BPM ⇄ Pitch Mapper v0.0.1
          <br />
          crafted by 呼吸震源 / REM起動核
        </footer>

        {/* アクセス解析 */}
        <Analytics />
      </body>
    </html>
  );
}
