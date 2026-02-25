# ADK Agent UI — Implementation Plan

This document outlines the phased plan to build a thin, composable UI rendering layer for Google ADK agents. The initial scaffold is complete — what follows is the roadmap to production-readiness.

---

## What's Done (Phase 0: Scaffold)

- [x] Vite + React 18 + TypeScript (strict) project
- [x] Tailwind CSS v4 with CSS custom property theming (light + dark)
- [x] Core type system (`ADKEvent`, `MessageBlock`, `RenderablePart`, `RendererProps`)
- [x] Renderer registry (register/resolve/fallback pattern)
- [x] Event processor (raw ADK events → `MessageBlock[]` with streaming merge)
- [x] SSE-based event stream adapter
- [x] 6 renderers: Text, Thought, ToolCall, ToolResult, Artifact, AgentTransfer, Fallback
- [x] Component hierarchy: `AgentUIProvider` → `ConversationView` → `MessageBlock` → `ContentRenderer`
- [x] `InputArea` for user messages
- [x] `DebugPanel` with raw event inspector + session state viewer
- [x] Zustand store for event stream state
- [x] Mock event demo (plays through all content types)
- [x] Path aliases (`@/` → `src/`)

---

## Phase 1: Polish Core Renderers

**Goal**: Make the existing renderers production-quality with proper streaming, markdown, and code highlighting.

### 1.1 — Markdown & Code Highlighting
- [x] Install `shiki` for syntax-highlighted code blocks inside markdown
- [x] Add custom `react-markdown` components for: code blocks, tables, blockquotes, links (open in new tab), images
- [x] Shared `MarkdownContent` component with `CodeBlock` sub-component (shiki dual-theme: github-light/dark)
- [x] Test with mock agent output containing mixed markdown (headers, lists, code, tables, links, blockquotes)

### 1.2 — Streaming Text Improvements
- [x] Streaming cursor animation in `TextRenderer` (pulsing accent-colored bar)
- [x] `MarkdownContent` is `memo`-ized to avoid re-parsing unchanged content
- [x] Streaming cursor in `ThoughtRenderer` as well
- [ ] *(Future)* Debounce rapid re-renders during streaming (batch tokens arriving within the same frame)

### 1.3 — Tool Call / Result UX
- [x] Event processor stamps `startedAt` on tool calls and computes `elapsedMs` on tool results (matched by `callId`)
- [x] Show elapsed time badge on tool results (Clock icon + formatted duration)
- [x] Type-specific result renderers: `DataTable` for arrays-of-objects, plain text, JSON fallback
- [x] Error state with red border, error icon (`XCircle`), and "error" label
- [x] Error detection in event processor (checks for `error` key in response)
- [x] Tool call shows "running..." label with spinner while streaming

### 1.4 — Thought Renderer
- [x] Global toggle to show/hide all thoughts (Brain/EyeOff icon in header)
- [x] `useUISettings` zustand store for global UI preferences
- [x] Auto-expand while streaming, auto-collapse when complete
- [x] Word-count indicator when collapsed

---

## Phase 2: Artifact System

**Goal**: Artifacts are first-class objects that can be previewed inline and expanded to full-page views.

### 2.1 — Artifact Panel (Side Panel)
- [ ] Build `ArtifactPanel` as a resizable right-side panel
- [ ] Click an artifact card in conversation → opens in the panel
- [ ] Support panel open/close, and fullscreen mode

### 2.2 — Type-Specific Artifact Renderers
- [ ] **Image**: Inline preview with lightbox expand
- [ ] **HTML**: `<iframe sandbox>` renderer for generated HTML pages
- [ ] **Code**: Syntax-highlighted code view (consider Monaco for editing)
- [ ] **PDF**: `pdf.js` viewer for generated PDFs
- [ ] **JSON/Data**: Formatted tree view with collapsible nodes
- [ ] Each artifact type registered in the renderer registry — same pattern as content renderers

### 2.3 — Artifact Versioning
- [ ] Track artifact versions (each `artifact_delta` increments version)
- [ ] Show version badge on artifact card
- [ ] Version history dropdown: select previous versions to view

### 2.4 — Download
- [ ] Download button for all artifacts
- [ ] Generate appropriate filename from artifact name + mime type

---

## Phase 3: Real ADK Integration

**Goal**: Connect to a live ADK agent backend instead of mock data.

### 3.1 — Event Stream Adapter
- [ ] Replace basic `EventSource` with a fetch-based SSE client (supports custom headers, auth)
- [ ] Handle reconnection with exponential backoff
- [ ] Support ADK's session management (session ID, resumption)
- [ ] Add connection status indicator in the UI header

### 3.2 — User Input → ADK
- [ ] Send user messages to the ADK backend via REST (POST to the agent's run endpoint)
- [ ] Support file attachments (images, documents) in input
- [ ] Handle "user is typing" / "agent is processing" states
- [ ] Interrupt/cancel support (if ADK supports it)

### 3.3 — Session Management
- [ ] Session list/selector (multiple conversations)
- [ ] New session creation
- [ ] Session persistence (via ADK's session store)

---

## Phase 4: Multi-Agent UX

**Goal**: Make multi-agent flows intuitive and clear.

### 4.1 — Agent Identity System
- [ ] Agent avatar and color system (deterministic colors from agent name)
- [ ] Agent description tooltip on hover
- [ ] Agent roster sidebar (shows active agents, their roles)

### 4.2 — Transfer Visualization
- [ ] Animated transfer indicator between agents
- [ ] Show reason for transfer (if provided in `escalate`)
- [ ] Collapsible sub-agent conversation sections (for deeply nested sub-agent calls)

### 4.3 — Agent Grouping
- [ ] Visual nesting: sub-agent messages indented or grouped under parent agent
- [ ] Expand/collapse sub-agent interactions
- [ ] Timeline/swimlane view as alternative to linear conversation

---

## Phase 5: Interactivity & Human-in-the-Loop

**Goal**: Support agents that pause for user input, approval, or editing.

### 5.1 — Action System
- [ ] Renderer `onAction` callback wired to ADK backend
- [ ] Approve/reject buttons for tool calls that require confirmation
- [ ] Inline editing: agent proposes content, user can edit before approving

### 5.2 — Forms & Structured Input
- [ ] Agent can request structured input (form fields, selections)
- [ ] Dynamic form renderer registered in the registry
- [ ] Validation and submission flow

### 5.3 — Feedback
- [ ] Thumbs up/down on agent responses
- [ ] Free-text feedback input
- [ ] Route feedback to the ADK backend

---

## Phase 6: Performance & Accessibility

**Goal**: Handle long conversations and meet WCAG AA accessibility standards.

### 6.1 — Virtualization
- [ ] Integrate `@tanstack/react-virtual` for the conversation list
- [ ] Only render visible message blocks + buffer
- [ ] Test with 1000+ message conversations

### 6.2 — Accessibility
- [ ] Keyboard navigation: arrow keys to move between messages, Enter to expand
- [ ] ARIA roles: `role="log"` for conversation, `role="article"` for messages
- [ ] Screen reader announcements for new messages, tool calls, agent transfers
- [ ] Focus management: auto-focus input, trap focus in modals
- [ ] Reduced motion: respect `prefers-reduced-motion`

### 6.3 — Performance Optimization
- [ ] `React.memo` on `MessageBlock` and all renderers
- [ ] `useMemo` for expensive markdown parsing
- [ ] Debounce streaming updates to 60fps
- [ ] Lazy-load heavy renderers (Monaco, pdf.js) via `React.lazy`

---

## Phase 7: Theming & Customization

**Goal**: Make the UI fully customizable without forking.

### 7.1 — Theme API
- [ ] Expose all CSS custom properties as a documented theme contract
- [ ] Support runtime theme switching (not just light/dark — custom brand themes)
- [ ] Density modes: compact, comfortable, spacious

### 7.2 — Layout Variants
- [ ] Default: Full-page chat layout
- [ ] Embedded: Chat widget in a corner/panel of an existing app
- [ ] Headless: Just the hooks + renderers, no layout opinions

### 7.3 — Custom Renderer Docs
- [ ] Document how to create and register a custom renderer
- [ ] Provide a renderer starter template
- [ ] Show examples: map renderer, chart renderer, table renderer

---

## File Structure (Current)

```
src/
├── core/
│   ├── types.ts              ✅ ADK event types + renderable types (incl. startedAt, elapsedMs)
│   ├── event-processor.ts    ✅ Raw events → MessageBlock[] (with tool timing + error detection)
│   ├── registry.ts           ✅ Renderer registry
│   └── stream.ts             ✅ SSE event stream adapter
├── renderers/
│   ├── TextRenderer.tsx      ✅ Markdown text with streaming cursor (memo)
│   ├── ThoughtRenderer.tsx   ✅ Collapsible reasoning (auto-expand, word count, global toggle)
│   ├── ToolCallRenderer.tsx  ✅ Tool invocation card (running state, args viewer)
│   ├── ToolResultRenderer.tsx ✅ Tool response (elapsed time, DataTable, error states)
│   ├── ArtifactRenderer.tsx  ✅ File/data artifact card
│   ├── AgentTransferRenderer.tsx ✅ Agent handoff indicator
│   ├── FallbackRenderer.tsx  ✅ Raw JSON for unknown types
│   └── index.ts              ✅ Default registry factory
├── components/
│   ├── ConversationView.tsx  ✅ Scrollable message list
│   ├── MessageBlock.tsx      ✅ Author turn container
│   ├── ContentRenderer.tsx   ✅ Registry dispatcher
│   ├── InputArea.tsx         ✅ User text input
│   ├── DebugPanel.tsx        ✅ Event inspector
│   ├── MarkdownContent.tsx   ✅ Shared markdown renderer (custom components for all elements)
│   └── CodeBlock.tsx         ✅ Shiki-powered syntax highlighting with copy button
├── hooks/
│   ├── useEventStream.ts     ✅ Zustand store + SSE connection
│   ├── useRendererRegistry.ts ✅ Registry with overrides
│   ├── useSessionState.ts    ✅ Derived session state
│   └── useUISettings.ts      ✅ Global UI preferences (thought toggle)
├── theme/
│   └── tokens.css            ✅ CSS custom properties (light + dark)
├── demo/
│   └── mock-events.ts        ✅ Rich mock events (code, tables, errors, transfers, streaming)
├── AgentUIProvider.tsx        ✅ Context provider
├── App.tsx                    ✅ Demo app shell (thought toggle, dark mode)
├── main.tsx                   ✅ Entry point
├── index.css                  ✅ Tailwind + theme import
└── index.ts                   ✅ Public API exports
```

---

## How to Follow This Plan

Each phase is independent enough to tackle in order, but some tasks within phases can be parallelized. The recommended workflow for each task:

1. **Read the relevant source files** — understand the current state.
2. **Start from the ADK event** — identify which event fields drive the feature.
3. **Build the simplest working version** — wire it to the existing event processor and registry.
4. **Layer on quality** — streaming states, error handling, accessibility, theming.
5. **Test with mock events** — add new events to `demo/mock-events.ts` to exercise the feature.
6. **Type-check** — run `npx tsc -b --noEmit` to verify.

### Commands

```bash
pnpm dev          # Start dev server (http://localhost:5173)
pnpm build        # Production build
npx tsc -b --noEmit  # Type-check
```

### Adding a New Renderer

```typescript
// 1. Create src/renderers/MyRenderer.tsx
export function MyRenderer({ data, isStreaming }: RendererProps<MyData>) {
  return <div>...</div>;
}

// 2. Register in src/renderers/index.ts
registry.register('my_type', MyRenderer);

// 3. Done. Events with type 'my_type' now render via MyRenderer.
```
