"use client";

import { useRenderTool, useConfigureSuggestions } from "@copilotkit/react-core/v2";
import { z } from "zod";

function Card({ icon, title, body, status }: { icon: string; title: string; body?: string; status: string }) {
  const done = status === "complete";
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "8px 0", padding: "10px 12px", border: "1px solid #e5e5e5", borderRadius: 10, background: "#fafafa", fontSize: 14 }}>
      <span>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{title}</div>
        {body && <div style={{ color: "#555", marginTop: 2 }}>{body}</div>}
      </div>
      <span style={{ fontSize: 12, color: done ? "#15803d" : "#b45309" }}>{done ? "Done" : "Working…"}</span>
    </div>
  );
}

export function ChatExtensions() {
  useRenderTool({
    name: "add_note",
    parameters: z.object({ text: z.string() }),
    render: ({ status, parameters }) => (
      <Card icon="📝" title="Saving note" body={parameters?.text} status={status} />
    ),
  });

  useRenderTool({
    name: "remove_note",
    parameters: z.object({ note_id: z.string() }),
    render: ({ status }) => <Card icon="🗑️" title="Removing note" status={status} />,
  });

    useRenderTool({
    name: "list_notes",
    parameters: z.object({}),
    render: ({ status }) => (
      <Card icon="🔍" title="Checking your notes" status={status} />
    ),
  });

  useConfigureSuggestions({
    suggestions: [
      { title: "Save a fact", message: "Save a note that Kolkata is on the Hooghly river." },
      { title: "Research + save", message: "Explain what AG-UI is in two sentences and save the key point as a note." },
      { title: "What do I have?", message: "What notes do I have right now?" },
    ],
    available: "before-first-message",
  });

  return null;
}
