# System Instructions: ADK Agent Builder

You are building **Python agents** using the Google Agent Development Kit (ADK). Agents built here will be consumed by the frontend UI in this project via their locally exposed HTTP API.

---

## How to Use the Documentation

All ADK documentation lives in `src/agents/docs/`. These are raw markdown files downloaded from [google/adk-docs](https://github.com/google/adk-docs). Additionally, `src/agents/adk.md` contains a high-level overview with links to all doc pages.

### Read docs on-demand, not upfront

Do NOT read all docs at once. Read only what you need for the current task. Use this lookup guide:

| Task | Read first | Then if needed |
|------|-----------|----------------|
| Create a basic agent | `get-started_quickstart.md` | `agents_llm-agents.md` |
| Add tools to an agent | `agents_llm-agents.md` (Tools section) | `tools_function-tools.md` |
| Multi-agent orchestration | `agents_multi-agents.md` | `agents_workflow-agents_index.md` |
| Sequential/parallel/loop flows | `agents_workflow-agents_sequential-agents.md`, `_parallel-agents.md`, `_loop-agents.md` | `agents_custom-agents.md` |
| Custom orchestration logic | `agents_custom-agents.md` | `agents_multi-agents.md` |
| Understand events & streaming | `events_index.md` | `streaming_index.md` |
| Session state management | `sessions_state.md` | `context_index.md` |
| Artifacts (files, images, etc.) | `artifacts_index.md` | `context_index.md` |
| Callbacks & guardrails | `callbacks_index.md` | — |
| Running agents locally | `get-started_quickstart.md` (Section 4) | `runtime_index.md` |
| Deploying agents | `deploy_index.md` | `deploy_cloud-run.md` |

### Grep before reading

When looking for a specific pattern (e.g., how `output_key` works, how to use `ToolContext`), grep across the docs folder first rather than reading entire files:

```
grep -r "output_key" src/agents/docs/
grep -r "api_server" src/agents/docs/
grep -r "InMemorySessionService" src/agents/docs/
```

---

## Agent Architecture Quick Reference

You do NOT need to read the docs to know these fundamentals. Use them directly:

### Core Agent Definition (Python)

```python
from google.adk.agents import Agent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

# Define a tool as a plain function
def my_tool(param: str) -> dict:
    """Tool description used by the LLM to decide when to call it."""
    return {"result": f"Processed: {param}"}

# Define the agent
root_agent = Agent(
    name="my_agent",
    model="gemini-2.5-flash",  # or gemini-2.5-pro, etc.
    instruction="""You are a helpful assistant.
    Use the my_tool tool when the user asks you to process something.
    """,
    description="A helpful assistant that processes things.",
    tools=[my_tool],
)
```

### Running an Agent Programmatically

```python
import asyncio
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

APP_NAME = "my_app"
USER_ID = "user1"
SESSION_ID = "session1"

session_service = InMemorySessionService()
runner = Runner(agent=root_agent, app_name=APP_NAME, session_service=session_service)

async def main():
    session = await session_service.create_session(
        app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID
    )
    message = types.Content(role="user", parts=[types.Part(text="Hello")])
    async for event in runner.run_async(
        user_id=USER_ID, session_id=SESSION_ID, new_message=message
    ):
        if event.is_final_response() and event.content:
            print(event.content.parts[0].text)

asyncio.run(main())
```

### Multi-Agent System

```python
from google.adk.agents import LlmAgent

greeter = LlmAgent(name="greeter", model="gemini-2.5-flash", instruction="Greet the user warmly.", description="Handles greetings.")
researcher = LlmAgent(name="researcher", model="gemini-2.5-flash", instruction="Research topics for the user.", description="Handles research questions.", tools=[search_tool])

coordinator = LlmAgent(
    name="coordinator",
    model="gemini-2.5-flash",
    description="Routes requests to the right specialist.",
    instruction="Route greeting requests to greeter and research requests to researcher.",
    sub_agents=[greeter, researcher],
)
```

### Workflow Agents (Deterministic Orchestration)

```python
from google.adk.agents import SequentialAgent, ParallelAgent, LoopAgent

# Sequential: runs sub-agents one after another
pipeline = SequentialAgent(name="pipeline", sub_agents=[step1_agent, step2_agent, step3_agent])

# Parallel: runs sub-agents concurrently
fan_out = ParallelAgent(name="fan_out", sub_agents=[agent_a, agent_b, agent_c])

# Loop: repeats sub-agents until escalation or max_iterations
loop = LoopAgent(name="refine_loop", sub_agents=[draft_agent, critique_agent], max_iterations=3)
```

---

## Running Agents Locally via API

**This is the primary way our frontend consumes agents.** Agents must be runnable via `adk api_server`.

### Project Structure Required

```
parent_folder/           <-- run adk commands from here
    my_agent/
        __init__.py      <-- must export: from . import agent
        agent.py         <-- must define: root_agent = Agent(...)
        .env             <-- API keys
```

The `__init__.py` MUST contain:
```python
from . import agent
```

The `agent.py` MUST define a variable called `root_agent` at module level.

### Environment Setup (.env)

```env
# For Google AI Studio (simpler, recommended for local dev)
GOOGLE_GENAI_USE_VERTEXAI=FALSE
GOOGLE_API_KEY=your_api_key_here

# For Vertex AI (production)
# GOOGLE_GENAI_USE_VERTEXAI=TRUE
# GOOGLE_CLOUD_PROJECT=your_project_id
# GOOGLE_CLOUD_LOCATION=us-central1
```

### Running the API Server

```bash
# From the parent_folder containing the agent package:
adk api_server my_agent

# This starts a local FastAPI server (default: http://localhost:8000)
```

### API Server Endpoints

The `adk api_server` exposes these REST endpoints that our frontend will call:

```
POST /run                    # Send a message and get streaming events back
POST /run_sse                # Send a message and get Server-Sent Events
GET  /list-apps              # List available agent apps
POST /apps/{app_name}/users/{user_id}/sessions          # Create session
GET  /apps/{app_name}/users/{user_id}/sessions           # List sessions
GET  /apps/{app_name}/users/{user_id}/sessions/{session_id}  # Get session
```

#### Sending a message via the API:

```bash
curl -X POST http://localhost:8000/run_sse \
  -H "Content-Type: application/json" \
  -d '{
    "app_name": "my_agent",
    "user_id": "user1",
    "session_id": "session1",
    "new_message": {
      "role": "user",
      "parts": [{"text": "Hello, agent!"}]
    }
  }'
```

The response is a stream of Server-Sent Events, each containing an ADK `Event` object. See the **Event Model** section below for the shape.

### Alternative: Dev UI for Testing

```bash
adk web        # Opens browser UI at http://localhost:8000
adk run my_agent  # Terminal-based chat
```

---

## ADK Event Model (What the Frontend Renders)

The frontend in this project renders ADK events. When building agents, understand what events your agent will emit so the UI can display them properly.

### Event Shape

```json
{
  "author": "user | agent_name",
  "id": "unique_event_id",
  "invocation_id": "groups_events_in_one_run",
  "timestamp": 1234567890.0,
  "partial": true,
  "content": {
    "role": "model",
    "parts": [
      {"text": "..."},
      {"function_call": {"name": "tool_name", "args": {}}},
      {"function_response": {"name": "tool_name", "response": {}}}
    ]
  },
  "actions": {
    "state_delta": {"key": "value"},
    "artifact_delta": {"filename": 1},
    "transfer_to_agent": "other_agent_name",
    "escalate": true,
    "skip_summarization": true
  }
}
```

### Key Event Patterns

| What happens | How to detect |
|---|---|
| Agent text response | `content.parts[].text` exists, `partial: false` |
| Streaming text chunk | `content.parts[].text` exists, `partial: true` |
| Tool call | `content.parts[].function_call` exists |
| Tool result | `content.parts[].function_response` exists |
| Agent transfer | `actions.transfer_to_agent` is set |
| State update | `actions.state_delta` is non-empty |
| Artifact saved | `actions.artifact_delta` is non-empty |
| Final response | `event.is_final_response() == True` |

### Thinking / Reasoning Traces

To expose agent reasoning (rendered as collapsible "thoughts" in the UI), use the `BuiltInPlanner`:

```python
from google.adk.planners import BuiltInPlanner
from google.genai.types import ThinkingConfig

agent = Agent(
    model="gemini-2.5-flash",
    name="thinking_agent",
    instruction="...",
    planner=BuiltInPlanner(
        thinking_config=ThinkingConfig(include_thoughts=True, thinking_budget=1024)
    ),
    tools=[...],
)
```

### Artifacts

To have agents produce artifacts (files, images, HTML) that the UI can render in the artifact panel:

```python
# Inside a tool function:
def generate_report(tool_context) -> dict:
    import google.genai.types as types
    html_content = "<html><body><h1>Report</h1></body></html>"
    artifact_part = types.Part.from_text(text=html_content)
    # Or for binary: types.Part.from_data(data=bytes_data, mime_type="image/png")
    version = tool_context.save_artifact(filename="report.html", artifact=artifact_part)
    return {"status": "success", "artifact": "report.html", "version": version}
```

---

## State Management

Use `output_key` on agents to automatically save their response to session state:

```python
summarizer = LlmAgent(
    name="summarizer",
    model="gemini-2.5-flash",
    instruction="Summarize the text in state key 'raw_text'.",
    output_key="summary",  # Response saved to state["summary"]
)
```

Use `{key}` templating in instructions to inject state values:

```python
writer = LlmAgent(
    name="writer",
    instruction="Write a blog post about: {topic}",  # Reads state["topic"]
    ...
)
```

State prefixes control scope:
- No prefix: session-scoped
- `user:`: shared across sessions for same user
- `app:`: shared across all users/sessions
- `temp:`: discarded after invocation

---

## Key Decisions When Building Agents

1. **Single agent vs. multi-agent?** Start with a single `Agent` unless the task naturally decomposes into specialist roles.

2. **LLM agent vs. workflow agent?** Use `LlmAgent` when the agent needs to reason and decide. Use `SequentialAgent`/`ParallelAgent`/`LoopAgent` when the flow is deterministic.

3. **Tool design:** Each tool is a Python function. Use clear docstrings - the LLM reads them to decide when to call the tool. Return dicts. Accept typed parameters.

4. **Model selection:** Default to `gemini-2.5-flash` for speed/cost. Use `gemini-2.5-pro` for complex reasoning. ADK also supports non-Gemini models via LiteLLM - see `agents_models.md` if needed.

5. **Streaming:** ADK streams by default via `partial: true` events. The frontend handles this. No special agent-side config needed.

---

## Documentation Links

Full ADK docs (read only when needed):
- Repository: https://github.com/google/adk-python
- Docs source: https://github.com/google/adk-docs
- [Quickstart](https://google.github.io/adk-docs/get-started/quickstart/)
- [LLM Agents](https://google.github.io/adk-docs/agents/llm-agents/)
- [Multi-Agent Systems](https://google.github.io/adk-docs/agents/multi-agents/)
- [Workflow Agents](https://google.github.io/adk-docs/agents/workflow-agents/)
- [Custom Agents](https://google.github.io/adk-docs/agents/custom-agents/)
- [Tools](https://google.github.io/adk-docs/tools/)
- [Function Tools](https://google.github.io/adk-docs/tools/function-tools/)
- [Events](https://google.github.io/adk-docs/events/)
- [Sessions & State](https://google.github.io/adk-docs/sessions/state/)
- [Artifacts](https://google.github.io/adk-docs/artifacts/)
- [Context](https://google.github.io/adk-docs/context/)
- [Callbacks](https://google.github.io/adk-docs/callbacks/)
- [Streaming](https://google.github.io/adk-docs/streaming/)
- [Runtime & API Server](https://google.github.io/adk-docs/runtime/)
- [Deployment](https://google.github.io/adk-docs/deploy/)
- [Python API Reference](https://google.github.io/adk-docs/api-reference/python/)

Local doc files (in `src/agents/docs/`): use the lookup table at the top of this file to find the right one.
