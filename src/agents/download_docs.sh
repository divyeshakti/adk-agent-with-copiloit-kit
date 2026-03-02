#!/bin/bash
# Download ADK docs from GitHub raw content
BASE="https://raw.githubusercontent.com/google/adk-docs/main/docs"
OUT="docs"

urls=(
  "$BASE/get-started/quickstart.md"
  "$BASE/get-started/installation.md"
  "$BASE/get-started/testing.md"
  "$BASE/agents/llm-agents.md"
  "$BASE/agents/multi-agents.md"
  "$BASE/agents/custom-agents.md"
  "$BASE/agents/models.md"
  "$BASE/agents/workflow-agents/index.md"
  "$BASE/agents/workflow-agents/sequential-agents.md"
  "$BASE/agents/workflow-agents/parallel-agents.md"
  "$BASE/agents/workflow-agents/loop-agents.md"
  "$BASE/runtime/index.md"
  "$BASE/events/index.md"
  "$BASE/streaming/index.md"
  "$BASE/sessions/session.md"
  "$BASE/sessions/state.md"
  "$BASE/artifacts/index.md"
  "$BASE/tools/index.md"
  "$BASE/tools/function-tools.md"
  "$BASE/tools/built-in-tools.md"
  "$BASE/context/index.md"
  "$BASE/callbacks/index.md"
  "$BASE/deploy/index.md"
  "$BASE/deploy/cloud-run.md"
  "$BASE/api-reference/index.md"
)

for url in "${urls[@]}"; do
  # Create filename from URL path
  filename=$(echo "$url" | sed "s|$BASE/||" | tr '/' '_')
  echo "Downloading: $filename"
  curl -sL "$url" -o "$OUT/$filename"
done

echo "Done! Downloaded ${#urls[@]} files."
