"use client";

import type { ReactNode } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import { BackendStatus } from "./BackendStatus";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" agent="notes_agent" showDevConsole={false}>
      <BackendStatus />
      {children}
    </CopilotKit>
  );
}
