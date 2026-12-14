# The AI fills content into a fixed task structure, from real places

**Reason:** a fixed sensory structure gives predictability and safety for children; Google Maps grounding keeps places real instead of invented by the model.

**Looks like:** Gemini calls with `responseSchema` and `thinkingBudget: 0`; scan and search use the `googleMaps` tool; prompts live in `AI_PROMPT_*` env vars, never in source.

**Checked by:** reviewer; tester (3 agreeing runs for model-driven results).

Related: [0001](../decisions/0001-structured-tasks-gemini-flash.md)
