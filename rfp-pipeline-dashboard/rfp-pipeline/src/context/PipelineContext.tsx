/**
 * PipelineContext.tsx
 *
 * Central state machine for the 10-step linear pipeline.
 * Rules:
 *  - Only one step is "active" at a time.
 *  - A step must finish (status === "completed") before "Next" is enabled.
 *  - Steps cannot be skipped; currentStepId increments by 1 only.
 *  - currentStepId === 0  → pipeline not yet started (shows overview)
 *  - currentStepId === 11 → all done (shows final overview/dashboard)
 */

import React, {
  createContext, useContext, useReducer, useCallback, type ReactNode,
} from "react";

import type {
  PipelineState, PipelineStep, StepStatus, PipelineData,
  StepResult, StageGroup, PipelineStage,
} from "../types/pipeline.types";

import { T } from "../utils/tokens";

// ─── STEP DEFINITIONS ────────────────────────────────────────────────────────
const STEP_DEFINITIONS: Omit<PipelineStep, "status" | "result">[] = [
  // ── STAGE: DISCOVERY ──
  { id: 1,  key: "crawl",    label: "Crawl Websites",          description: "Scan configured sources and collect RFP listings", stage: "discovery", apiEndpoint: "/api/crawl",       icon: "🌐" },
  { id: 2,  key: "filter",   label: "Filter RFPs",             description: "Apply rule engine to discard irrelevant listings",  stage: "discovery", apiEndpoint: "/api/filter",      icon: "⚙️" },
  { id: 3,  key: "download", label: "Download Documents",      description: "Fetch and index full RFP documents",                stage: "discovery", apiEndpoint: "/api/download",    icon: "📥" },
  // ── STAGE: ANALYSIS ──
  { id: 4,  key: "extract",  label: "Extract Tasks & Skills",  description: "AI-powered task and skill extraction from docs",    stage: "analysis",  apiEndpoint: "/api/extract",     icon: "🤖" },
  { id: 5,  key: "certs",    label: "Identify Certifications", description: "Map required certifications per RFP",               stage: "analysis",  apiEndpoint: "/api/certifications", icon: "🪪" },
  { id: 6,  key: "risk",     label: "Assess Risk & Eligibility",description: "Score risk, eligibility, and confidence per RFP", stage: "analysis",  apiEndpoint: "/api/risk",        icon: "⚠️" },
  // ── STAGE: DECISION ──
  { id: 7,  key: "convert",  label: "Convert to JSON",         description: "Serialise enriched RFP data to structured JSON",   stage: "decision",  apiEndpoint: "/api/convert",     icon: "📄" },
  { id: 8,  key: "hil",      label: "Human-in-Loop Review",    description: "Present RFPs for human approval or rejection",      stage: "decision",  apiEndpoint: "/api/human-review", icon: "👁️" },
  { id: 9,  key: "forward",  label: "Forward Approved RFPs",   description: "Send approved opportunities downstream",            stage: "decision",  apiEndpoint: "/api/forward",     icon: "📤" },
  // ── STAGE: FEEDBACK ──
  { id: 10, key: "log",      label: "Log & Feedback Loop",     description: "Audit trail, AI accuracy metrics, model feedback",  stage: "feedback",  apiEndpoint: "/api/logs",        icon: "📋" },
];

export const STAGE_GROUPS: StageGroup[] = [
  { id: "discovery", label: "Discovery", icon: "🔍", color: T.primary, steps: [1, 2, 3] },
  { id: "analysis",  label: "Analysis",  icon: "🤖", color: T.violet,  steps: [4, 5, 6] },
  { id: "decision",  label: "Decision",  icon: "👁️", color: T.warning, steps: [7, 8, 9] },
  { id: "feedback",  label: "Feedback",  icon: "📋", color: T.teal,    steps: [10]       },
];

function buildInitialSteps(): PipelineStep[] {
  return STEP_DEFINITIONS.map(def => ({ ...def, status: "idle" as StepStatus }));
}

// ─── STATE ───────────────────────────────────────────────────────────────────
const initialState: PipelineState = {
  currentStepId: 0,
  steps:         buildInitialSteps(),
  pipelineData:  {},
  isRunning:     false,
};

// ─── ACTIONS ─────────────────────────────────────────────────────────────────
type Action =
  | { type: "START_PIPELINE" }
  | { type: "SET_STEP_STATUS"; stepId: number; status: StepStatus }
  | { type: "COMPLETE_STEP";   stepId: number; result: StepResult; data?: Partial<PipelineData> }
  | { type: "ERROR_STEP";      stepId: number; error: string }
  | { type: "NEXT_STEP" }
  | { type: "RESET_PIPELINE" };

function reducer(state: PipelineState, action: Action): PipelineState {
  switch (action.type) {
    case "START_PIPELINE":
      return { ...state, currentStepId: 1, startedAt: new Date().toISOString() };

    case "SET_STEP_STATUS":
      return {
        ...state,
        isRunning: action.status === "running",
        steps: state.steps.map(s =>
          s.id === action.stepId ? { ...s, status: action.status } : s
        ),
      };

    case "COMPLETE_STEP":
      return {
        ...state,
        isRunning: false,
        pipelineData: { ...state.pipelineData, ...(action.data ?? {}) },
        steps: state.steps.map(s =>
          s.id === action.stepId
            ? { ...s, status: "completed", result: action.result }
            : s
        ),
      };

    case "ERROR_STEP":
      return {
        ...state,
        isRunning: false,
        steps: state.steps.map(s =>
          s.id === action.stepId
            ? { ...s, status: "error", result: { success: false, message: action.error, timestamp: new Date().toISOString() } }
            : s
        ),
      };

    case "NEXT_STEP": {
      const next = state.currentStepId + 1;
      // 11 signals pipeline complete
      return {
        ...state,
        currentStepId: next,
        completedAt: next > 10 ? new Date().toISOString() : state.completedAt,
      };
    }

    case "RESET_PIPELINE":
      return { ...initialState, steps: buildInitialSteps() };

    default:
      return state;
  }
}

// ─── CONTEXT TYPE ────────────────────────────────────────────────────────────
interface PipelineContextValue {
  state:          PipelineState;
  currentStep:    PipelineStep | null;
  activeStage:    PipelineStage | null;
  canGoNext:      boolean;
  completedCount: number;
  totalSteps:     number;

  startPipeline:  () => void;
  runStep:        (stepId: number, executor: () => Promise<{ data?: Partial<PipelineData>; message: string }>) => Promise<void>;
  goNext:         () => void;
  resetPipeline:  () => void;
  getStep:        (stepId: number) => PipelineStep | undefined;
  getStageForStep:(stepId: number) => StageGroup | undefined;
}

const PipelineContext = createContext<PipelineContextValue | null>(null);

// ─── PROVIDER ────────────────────────────────────────────────────────────────
export function PipelineProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const currentStep = state.steps.find(s => s.id === state.currentStepId) ?? null;
  const activeStage = currentStep?.stage ?? null;
  const completedCount = state.steps.filter(s => s.status === "completed").length;
  const canGoNext = !!(currentStep?.status === "completed" && !state.isRunning);

  const startPipeline = useCallback(() => dispatch({ type: "START_PIPELINE" }), []);
  const goNext        = useCallback(() => dispatch({ type: "NEXT_STEP" }),       []);
  const resetPipeline = useCallback(() => dispatch({ type: "RESET_PIPELINE" }), []);
  const getStep       = useCallback((id: number) => state.steps.find(s => s.id === id), [state.steps]);
  const getStageForStep = useCallback(
    (stepId: number) => STAGE_GROUPS.find(g => g.steps.includes(stepId)),
    []
  );

  /**
   * runStep — orchestrates one step execution:
   *   1. Mark as running
   *   2. Call executor (which calls the API)
   *   3. On success → mark completed
   *   4. On failure → mark error
   */
  const runStep = useCallback(
    async (
      stepId: number,
      executor: () => Promise<{ data?: Partial<PipelineData>; message: string }>
    ) => {
      dispatch({ type: "SET_STEP_STATUS", stepId, status: "running" });
      try {
        const { data, message } = await executor();
        dispatch({
          type: "COMPLETE_STEP",
          stepId,
          data,
          result: {
            success:   true,
            message,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        dispatch({ type: "ERROR_STEP", stepId, error: errMsg });
      }
    },
    []
  );

  const value: PipelineContextValue = {
    state, currentStep, activeStage, canGoNext,
    completedCount, totalSteps: 10,
    startPipeline, runStep, goNext, resetPipeline, getStep, getStageForStep,
  };

  return (
    <PipelineContext.Provider value={value}>
      {children}
    </PipelineContext.Provider>
  );
}

// ─── HOOK ────────────────────────────────────────────────────────────────────
export function usePipelineCtx(): PipelineContextValue {
  const ctx = useContext(PipelineContext);
  if (!ctx) throw new Error("usePipelineCtx must be used within <PipelineProvider>");
  return ctx;
}
