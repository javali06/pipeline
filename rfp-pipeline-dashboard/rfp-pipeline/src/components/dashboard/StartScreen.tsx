/**
 * StartScreen.tsx
 *
 * Pre-pipeline landing screen shown when currentStepId === 0.
 * Uses the same panel/KPI design as the rest of the dashboard.
 */

import React from "react";
import { T } from "../../utils/tokens";
import { Panel, Btn } from "../common/ui";
import { usePipeline } from "../../hooks/usePipeline";
import { KPI_DATA } from "../../utils/mockData";
import { MiniSpark } from "../common/ui";

export function StartScreen() {
  const { startPipeline } = usePipeline();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #5929d0 0%, #312e81 100%)",
        borderRadius: 16, padding: "28px 32px", color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>
            🔍 RFP Discovery Pipeline
          </div>
          <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,.75)", maxWidth: 520, lineHeight: 1.6 }}>
            A 10-step automated pipeline: crawl procurement sources → apply rule engine →
            download documents → AI extraction → certifications → risk assessment →
            JSON export → human-in-loop review → forward approved → log & feedback.
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            {["Step-by-Step Execution", "API-Ready", "Human-in-Loop", "Audit Trail"].map(tag => (
              <span key={tag} style={{ padding: "3px 10px", background: "rgba(255,255,255,.15)", borderRadius: 99, fontSize: "0.65rem", fontWeight: 600 }}>{tag}</span>
            ))}
          </div>
        </div>
        <div style={{ marginLeft: 24 }}>
          <Btn onClick={startPipeline} size="md" style={{ background: "#fff", color: T.primary, fontWeight: 800, fontSize: "0.88rem", padding: "12px 28px", border: "none" }}>
            ▶ Start Pipeline
          </Btn>
        </div>
      </div>

      {/* Pipeline map */}
      <Panel>
        <div style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: T.text, marginBottom: 12 }}>Pipeline Overview — 10 Steps Across 4 Stages</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
            {[
              { stage: "Discovery",  color: T.primary, steps: ["1. Crawl Websites", "2. Filter RFPs", "3. Download Docs"] },
              { stage: "Analysis",   color: T.violet,  steps: ["4. Extract Tasks & Skills", "5. Identify Certifications", "6. Assess Risk"] },
              { stage: "Decision",   color: T.warning, steps: ["7. Convert to JSON", "8. Human-in-Loop Review", "9. Forward Approved"] },
              { stage: "Feedback",   color: T.teal,    steps: ["10. Log & Feedback Loop"] },
            ].map(g => (
              <div key={g.stage} style={{ border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden" }}>
                <div style={{ padding: "8px 12px", background: g.color, color: "#fff", fontSize: "0.7rem", fontWeight: 700 }}>{g.stage}</div>
                <div style={{ padding: "8px 12px" }}>
                  {g.steps.map(s => (
                    <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", fontSize: "0.65rem", color: T.textMd, borderBottom: `1px solid #F8FAFC` }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: g.color, flexShrink: 0 }} />{s}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {/* Last run KPIs */}
      <div>
        <div style={{ fontSize: "0.68rem", fontWeight: 600, color: T.textSm, textTransform: "uppercase", letterSpacing: ".8px", marginBottom: 8 }}>Last Run Metrics</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {KPI_DATA.map((kpi, i) => {
            const topColors = [
              `linear-gradient(90deg,${T.primary},${T.violet})`,
              `linear-gradient(90deg,${T.teal},${T.blue})`,
              `linear-gradient(90deg,${T.accent},#f0339a)`,
              `linear-gradient(90deg,${T.warning},#f59e0b)`,
            ];
            return (
              <div key={kpi.label} style={{ background: T.surface, borderRadius: 12, border: `1px solid ${T.border}`, padding: "16px 18px", boxShadow: T.shadow, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: topColors[i], borderRadius: "12px 12px 0 0" }} />
                <div style={{ fontSize: "0.6rem", fontWeight: 600, color: T.textSm, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 4 }}>{kpi.label}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div style={{ fontSize: "1.7rem", fontWeight: 800, color: T.text, lineHeight: 1 }}>{kpi.value}</div>
                  <span style={{ fontSize: "0.62rem", fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "#DCFCE7", color: T.success }}>{kpi.change}</span>
                </div>
                <MiniSpark data={kpi.spark} color={kpi.color} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// need T.accent and T.blue for gradient
const { accent: _a, blue: _b, ...rest } = T;
const T_ext = T as typeof T & { accent: string; blue: string };
