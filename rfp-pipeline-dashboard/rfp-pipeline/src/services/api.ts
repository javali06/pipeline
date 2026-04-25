/**
 * api.ts — Centralised API service
 *
 * HOW TO CONNECT TO PYTHON BACKEND
 * ─────────────────────────────────
 * Set VITE_API_BASE_URL in your .env file, e.g.
 *   VITE_API_BASE_URL=http://localhost:8000
 *
 * Every function here calls the matching FastAPI/Flask endpoint.
 * When no backend is running, MOCK_MODE=true falls back to
 * simulated async responses so the UI still works.
 *
 * Python backend endpoint mapping:
 *   Step 1  – POST /api/crawl          → crawlSources()
 *   Step 2  – POST /api/filter         → filterRFPs()
 *   Step 3  – POST /api/download       → downloadDocuments()
 *   Step 4  – POST /api/extract        → extractTasks()
 *   Step 5  – POST /api/certifications → identifyCertifications()
 *   Step 6  – POST /api/risk           → assessRisk()
 *   Step 7  – POST /api/convert        → convertToJSON()
 *   Step 8  – POST /api/human-review   → sendToHIL()
 *   Step 9  – POST /api/forward        → forwardApproved()
 *   Step 10 – POST /api/logs           → logPipeline()
 */

import type {
  ApiResponse, CrawlResult, FilterResult, DownloadResult,
  ExtractResult, CertResult, RiskResult, JsonOutput,
  HilResult, ForwardResult, LogResult,
} from "../types/pipeline.types";

import {
  INITIAL_SOURCES, FILTER_RULES, ANALYSIS_RFPS,
  CERT_REGISTRY, HIL_RFPS, AUDIT_LOG_ENTRIES,
} from "../utils/mockData";

// ─── CONFIG ─────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env?.VITE_API_BASE_URL ?? "";
// Set to false to hit the real Python backend
const MOCK_MODE = !API_BASE;
const MOCK_DELAY_MS = 1800; // simulates network latency

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }
  const data = await res.json();
  return { success: true, data: data as T };
}

function ok<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

// ─── STEP 1 · POST /api/crawl ────────────────────────────────────────────────
export async function crawlSources(
  sources: typeof INITIAL_SOURCES
): Promise<ApiResponse<CrawlResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    const enabled = sources.filter(s => s.enabled);
    return ok<CrawlResult>({
      sources: enabled,
      totalListings: enabled.reduce((a, s) => a + s.listings, 0),
      totalErrors:   enabled.reduce((a, s) => a + s.errors, 0),
      duration: "27 min",
    });
  }
  return post<CrawlResult>("/api/crawl", { sources });
}

// ─── STEP 2 · POST /api/filter ───────────────────────────────────────────────
export async function filterRFPs(
  listingCount: number
): Promise<ApiResponse<FilterResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<FilterResult>({
      rules: FILTER_RULES,
      totalIn:     listingCount,
      totalPassed: 108,
      totalFailed: listingCount - 108,
    });
  }
  return post<FilterResult>("/api/filter", { listingCount });
}

// ─── STEP 3 · POST /api/download ─────────────────────────────────────────────
export async function downloadDocuments(
  rfpCount: number
): Promise<ApiResponse<DownloadResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<DownloadResult>({
      downloaded:       rfpCount,
      failed:           0,
      totalSizeMb:      342,
      indexedDocuments: rfpCount,
    });
  }
  return post<DownloadResult>("/api/download", { rfpCount });
}

// ─── STEP 4 · POST /api/extract ──────────────────────────────────────────────
export async function extractTasks(): Promise<ApiResponse<ExtractResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS + 400);
    return ok<ExtractResult>({ rfps: ANALYSIS_RFPS });
  }
  return post<ExtractResult>("/api/extract");
}

// ─── STEP 5 · POST /api/certifications ───────────────────────────────────────
export async function identifyCertifications(): Promise<ApiResponse<CertResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<CertResult>({
      registry: CERT_REGISTRY,
      flagged:  CERT_REGISTRY.filter(c => !c.known).map(c => c.name),
    });
  }
  return post<CertResult>("/api/certifications");
}

// ─── STEP 6 · POST /api/risk ─────────────────────────────────────────────────
export async function assessRisk(): Promise<ApiResponse<RiskResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<RiskResult>({
      rfps:        ANALYSIS_RFPS,
      overallRisk: "Medium",
    });
  }
  return post<RiskResult>("/api/risk");
}

// ─── STEP 7 · POST /api/convert ──────────────────────────────────────────────
export async function convertToJSON(): Promise<ApiResponse<JsonOutput>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<JsonOutput>({
      recordCount: 108,
      exportedAt:  new Date().toISOString(),
      sizeKb:      248,
      previewUrl:  "/api/export/latest.json",
    });
  }
  return post<JsonOutput>("/api/convert");
}

// ─── STEP 8 · POST /api/human-review ─────────────────────────────────────────
export async function sendToHIL(
  decisions?: Record<number, "approve" | "reject">
): Promise<ApiResponse<HilResult>> {
  if (MOCK_MODE) {
    await delay(500); // HIL step is interactive; just load data quickly
    return ok<HilResult>({
      pending:    HIL_RFPS,
      decisions:  decisions ?? {},
      notes:      {},
      feedback:   {},
      allDecided: false,
    });
  }
  return post<HilResult>("/api/human-review", { decisions });
}

// ─── STEP 9 · POST /api/forward ──────────────────────────────────────────────
export async function forwardApproved(
  decisions: Record<number, "approve" | "reject">
): Promise<ApiResponse<ForwardResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    const approved = Object.values(decisions).filter(d => d === "approve").length;
    const rejected = Object.values(decisions).filter(d => d === "reject").length;
    return ok<ForwardResult>({
      forwarded:      approved,
      rejected,
      estimatedValue: "$7.95M",
    });
  }
  return post<ForwardResult>("/api/forward", { decisions });
}

// ─── STEP 10 · POST /api/logs ─────────────────────────────────────────────────
export async function logPipeline(): Promise<ApiResponse<LogResult>> {
  if (MOCK_MODE) {
    await delay(MOCK_DELAY_MS);
    return ok<LogResult>({
      entries:        AUDIT_LOG_ENTRIES,
      accuracy:       91,
      improvementPct: 5,
    });
  }
  return post<LogResult>("/api/logs");
}
