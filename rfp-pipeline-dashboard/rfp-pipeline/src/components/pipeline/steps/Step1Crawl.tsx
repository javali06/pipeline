/**
 * Step1Crawl.tsx — Stage: Discovery
 * POST /api/crawl
 */

import React, { useState } from "react";
import { Globe, ToggleLeft, ToggleRight, Plus, X, AlertTriangle, CheckCircle2 } from "lucide-react";
import { T } from "../../../utils/tokens";
import { Panel, PanelHd, Badge, Btn } from "../../common/ui";
import { StepCard } from "../StepCard";
import { usePipeline } from "../../../hooks/usePipeline";
import { crawlSources } from "../../../services/api";
import { INITIAL_SOURCES } from "../../../utils/mockData";
import type { SourceCrawlRecord } from "../../../types/pipeline.types";

export function Step1Crawl() {
  const { runStep, goNext } = usePipeline();
  const [sources, setSources] = useState<SourceCrawlRecord[]>(INITIAL_SOURCES);
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl]   = useState("");
  const [newCred, setNewCred] = useState("");
  const [validating, setValidating] = useState<number | null>(null);
  const [crawlResult, setCrawlResult] = useState<SourceCrawlRecord[] | null>(null);

  const enabled = sources.filter(s => s.enabled);

  const handleRun = () =>
    runStep(1, async () => {
      const res = await crawlSources(sources);
      if (!res.success || !res.data) throw new Error(res.error ?? "Crawl failed");
      setCrawlResult(res.data.sources);
      return {
        data: { crawlResults: res.data },
        message: `Crawled ${res.data.totalListings} listings from ${res.data.sources.length} sources`,
      };
    });

  const toggleSource = (id: number) =>
    setSources(s => s.map(x => x.id === id ? { ...x, enabled: !x.enabled } : x));

  const addSource = () => {
    if (!newUrl.trim()) return;
    setSources(s => [...s, {
      id: Date.now(), url: newUrl, category: "Custom", freq: "Daily",
      enabled: true, credential: newCred || "••••••••",
      listings: 0, passed: 0, discarded: 0, errors: 0, startTime: "—", endTime: "—",
    }]);
    setNewUrl(""); setNewCred(""); setShowAdd(false);
  };

  return (
    <StepCard stepId={1} onRun={handleRun} onNext={goNext} runLabel="Trigger Crawl">
      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
        {[
          { label: "Active Sources", val: enabled.length, color: T.primary },
          { label: "Listings Found", val: crawlResult ? crawlResult.reduce((a, s) => a + s.listings, 0) : "—", color: T.violet },
          { label: "Passed Filters", val: crawlResult ? crawlResult.reduce((a, s) => a + s.passed, 0) : "—", color: T.success },
          { label: "Error Count",    val: crawlResult ? crawlResult.reduce((a, s) => a + s.errors, 0) : "—", color: T.warning },
        ].map(k => (
          <div key={k.label} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 16px", boxShadow: T.shadow }}>
            <div style={{ fontSize: "0.6rem", color: T.textSm, textTransform: "uppercase", letterSpacing: ".8px", fontWeight: 600, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: k.color }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Source Management */}
      <Panel>
        <PanelHd
          title="Crawl Sources & Credentials"
          icon={<Globe size={13} />}
          right={<Btn variant="secondary" size="xs" onClick={() => setShowAdd(!showAdd)}><Plus size={12} /> Add Source</Btn>}
        />
        {showAdd && (
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${T.border}`, background: "#f5f0fd", display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 140 }}>
              <label style={{ fontSize: "0.62rem", color: T.textSm, display: "block", marginBottom: 3 }}>Source URL</label>
              <input value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="https://portal.gov/rfps"
                style={{ width: "100%", padding: "7px 10px", fontSize: "0.72rem", border: `1.5px solid ${T.border}`, borderRadius: 8, outline: "none", fontFamily: "Poppins, sans-serif" }} />
            </div>
            <div style={{ width: 160 }}>
              <label style={{ fontSize: "0.62rem", color: T.textSm, display: "block", marginBottom: 3 }}>Credential</label>
              <input type="password" value={newCred} onChange={e => setNewCred(e.target.value)} placeholder="API key"
                style={{ width: "100%", padding: "7px 10px", fontSize: "0.72rem", border: `1.5px solid ${T.border}`, borderRadius: 8, outline: "none", fontFamily: "Poppins, sans-serif" }} />
            </div>
            <Btn onClick={addSource}>Add</Btn>
            <button onClick={() => setShowAdd(false)} style={{ cursor: "pointer", background: "none", border: "none" }}><X size={16} color={T.textSm} /></button>
          </div>
        )}
        <div style={{ padding: "0 14px" }}>
          {sources.map((src, i) => (
            <div key={src.id} style={{ display: "grid", gridTemplateColumns: "32px minmax(0,1fr) 90px 80px 80px", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: i < sources.length - 1 ? `1px solid #F8FAFC` : "none" }}>
              <button onClick={() => toggleSource(src.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                {src.enabled ? <ToggleRight size={22} color={T.success} /> : <ToggleLeft size={22} color={T.textSm} />}
              </button>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 600, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{src.url}</div>
                <div style={{ fontSize: "0.6rem", color: T.textSm }}>{src.category} · {src.freq}</div>
              </div>
              <Badge variant={src.enabled ? "success" : "neutral"}>{src.enabled ? "Active" : "Disabled"}</Badge>
              <div style={{ fontSize: "0.62rem", color: T.textMd, fontFamily: "monospace" }}>{src.credential || <i>none</i>}</div>
              <button onClick={() => { setValidating(src.id); setTimeout(() => setValidating(null), 1400); }}
                disabled={validating === src.id}
                style={{ padding: "3px 8px", fontSize: "0.6rem", border: `1px solid ${T.border}`, borderRadius: 6, background: "#fff", cursor: "pointer", fontFamily: "Poppins, sans-serif", opacity: validating === src.id ? 0.5 : 1 }}>
                {validating === src.id ? "Testing…" : "Validate ↗"}
              </button>
            </div>
          ))}
        </div>
      </Panel>

      {/* Results table (shown after crawl) */}
      {crawlResult && (
        <Panel>
          <PanelHd title="Crawl Activity Results" icon={<Globe size={13} />}
            right={<Badge variant="success">✓ Crawl Complete</Badge>} />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#FAFBFD" }}>
                  {["Source URL","Start","End","Listings","Passed","Discarded","Errors","Status"].map(h => (
                    <th key={h} style={{ padding: "6px 10px", textAlign: "left", fontSize: "0.6rem", fontWeight: 700, color: T.textSm, textTransform: "uppercase", letterSpacing: ".8px", borderBottom: `1px solid ${T.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {crawlResult.map((src, i) => (
                  <tr key={src.id} style={{ borderBottom: i < crawlResult.length - 1 ? `1px solid #F1F5F9` : "none" }}>
                    <td style={{ padding: "7px 10px", fontSize: "0.68rem", fontWeight: 600, color: T.primary }}>{src.url}</td>
                    <td style={{ padding: "7px 10px", fontSize: "0.62rem", fontFamily: "monospace" }}>{src.startTime}</td>
                    <td style={{ padding: "7px 10px", fontSize: "0.62rem", fontFamily: "monospace" }}>{src.endTime}</td>
                    <td style={{ padding: "7px 10px", fontWeight: 700, fontSize: "0.7rem" }}>{src.listings}</td>
                    <td style={{ padding: "7px 10px", fontWeight: 700, fontSize: "0.7rem", color: T.success }}>{src.passed}</td>
                    <td style={{ padding: "7px 10px", fontSize: "0.7rem", color: T.danger }}>{src.discarded}</td>
                    <td style={{ padding: "7px 10px", fontSize: "0.7rem" }}><span style={{ color: src.errors > 0 ? T.warning : T.success, fontWeight: 700 }}>{src.errors}</span></td>
                    <td style={{ padding: "7px 10px" }}>
                      {src.errors > 0
                        ? <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.62rem", fontWeight: 700, color: T.warning }}><AlertTriangle size={11} /> Warning</span>
                        : <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.62rem", fontWeight: 700, color: T.success }}><CheckCircle2 size={11} /> OK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </StepCard>
  );
}
