/**
 * OverviewDashboard.tsx
 *
 * Final screen shown when currentStepId > 10.
 * Full analytics view — preserves all existing design from original dashboard.
 */

import React from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { Download, Play } from "lucide-react";
import { T } from "../../utils/tokens";
import { Panel, PanelHd, Badge, Btn, MiniSpark } from "../common/ui";
import { usePipeline } from "../../hooks/usePipeline";
import {
  KPI_DATA, ACCURACY_TREND, PASS_FAIL_DATA, CONF_DIST,
  AUDIT_LOG_ENTRIES,
} from "../../utils/mockData";

const PIPELINE_STAGES = [
  { name: "Discovery", count: 1248, rate: "93.4%", color: T.primary },
  { name: "Analysis",  count: 1044, rate: "83.6%", color: T.violet  },
  { name: "Decision",  count: 302,  rate: "84.0%", color: T.warning },
  { name: "Feedback",  count: 226,  rate: "74.8%", color: T.teal    },
];

export function OverviewDashboard() {
  const { resetPipeline, state } = usePipeline();

  const logEntries = state.pipelineData.logResults?.entries ?? AUDIT_LOG_ENTRIES;
  const accuracy   = state.pipelineData.logResults?.accuracy ?? 91;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

      {/* Completion banner */}
      <div style={{
        background: "linear-gradient(135deg, #5929d0 0%, #3d1a8c 100%)",
        borderRadius: 16, padding: "18px 24px", color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ fontSize: "1.2rem", fontWeight: 800 }}>✅ Pipeline Complete — All 10 Steps Finished</div>
          </div>
          <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,.75)" }}>
            Started {state.startedAt ? new Date(state.startedAt).toLocaleTimeString() : "—"} · Finished {state.completedAt ? new Date(state.completedAt).toLocaleTimeString() : "—"} · AI Accuracy: {accuracy}%
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" style={{ background: "rgba(255,255,255,.15)", color: "#fff", borderColor: "transparent" }}>
            <Download size={13} /> Export Report
          </Btn>
          <Btn onClick={resetPipeline} style={{ background: "#fff", color: T.primary, border: "none", fontWeight: 700 }}>
            <Play size={13} /> Restart Pipeline
          </Btn>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {KPI_DATA.map((kpi, i) => {
          const topColors = [
            `linear-gradient(90deg,${T.primary},${T.violet})`,
            `linear-gradient(90deg,${T.teal},${T.blue})`,
            `linear-gradient(90deg,${T.accent},#f0339a)`,
            `linear-gradient(90deg,${T.warning},#f59e0b)`,
          ];
          return (
            <div key={kpi.label} style={{ background: T.surface, borderRadius: 12, border: `1px solid ${T.border}`, padding: "18px 20px", boxShadow: T.shadow, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: topColors[i], borderRadius: "12px 12px 0 0" }} />
              <div style={{ fontSize: "0.6rem", fontWeight: 600, color: T.textSm, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>{kpi.label}</div>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, color: T.text, lineHeight: 1 }}>{kpi.value}</div>
                <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "#DCFCE7", color: T.success }}>{kpi.change}</span>
              </div>
              <MiniSpark data={kpi.spark} color={kpi.color} />
            </div>
          );
        })}
      </div>

      {/* Pipeline Summary + Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <Panel>
          <PanelHd title="Pipeline Summary" icon="🔄" right={<Badge variant="success">All 10 Steps Complete</Badge>} />
          <div style={{ padding: "10px 14px" }}>
            <div style={{ fontSize: "0.62rem", color: T.textSm, marginBottom: 8 }}>Discovery → Analysis → Decision → Feedback</div>
            <div style={{ height: 10, borderRadius: 999, overflow: "hidden", display: "flex", background: "#e7edf6", marginBottom: 10 }}>
              <span style={{ width: "30%", background: "#5b8def", display: "block" }} />
              <span style={{ width: "26%", background: T.success, display: "block" }} />
              <span style={{ width: "24%", background: "#f59e0b", display: "block" }} />
              <span style={{ width: "20%", background: T.teal, display: "block" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
              {PIPELINE_STAGES.map(s => (
                <div key={s.name} style={{ border: `1px solid ${T.border}`, background: "#fff", borderRadius: 8, padding: "7px 8px" }}>
                  <div style={{ fontSize: "0.56rem", color: T.textSm, textTransform: "uppercase", letterSpacing: ".7px" }}>{s.name}</div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 800, color: T.text, marginTop: 2 }}>{s.count.toLocaleString()}</div>
                  <div style={{ fontSize: "0.58rem", color: T.textMd, marginTop: 2 }}>{s.rate} <span style={{ color: T.success, fontWeight: 700 }}>✓</span></div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
        <Panel>
          <PanelHd title="Quick Actions" icon="⚡" />
          <div style={{ padding: "10px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <Btn onClick={resetPipeline}><Play size={12} /> New Pipeline Run</Btn>
            <Btn variant="secondary"><Download size={12} /> Export Results</Btn>
          </div>
          <div style={{ padding: "0 14px 12px" }}>
            <div style={{ padding: "10px 12px", background: T.bg, borderRadius: 10, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 600, color: T.text, marginBottom: 6 }}>AI Accuracy This Run</div>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: T.primary, marginBottom: 2 }}>{accuracy}%</div>
              <div style={{ fontSize: "0.62rem", color: T.success, fontWeight: 600 }}>↑ +5% vs last week</div>
            </div>
          </div>
        </Panel>
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        <Panel>
          <PanelHd title="Pass / Fail Distribution" icon="📊" />
          <div style={{ padding: 12 }}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={PASS_FAIL_DATA} cx="50%" cy="50%" innerRadius={44} outerRadius={66} paddingAngle={4} dataKey="value">
                  {PASS_FAIL_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "center", gap: 14 }}>
              {PASS_FAIL_DATA.map(d => (
                <span key={d.name} style={{ fontSize: "0.65rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: d.color, display: "inline-block" }} />{d.name}: {d.value}
                </span>
              ))}
            </div>
          </div>
        </Panel>
        <Panel>
          <PanelHd title="Confidence Distribution" icon="📈" />
          <div style={{ padding: "8px 12px" }}>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={CONF_DIST}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="range" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip />
                <Bar dataKey="count" fill={T.violet} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <PanelHd title="AI Accuracy Trend" icon="🎯" />
          <div style={{ padding: "8px 12px" }}>
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={ACCURACY_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="w" tick={{ fontSize: 10 }} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <defs>
                  <linearGradient id="accOv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.primary} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={T.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="acc" stroke={T.primary} strokeWidth={2.5} fill="url(#accOv)" dot={{ fill: T.primary, r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Audit Log */}
      <Panel>
        <PanelHd title="Pipeline Audit Log" icon="📋" right={<Badge variant="success">{logEntries.length} events</Badge>} />
        <div style={{ padding: "4px 14px 12px" }}>
          {logEntries.map((log, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0", borderBottom: i < logEntries.length - 1 ? `1px solid #F1F5F9` : "none" }}>
              <span style={{ fontSize: "0.6rem", fontFamily: "monospace", color: T.textSm, width: 40, flexShrink: 0 }}>{log.time}</span>
              <span style={{ fontSize: "0.78rem" }}>{log.type === "success" ? "✅" : log.type === "error" ? "❌" : "⚠️"}</span>
              <span style={{ fontSize: "0.7rem", fontWeight: 700, flex: 1 }}>{log.event}</span>
              <span style={{ fontSize: "0.62rem", color: T.textSm }}>{log.detail}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
