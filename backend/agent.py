import os
import uuid

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.requests import Request
from pydantic import BaseModel, Field
from pydantic_ai import Agent, RunContext
from pydantic_ai.models.fallback import FallbackModel
from pydantic_ai.ui import StateDeps
from pydantic_ai.ui.ag_ui import AGUIAdapter
from ag_ui.core import StateSnapshotEvent, EventType

load_dotenv()

# Most reliable first, so a busy model doesn't add a long wait before the fallback
MODELS = os.getenv(
    "GEMINI_MODELS",
    "gemini-3.5-flash-lite,gemini-flash-latest,gemini-3.8-flash",
).split(",")
model = FallbackModel(*[f"google:{m.strip()}" for m in MODELS])


# ---------- Shared state ----------
class Note(BaseModel):
    id: str
    text: str


class AppState(BaseModel):
    notes: list[Note] = Field(default_factory=list)


# ---------- Agent ----------
agent = Agent(
    model,
    deps_type=StateDeps[AppState],
    instructions=(
        "You are a research assistant. Answer concisely. "
        "When the user asks you to save something, call add_note. "
        "When asked to delete a note, call list_notes first to find its id, then call remove_note. "
        "Whenever the user asks what notes they have, ALWAYS call list_notes and answer only from its result, "
        "never from earlier messages, because the user can delete notes in the UI at any time."
    ),
)


@agent.instructions
def inject_state(ctx: RunContext[StateDeps[AppState]]) -> str:
    notes = ctx.deps.state.notes
    print("STATE RECEIVED:", ctx.deps.state.model_dump_json(), flush=True)
    listing = "\n".join(f"- {n.id}: {n.text}" for n in notes) if notes else "(no notes)"
    return (
        "LIVE NOTES (the only source of truth; the user can delete notes in the UI at any time):\n"
        f"{listing}\n"
        "Earlier messages and tool results about notes may be outdated. "
        "When asked what notes exist, answer ONLY from LIVE NOTES above."
    )


def snapshot(state: AppState) -> StateSnapshotEvent:
    return StateSnapshotEvent(type=EventType.STATE_SNAPSHOT, snapshot=state.model_dump())


@agent.tool
async def add_note(ctx: RunContext[StateDeps[AppState]], text: str) -> StateSnapshotEvent:
    """Save a short note to the shared notes panel."""
    ctx.deps.state.notes.append(Note(id=uuid.uuid4().hex[:8], text=text))
    return snapshot(ctx.deps.state)


@agent.tool
async def remove_note(ctx: RunContext[StateDeps[AppState]], note_id: str) -> StateSnapshotEvent:
    """Delete a note by id."""
    ctx.deps.state.notes = [n for n in ctx.deps.state.notes if n.id != note_id]
    return snapshot(ctx.deps.state)



@agent.tool
async def list_notes(ctx: RunContext[StateDeps[AppState]]) -> str:
    """Return the current notes. Always call this before answering any question about which notes exist."""
    notes = ctx.deps.state.notes
    if not notes:
        return "There are no notes right now."
    return "\n".join(f"- {n.id}: {n.text}" for n in notes)


# ---------- Web app ----------
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/")
async def run_agent(request: Request):
    # Fresh StateDeps per request; the AG-UI client's state overwrites it
    return await AGUIAdapter.dispatch_request(
        request, agent=agent, deps=StateDeps(AppState())
    )