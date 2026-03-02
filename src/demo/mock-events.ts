import type { ADKEvent } from '@/core/types.ts';

// ---------------------------------------------------------------------------
// Artifact content — kept as constants for readability
// ---------------------------------------------------------------------------

const WEATHER_APP_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Weather Dashboard</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #f8fafc;
    min-height: 100vh;
    padding: 24px;
  }
  .container { max-width: 680px; margin: 0 auto; }
  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .subtitle { color: #94a3b8; font-size: 0.875rem; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
  .card {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 16px;
    padding: 20px;
    backdrop-filter: blur(12px);
    transition: transform 0.2s, border-color 0.2s;
  }
  .card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.15); }
  .card-label { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
  .card-value { font-size: 2rem; font-weight: 700; line-height: 1.1; }
  .card-unit { font-size: 0.875rem; color: #94a3b8; font-weight: 400; }
  .card-detail { font-size: 0.75rem; color: #64748b; margin-top: 6px; }
  .main-card { grid-column: 1 / -1; text-align: center; padding: 32px 20px; }
  .main-icon { font-size: 3.5rem; margin-bottom: 8px; }
  .main-temp { font-size: 4rem; font-weight: 800; letter-spacing: -2px; }
  .main-desc { color: #94a3b8; font-size: 1rem; margin-top: 4px; }
  .forecast { display: flex; gap: 8px; }
  .forecast-item {
    flex: 1;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    padding: 14px 8px;
    text-align: center;
    transition: background 0.2s;
  }
  .forecast-item:hover { background: rgba(255,255,255,0.08); }
  .forecast-day { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .forecast-icon { font-size: 1.4rem; margin: 6px 0; }
  .forecast-temp { font-size: 0.8rem; font-weight: 600; }
  .forecast-low { color: #64748b; font-weight: 400; }
  .bar-chart { margin-top: 14px; }
  .bar-chart h3 { font-size: 0.8rem; color: #94a3b8; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
  .bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .bar-label { font-size: 0.7rem; color: #64748b; width: 32px; text-align: right; }
  .bar-track { flex: 1; height: 6px; background: rgba(255,255,255,0.06); border-radius: 999px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 999px; transition: width 1s ease; }
  .bar-value { font-size: 0.7rem; color: #94a3b8; width: 36px; }
  .wind { background: linear-gradient(135deg, rgba(56,189,248,0.1), rgba(56,189,248,0.02)); }
  .humidity { background: linear-gradient(135deg, rgba(99,102,241,0.1), rgba(99,102,241,0.02)); }
  .uv { background: linear-gradient(135deg, rgba(251,191,36,0.1), rgba(251,191,36,0.02)); }
  .pressure { background: linear-gradient(135deg, rgba(168,85,247,0.1), rgba(168,85,247,0.02)); }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  .card, .forecast-item { animation: fadeUp 0.5s ease backwards; }
  .card:nth-child(1) { animation-delay: 0.05s; }
  .card:nth-child(2) { animation-delay: 0.1s; }
  .card:nth-child(3) { animation-delay: 0.15s; }
  .card:nth-child(4) { animation-delay: 0.2s; }
  .card:nth-child(5) { animation-delay: 0.25s; }
  .forecast-item:nth-child(1) { animation-delay: 0.3s; }
  .forecast-item:nth-child(2) { animation-delay: 0.35s; }
  .forecast-item:nth-child(3) { animation-delay: 0.4s; }
  .forecast-item:nth-child(4) { animation-delay: 0.45s; }
  .forecast-item:nth-child(5) { animation-delay: 0.5s; }
  .forecast-item:nth-child(6) { animation-delay: 0.55s; }
  .forecast-item:nth-child(7) { animation-delay: 0.6s; }
</style>
</head>
<body>
  <div class="container">
    <h1>\u2600\uFE0F Weather Dashboard</h1>
    <div class="subtitle">San Francisco, CA \u00B7 Updated just now</div>

    <div class="grid">
      <div class="card main-card">
        <div class="main-icon">\u26C5</div>
        <div class="main-temp">68\u00B0F</div>
        <div class="main-desc">Partly Cloudy</div>
        <div class="card-detail">Feels like 65\u00B0F \u00B7 H: 72\u00B0 L: 58\u00B0</div>
      </div>
      <div class="card wind">
        <div class="card-label">Wind</div>
        <div class="card-value">12 <span class="card-unit">mph</span></div>
        <div class="card-detail">WSW \u00B7 Gusts up to 18 mph</div>
      </div>
      <div class="card humidity">
        <div class="card-label">Humidity</div>
        <div class="card-value">67<span class="card-unit">%</span></div>
        <div class="card-detail">Dew point: 56\u00B0F</div>
      </div>
      <div class="card uv">
        <div class="card-label">UV Index</div>
        <div class="card-value">5 <span class="card-unit">moderate</span></div>
        <div class="card-detail">Sunscreen recommended</div>
      </div>
      <div class="card pressure">
        <div class="card-label">Pressure</div>
        <div class="card-value">30.1 <span class="card-unit">inHg</span></div>
        <div class="card-detail">Steady</div>
      </div>
    </div>

    <div class="forecast">
      <div class="forecast-item"><div class="forecast-day">Mon</div><div class="forecast-icon">\u2600\uFE0F</div><div class="forecast-temp">72\u00B0 <span class="forecast-low">58\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Tue</div><div class="forecast-icon">\u26C5</div><div class="forecast-temp">68\u00B0 <span class="forecast-low">55\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Wed</div><div class="forecast-icon">\uD83C\uDF27\uFE0F</div><div class="forecast-temp">61\u00B0 <span class="forecast-low">52\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Thu</div><div class="forecast-icon">\uD83C\uDF27\uFE0F</div><div class="forecast-temp">59\u00B0 <span class="forecast-low">51\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Fri</div><div class="forecast-icon">\u26C5</div><div class="forecast-temp">65\u00B0 <span class="forecast-low">54\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Sat</div><div class="forecast-icon">\u2600\uFE0F</div><div class="forecast-temp">71\u00B0 <span class="forecast-low">57\u00B0</span></div></div>
      <div class="forecast-item"><div class="forecast-day">Sun</div><div class="forecast-icon">\u2600\uFE0F</div><div class="forecast-temp">74\u00B0 <span class="forecast-low">59\u00B0</span></div></div>
    </div>

    <div class="bar-chart">
      <h3>Hourly Precipitation %</h3>
      <div class="bar-row"><div class="bar-label">Now</div><div class="bar-track"><div class="bar-fill" style="width:10%;background:#38bdf8;"></div></div><div class="bar-value">10%</div></div>
      <div class="bar-row"><div class="bar-label">3PM</div><div class="bar-track"><div class="bar-fill" style="width:25%;background:#38bdf8;"></div></div><div class="bar-value">25%</div></div>
      <div class="bar-row"><div class="bar-label">6PM</div><div class="bar-track"><div class="bar-fill" style="width:45%;background:#6366f1;"></div></div><div class="bar-value">45%</div></div>
      <div class="bar-row"><div class="bar-label">9PM</div><div class="bar-track"><div class="bar-fill" style="width:60%;background:#6366f1;"></div></div><div class="bar-value">60%</div></div>
      <div class="bar-row"><div class="bar-label">12AM</div><div class="bar-track"><div class="bar-fill" style="width:35%;background:#818cf8;"></div></div><div class="bar-value">35%</div></div>
    </div>
  </div>
</body>
</html>`;

const API_DOCS_MARKDOWN = `# ADK Agent API Reference

> Version 2.1.0 | Last updated: March 2026

## Overview

The Agent Development Kit (ADK) provides a Python SDK for building, testing, and deploying AI agents. This document covers the core API surface.

---

## Quick Start

\`\`\`python
from google.adk import Agent, Tool

agent = Agent(
    name="my_agent",
    model="gemini-2.0-flash",
    system_prompt="You are a helpful assistant.",
)

response = agent.run("What is the capital of France?")
print(response.text)
\`\`\`

## Agent Configuration

### \`Agent\` class

The primary entry point for creating agents.

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| \`name\` | \`str\` | required | Unique agent identifier |
| \`model\` | \`str\` | required | Model to use (e.g., \`gemini-2.0-flash\`) |
| \`system_prompt\` | \`str\` | \`""\` | System-level instructions |
| \`tools\` | \`list[Tool]\` | \`[]\` | Available tools |
| \`sub_agents\` | \`list[Agent]\` | \`[]\` | Agents this agent can delegate to |
| \`max_iterations\` | \`int\` | \`10\` | Maximum tool-use loops |

### \`Tool\` decorator

Converts a Python function into an agent tool.

\`\`\`python
from google.adk import Tool

@Tool
def search_web(query: str, max_results: int = 5) -> dict:
    """Search the web for information.

    Args:
        query: The search query string.
        max_results: Maximum number of results to return.

    Returns:
        A dictionary containing search results.
    """
    return {"results": perform_search(query, max_results)}
\`\`\`

**Important:** The docstring is sent to the model as the tool description. Write clear, concise descriptions.

## Event Stream

### Event Types

The agent emits events during execution:

- **TextEvent** — Text content from the agent
- **ToolCallEvent** — Agent requests a tool invocation
- **ToolResultEvent** — Result from a tool execution
- **ThoughtEvent** — Internal reasoning (chain-of-thought)
- **TransferEvent** — Agent delegates to a sub-agent
- **StateEvent** — Session state update

### Streaming Usage

\`\`\`python
async for event in agent.stream("Analyze this data"):
    match event.type:
        case "text":
            print(event.content, end="", flush=True)
        case "tool_call":
            print(f"\\nCalling {event.tool_name}...")
        case "tool_result":
            print(f"Got result from {event.tool_name}")
        case "thought":
            print(f"[Thinking] {event.content}")
\`\`\`

## Multi-Agent Patterns

### Coordinator Pattern

\`\`\`python
researcher = Agent(name="researcher", model="gemini-2.0-flash", tools=[search_web])
writer = Agent(name="writer", model="gemini-2.0-flash", tools=[write_doc])

coordinator = Agent(
    name="coordinator",
    model="gemini-2.0-pro",
    sub_agents=[researcher, writer],
    system_prompt="Route tasks to the appropriate specialist agent.",
)
\`\`\`

### Parallel Execution

\`\`\`python
from google.adk import parallel

results = await parallel(
    researcher.run("Find AI trends"),
    researcher.run("Find ML papers"),
    writer.run("Draft introduction"),
)
\`\`\`

## Error Handling

\`\`\`python
from google.adk import AgentError, ToolError

try:
    response = await agent.run("complex task")
except ToolError as e:
    print(f"Tool {e.tool_name} failed: {e.message}")
except AgentError as e:
    print(f"Agent error: {e.message}")
\`\`\`

## Rate Limits

| Tier | Requests/min | Tokens/min | Concurrent |
|------|-------------|------------|------------|
| Free | 15 | 32,000 | 1 |
| Standard | 60 | 128,000 | 5 |
| Enterprise | 300 | 1,000,000 | 25 |

---

*For more information, see the [full documentation](https://adk.dev/docs).*`;

const PDF_PLACEHOLDER = `%PDF-1.4 placeholder - This represents a PDF document that would contain a formatted research report. In a real implementation, this would be actual PDF binary data encoded in base64.`;

/**
 * A sequence of mock ADK events that exercises every renderer and content type.
 * Used to develop and test the UI without a live ADK backend.
 */
export const MOCK_EVENTS: ADKEvent[] = [
  // 1. User message
  {
    id: 'evt-001',
    author: 'user',
    content: {
      role: 'user',
      parts: [{ text: 'Can you research the latest trends in AI agents, show me some code examples, and create a summary with a comparison table?' }],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 30000,
  },

  // 2. Agent thinking (will auto-expand while streaming, collapse when done)
  {
    id: 'evt-002',
    author: 'research_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: "Let me break this down into steps:\n\n1. First, I'll search for recent AI agent developments\n2. Then I'll find some code examples\n3. Finally, I'll create a comparison table\n\nLet me start with a web search to gather the latest information.",
          thought: true,
        },
      ],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 29000,
  },

  // 3. Tool call — web_search
  {
    id: 'evt-003',
    author: 'research_agent',
    content: {
      role: 'model',
      parts: [
        {
          function_call: {
            name: 'web_search',
            args: { query: 'AI agent trends 2026', max_results: 5 },
            id: 'call-001',
          },
        },
      ],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 28000,
  },

  // 4. Tool result — web_search (tabular data)
  {
    id: 'evt-004',
    author: 'research_agent',
    content: {
      role: 'model',
      parts: [
        {
          function_response: {
            name: 'web_search',
            response: {
              results: [
                { title: 'Multi-agent orchestration becomes mainstream', url: 'https://example.com/1', relevance: 0.95 },
                { title: 'Tool-use agents surpass single-prompt workflows', url: 'https://example.com/2', relevance: 0.91 },
                { title: 'Real-time streaming UIs for agent systems', url: 'https://example.com/3', relevance: 0.88 },
                { title: 'Open standards for agent communication (AG-UI)', url: 'https://example.com/4', relevance: 0.85 },
              ],
            },
            id: 'call-001',
          },
        },
      ],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 25000,
  },

  // 5. Tool call — code_search (will error)
  {
    id: 'evt-005',
    author: 'research_agent',
    content: {
      role: 'model',
      parts: [
        {
          function_call: {
            name: 'code_search',
            args: { query: 'ADK agent example', language: 'python' },
            id: 'call-002',
          },
        },
      ],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 24000,
  },

  // 6. Tool result — code_search (error!)
  {
    id: 'evt-006',
    author: 'research_agent',
    content: {
      role: 'model',
      parts: [
        {
          function_response: {
            name: 'code_search',
            response: { error: 'Rate limit exceeded. Please retry after 30 seconds.' },
            id: 'call-002',
          },
        },
      ],
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 23500,
  },

  // 7. Agent transfer
  {
    id: 'evt-007',
    author: 'research_agent',
    actions: {
      transfer_to_agent: 'summary_agent',
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 23000,
  },

  // 8. New agent — streaming text (first chunk)
  {
    id: 'evt-008',
    author: 'summary_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: "Here's a comprehensive summary of the latest AI agent trends",
        },
      ],
    },
    partial: true,
    invocation_id: 'inv-001',
    timestamp: Date.now() - 22000,
  },

  // 9. Streaming text (final complete message with rich markdown)
  {
    id: 'evt-008',
    author: 'summary_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: `## Key Trends in AI Agents (2026)

### 1. Multi-Agent Orchestration
Teams of specialized agents collaborate on complex tasks. Each agent handles a different domain, and a **coordinator agent** routes work between them.

> "The future of AI isn't a single superintelligent model — it's a team of focused agents working together." — *AI Research Weekly*

### 2. Tool-Use Agents
Agents that call external APIs, run code, and interact with databases are now the standard. Here's a minimal ADK agent example:

\`\`\`python
from google.adk import Agent, Tool

@Tool
def search_web(query: str, max_results: int = 5) -> dict:
    """Search the web for information."""
    return {"results": web_api.search(query, limit=max_results)}

agent = Agent(
    name="research_agent",
    model="gemini-2.0-flash",
    tools=[search_web],
    system_prompt="You are a research assistant.",
)
\`\`\`

### 3. Streaming UIs
Real-time rendering provides better UX. Here's the TypeScript pattern:

\`\`\`typescript
interface RendererRegistry {
  register(type: string, renderer: React.ComponentType): void;
  resolve(type: string): React.ComponentType | null;
}

// Adding a new content type is just one line:
registry.register('map', MapRenderer);
\`\`\`

### 4. Framework Comparison

| Framework | Language | Multi-Agent | Streaming | Open Source |
|-----------|----------|-------------|-----------|-------------|
| Google ADK | Python | Yes | Yes | Yes |
| LangGraph | Python | Yes | Yes | Yes |
| CrewAI | Python | Yes | Partial | Yes |
| AutoGen | Python | Yes | No | Yes |
| CopilotKit | TypeScript | Via AG-UI | Yes | Yes |

### 5. Key Takeaways

- Use \`multi-agent\` patterns for complex workflows
- Always provide **streaming output** for better UX
- Keep the UI layer *thin* — let the agent framework handle orchestration
- Design for extensibility: new tool? Just register a new renderer

I've also generated a few artifacts for you to review — a weather dashboard, the full API docs, and a research summary.`,
        },
      ],
    },
    partial: false,
    invocation_id: 'inv-001',
    timestamp: Date.now() - 18000,
  },

  // 10. Artifact — Interactive HTML weather dashboard
  {
    id: 'evt-010',
    author: 'summary_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: 'Here\'s an interactive weather dashboard I built:',
        },
      ],
    },
    actions: {
      artifact_delta: {
        name: 'weather-dashboard.html',
        mimeType: 'text/html',
        data: WEATHER_APP_HTML,
        version: 1,
      },
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 17000,
  },

  // 11. Artifact — Markdown API documentation
  {
    id: 'evt-011',
    author: 'summary_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: 'And the full API reference documentation:',
        },
      ],
    },
    actions: {
      artifact_delta: {
        name: 'adk-api-reference.md',
        mimeType: 'text/markdown',
        data: API_DOCS_MARKDOWN,
        version: 1,
      },
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 16000,
  },

  // 12. Artifact — PDF research report (placeholder)
  {
    id: 'evt-012',
    author: 'summary_agent',
    content: {
      role: 'model',
      parts: [
        {
          text: 'Finally, the research report as a PDF:',
        },
      ],
    },
    actions: {
      artifact_delta: {
        name: 'ai-agents-research-2026.pdf',
        mimeType: 'application/pdf',
        data: PDF_PLACEHOLDER,
        version: 1,
      },
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 15000,
  },

  // 13. State change
  {
    id: 'evt-013',
    author: 'summary_agent',
    actions: {
      state_delta: {
        summary_generated: true,
        topics_covered: 5,
        tools_used: ['web_search', 'code_search'],
        has_code_examples: true,
        artifacts_generated: ['weather-dashboard.html', 'adk-api-reference.md', 'ai-agents-research-2026.pdf'],
      },
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 14000,
  },
];
