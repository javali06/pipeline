/**
 * Dashboard.tsx — Root page component
 *
 * Renders:
 *  - Sticky gradient header (identical to original)
 *  - Sticky pipeline-aware navbar (stage tabs + search)
 *  - PipelineShell (step progress tracker)
 *  - StepContainer (active step content)
 */

import React from "react";
import { Search } from "lucide-react";
import { T, STAGE_COLORS } from "../utils/tokens";
import { StepProgress }   from "../components/pipeline/StepProgress";
import { StepContainer }  from "../components/pipeline/StepContainer";
import { usePipeline }    from "../hooks/usePipeline";

export function Dashboard() {
  const {
    state, STAGE_GROUPS, isPipelineStarted, isPipelineDone,
    completedCount, totalSteps,
  } = usePipeline();
  const { currentStepId } = state;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: T.bg, minHeight: "100vh" }}>

      {/* ── HEADER ── */}
      <header style={{
        background: "linear-gradient(90deg,#A855F7 0%,#6B8EF0 50%,#01CAB8 100%)",
        padding: "0 22px", height: 52,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", letterSpacing: ".5px" }}>
            RFP Discovery Dashboard
          </span>
          {isPipelineStarted && !isPipelineDone && (
            <span style={{ background: "rgba(255,255,255,.2)", color: "#fff", fontSize: "0.62rem", fontWeight: 600, padding: "2px 10px", borderRadius: 99 }}>
              Step {currentStepId} / {totalSteps}
            </span>
          )}
          {isPipelineDone && (
            <span style={{ background: "rgba(22,163,74,.3)", color: "#fff", fontSize: "0.62rem", fontWeight: 700, padding: "2px 10px", borderRadius: 99 }}>
              ✓ Pipeline Complete
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ background: "rgba(255,255,255,.15)", color: "#fff", fontSize: "0.68rem", fontWeight: 500, padding: "4px 12px", borderRadius: 99, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 6px #4ade80", display: "inline-block" }} />
            {isPipelineStarted ? "Pipeline Running" : "Pipeline Ready"}
          </div>
          <div style={{ background: "rgba(255,255,255,.15)", color: "#fff", fontSize: "0.68rem", fontWeight: 500, padding: "4px 12px", borderRadius: 99 }}>
            ⏱ Last sync: 3m ago
          </div>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "1rem", cursor: "pointer" }}>🔔</div>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "1rem", cursor: "pointer" }}>⚙️</div>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, color: "#fff", border: "2px solid rgba(255,255,255,.4)" }}>AS</div>
        </div>
      </header>

      {/* ── NAVBAR ── */}
      <nav style={{
        background: T.surface, borderBottom: `1px solid ${T.border}`,
        position: "sticky", top: 52, zIndex: 99,
        display: "flex", alignItems: "center", padding: "8px 16px", gap: 6,
        boxShadow: "0 2px 8px rgba(0,0,0,.04)", overflowX: "auto",
      }}>
        <span style={{ fontSize: "0.55rem", fontWeight: 700, color: T.textSm, textTransform: "uppercase", letterSpacing: "1.2px", padding: "0 6px", whiteSpace: "nowrap" }}>
          Pipeline Stages
        </span>

        {STAGE_GROUPS.map(group => {
          const stageSteps    = state.steps.filter(s => s.stage === group.id);
          const stageComplete = stageSteps.every(s => s.status === "completed");
          const stageCurrent  = !stageComplete && stageSteps.some(s => s.id === currentStepId || s.status === "running");
          const color         = STAGE_COLORS[group.id];

          return (
            <div
              key={group.id}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "7px 12px", fontSize: "0.72rem",
                fontWeight: stageCurrent ? 700 : 600,
                color: stageCurrent ? color : stageComplete ? T.success : T.textMd,
                borderRadius: 9, position: "relative",
                background: stageCurrent ? `${color}15` : "transparent",
                whiteSpace: "nowrap",
              }}
            >
              <span>{group.icon}</span>
              <span>{group.label}</span>
              {stageComplete && <span style={{ fontSize: "0.6rem" }}>✓</span>}
              {stageCurrent && (
                <div style={{ position: "absolute", left: 8, right: 8, bottom: 0, height: 3, background: color, borderRadius: "3px 3px 0 0" }} />
              )}
            </div>
          );
        })}

        <div style={{ flex: 1 }} />

        {/* Progress indicator */}
        {isPipelineStarted && !isPipelineDone && (
          <span style={{ fontSize: "0.68rem", color: T.textMd, fontWeight: 600, whiteSpace: "nowrap", marginRight: 8 }}>
            {completedCount}/{totalSteps} steps done
          </span>
        )}

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: 7, background: T.bg, border: `1.5px solid ${T.border}`, borderRadius: 9, padding: "5px 10px", minWidth: 200 }}>
          <Search size={13} color={T.textSm} />
          <input type="text" placeholder="Search RFPs, skills, keywords…" style={{ border: "none", background: "transparent", fontSize: "0.68rem", color: T.text, outline: "none", width: "100%", fontFamily: "Poppins, sans-serif" }} />
        </div>
      </nav>

      {/* ── MAIN ── */}
      <main style={{ padding: "14px 18px", maxWidth: 1400, margin: "0 auto" }}>

        {/* Pipeline Step Progress (hidden on pre-start and overview) */}
        {isPipelineStarted && !isPipelineDone && (
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, boxShadow: T.shadow, marginBottom: 12 }}>
            {/* Header row */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px 0" }}>
              <div>
                <div style={{ fontSize: "0.74rem", fontWeight: 700, color: T.text }}>
                  Pipeline Execution
                  <span style={{ color: T.textSm, fontWeight: 600 }}> · {completedCount}/{totalSteps} steps complete</span>
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "0.6rem", fontWeight: 600, color: T.textMd, background: "#F8FAFC", border: `1px solid ${T.border}`, borderRadius: 999, padding: "2px 8px" }}>
                    🔄 Model updated <strong style={{ color: T.success }}>6h ago</strong>
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "0.6rem", fontWeight: 600, color: T.textMd, background: "#F8FAFC", border: `1px solid ${T.border}`, borderRadius: 999, padding: "2px 8px" }}>
                    📈 Accuracy improved <strong style={{ color: T.success }}>+4.2%</strong>
                  </span>
                </div>
              </div>
              {/* Mini counts */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 6, textAlign: "center" }}>
                {[{ label: "Total", val: "1,248" }, { label: "Scraped", val: "1,044" }, { label: "In Progress", val: "163" }, { label: "Complete", val: "302" }].map(k => (
                  <div key={k.label} style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 9, padding: "6px 10px" }}>
                    <div style={{ fontSize: "0.52rem", color: T.textSm, textTransform: "uppercase", letterSpacing: ".8px", fontWeight: 600 }}>{k.label}</div>
                    <div style={{ marginTop: 2, fontSize: "0.9rem", fontWeight: 800, color: T.text }}>{k.val}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* Step dots */}
            <StepProgress />
          </div>
        )}

        {/* Active step / screen */}
        <div key={currentStepId} style={{ animation: "fadeIn .2s ease" }}>
          <StepContainer />
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin   { from { transform: rotate(0deg); }              to { transform: rotate(360deg); } }
        @keyframes pulse-ring { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #F1F5F9; }
        ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: #94A3B8; }
      `}</style>
    </div>
  );
}
