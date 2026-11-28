import type { Note } from "@/hooks/useNotes";

export function NoteItem({ note, onDelete }: { note: Note; onDelete: (id: string) => void }) {
  return (
    <li style={{ display: "flex", gap: 8, alignItems: "flex-start", background: "#fff", border: "1px solid #e5e5e5", borderRadius: 8, padding: "10px 12px" }}>
      <span style={{ flex: 1 }}>{note.text}</span>
      <button
        onClick={() => onDelete(note.id)}
        aria-label="Delete note"
        style={{ border: "none", background: "transparent", cursor: "pointer", color: "#999", fontSize: 16 }}
      >
        ✕
      </button>
    </li>
  );
}
