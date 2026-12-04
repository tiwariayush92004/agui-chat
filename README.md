# AG-UI Research Assistant

A chat interface where an AI agent and the user share live state. The agent saves
and removes notes with tools, the UI shows those notes in a side panel, and edits
the user makes in the UI are visible to the agent on its next turn.

## Stack
- **Backend:** Pydantic AI agent (Gemini, free tier) served over the AG-UI protocol with FastAPI
- **Protocol:** AG-UI (streamed events: text, tool calls, state snapshots)
- **Frontend:** Next.js + CopilotKit (chat, shared state, generative UI)

## Architecture

```mermaid
flowchart LR
  U[Browser: CopilotChat + NotesPanel] -->|messages + state| R[Next.js runtime /api/copilotkit]
  R -->|AG-UI over HTTP/SSE| A[FastAPI + Pydantic AI agent :9000]
  A -->|Gemini API| G[(Gemini models, fallback chain)]
  A -->|TEXT, TOOL_CALL, STATE_SNAPSHOT events| R
  R --> U
```

## How shared state works
1. `AppState` (Pydantic) on the backend mirrors `AgentState` (TypeScript) on the frontend.
2. The agent's tools (`add_note`, `remove_note`) mutate state and return a `STATE_SNAPSHOT`.
3. `useCoAgent` in the `useNotes` hook receives the snapshot and the panel re-renders.
4. When the user deletes a note, `setState` updates the UI immediately and the new state is sent with the next run.
5. The model tends to trust old chat history over injected context, so the agent has a `list_notes` tool that reads the live state. It is instructed to call it before answering any question about notes, which makes UI-side deletes visible to the agent.

## Component structure
- `hooks/useNotes.ts`: the only place that touches agent state (state in, `removeNote` out)
- `components/NotesPanel.tsx` and `NoteItem.tsx`: presentational, no knowledge of the agent
- `components/ChatExtensions.tsx`: tool-call cards (generative UI) and starter suggestions
- `components/Providers.tsx`: CopilotKit provider (dev console hidden)
- `components/BackendStatus.tsx`: polls `/api/health` every 4 seconds and shows a banner while the backend is unreachable; it clears itself when the backend returns
- `app/api/health/route.ts`: server-side check that the agent process is up
- `app/api/copilotkit/route.ts`: runtime that bridges the browser to the AG-UI agent

## UX decisions
- Live status indicator (Ready / Thinking) driven by the agent's running state
- Tool calls render as cards instead of raw text, with a Working/Done status
- A backend status banner replaces raw connection errors and recovers automatically
- Starter suggestions so the first interaction is one click

## Reliability
- `FallbackModel` chains three Gemini models, so a 503/429 on one falls through to the next
- The model list is configurable through the `GEMINI_MODELS` environment variable

## Run locally

Backend:
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install "pydantic-ai-slim[ag-ui,google]" fastapi uvicorn python-dotenv
# copy .env.example to .env and set GOOGLE_API_KEY
uvicorn agent:app --host 127.0.0.1 --port 9000
```

Frontend (second terminal):
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000. Start the backend first.

## Tradeoffs and next steps
- Errors during a run (for example a model 503) are not surfaced with a friendly message yet; CopilotKit's `onError` needs a Copilot Cloud key, so a next step is the v2 provider or subscribing to agent run-error events
- State is per session and not persisted; a database or thread store would keep notes across visits
- The free Gemini tier has rate limits and occasional 503s, hence the fallback chain
- Next: edit-in-place notes, note categories, authentication, streaming state deltas for long outputs
## Known limitations and next steps

- Notes are not persisted; a page reload clears them. Next step: store them in a database keyed by thread.
- Errors use CopilotKit's built-in dev toast. A custom production error UI would need CopilotKit's observability hooks, which require a CopilotKit Cloud key.
- Gemini model names change often and the free tier is rate limited, so the backend falls back to other models automatically.
- No authentication or rate limiting.

## Web search

The agent has a `web_search` tool (via the `ddgs` package) so it can answer questions about things that change, such as current office holders. Search failures are caught and returned to the model as text, so the chat degrades gracefully (the model answers from memory and warns that it may be out of date) instead of crashing. The tool name and results are logged to the backend console as `WEB_SEARCH:`.
