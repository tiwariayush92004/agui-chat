"use client";

import { ChatExtensions } from "@/components/ChatExtensions";
import { CopilotChat } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import { NotesPanel } from "@/components/NotesPanel";
import { useNotes } from "@/hooks/useNotes";

export default function Page() {
  const { notes, removeNote, running } = useNotes();

  return (
    <main style={{ display: "flex", height: "100dvh", overflow: "hidden", background: "#f7f7f8", color: "#111" }}>

        <ChatExtensions />

      <section style={{ flex: 2, minWidth: 0, display: "flex", flexDirection: "column", background: "#fff", borderRight: "1px solid #e5e5e5" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #e5e5e5" }}>
          <span style={{ fontWeight: 600 }}>Research Assistant</span>
          <span
            aria-live="polite"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13,
              color: running ? "#b45309" : "#15803d",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: running ? "#f59e0b" : "#22c55e",
              }}
            />
            {running ? "Thinking…" : "Ready"}
          </span>
        </header>
        <div style={{ flex: 1, minHeight: 0 }}>
          <CopilotChat className="h-full" labels={{ initial: "Ask me anything. I can save notes." }} />
        </div>
      </section>
      <NotesPanel notes={notes} onDelete={removeNote} />
    </main>
  );
}
