import React from "react";
import { PipelineProvider } from "./context/PipelineContext";
import { Dashboard }        from "./pages/Dashboard";

export default function App() {
  return (
    <PipelineProvider>
      <Dashboard />
    </PipelineProvider>
  );
}
