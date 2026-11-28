"use client";

import { useCoAgent } from "@copilotkit/react-core";

export type Note = { id: string; text: string };
type AgentState = { notes: Note[] };

export function useNotes() {
  const { state, setState, running } = useCoAgent<AgentState>({
    name: "notes_agent",
    initialState: { notes: [] },
  });

  const notes = state.notes ?? [];

  // Updates the UI immediately; the agent receives the new state on its next run
  const removeNote = (id: string) =>
    setState({ notes: notes.filter((n) => n.id !== id) });

  return { notes, removeNote, running };
}
