import type { Note } from "@/hooks/useNotes";
import { NoteItem } from "./NoteItem";

export function NotesPanel({ notes, onDelete }: { notes: Note[]; onDelete: (id: string) => void }) {
  return (
    <aside style={{ flex: 1, minWidth: 260, maxWidth: 420, padding: 20, overflowY: "auto" }}>
      <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Notes ({notes.length})</h2>
      {notes.length ? (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {notes.map((n) => (
            <NoteItem key={n.id} note={n} onDelete={onDelete} />
          ))}
        </ul>
      ) : (
        <p style={{ color: "#777" }}>No notes yet. Ask the assistant to save one.</p>
      )}
    </aside>
  );
}
