import type { ADKEvent } from '@/core/types.ts';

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
- Design for extensibility: new tool? Just register a new renderer`,
        },
      ],
    },
    partial: false,
    invocation_id: 'inv-001',
    timestamp: Date.now() - 18000,
  },

  // 10. State change
  {
    id: 'evt-009',
    author: 'summary_agent',
    actions: {
      state_delta: {
        summary_generated: true,
        topics_covered: 5,
        tools_used: ['web_search', 'code_search'],
        has_code_examples: true,
      },
    },
    invocation_id: 'inv-001',
    timestamp: Date.now() - 17000,
  },
];
