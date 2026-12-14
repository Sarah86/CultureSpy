# 0001 · Fixed task structure filled by Gemini Flash

- **Status:** accepted
- **Date:** 2026-03-29 (recorded in README)
- **Decided by:** The owner

## Context
Missions for children with ADHD need predictable, safe tasks, and children will not wait for a slow answer.

## Decision
Tasks follow a fixed sensory structure designed for engagement; the AI only fills content (what to look for, curiosity facts). `gemini-2.5-flash` over larger models: under 2 seconds, minimal cost, and structured JSON output parses without post-processing.

## Consequences
Prompts and schemas constrain the model; no free-form text parsing on the client. Larger models are not used for mission generation.

## Revisit if
Flash quality drops for a language, or a faster or cheaper model with grounding appears.
