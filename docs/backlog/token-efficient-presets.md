# Token-Efficient Presets

**Priority:** 0 - MARKET NOW
**Status:** ✅ Completed (v7.5.0)
**User Demand:** Extremely High
**Effort:** Low (already built)

## Problem Statement

MCP context bloat is the #1 pain point in the community:

> "My MCP tools were consuming 66,000+ tokens of context before I even started a conversation. That's a massive chunk of Claude's context window just... gone." — Scott Spence

> "In Anthropic's testing, a modest five-server setup with 58 tools consumed approximately 55K tokens before the conversation even started. Add a few more servers and you're quickly approaching 100K+ token overhead." — Medium

## What We Have

CKB already delivers **83% token reduction** through smart presets:

- `fast` tier: Minimal tools for quick operations
- `standard` tier: Balanced tool set
- `full` tier: Complete capabilities

## Proposed Enhancements

### 1. Workflow-Based Presets

```bash
ckb mcp --preset=explore    # minimal: status, overview, find-symbol
ckb mcp --preset=refactor   # adds: references, callers, dependents
ckb mcp --preset=deep-dive  # adds: callgraph, architecture
```

### 2. User-Definable Presets

Allow users to create custom presets in configuration:

```yaml
presets:
  my-workflow:
    tools:
      - find-symbol
      - references
      - file-outline
    max_tokens: 10000
```

### 3. Preset Switching Without Restart

```bash
# In conversation
User: "Switch to refactor preset"
CKB: [Hot-reloads with new tool set]
```

## Marketing Message

> "Other MCP servers bloat your context by 50-60k tokens before you even start. CKB uses smart presets to deliver 74+ tools in under 15k tokens—leaving room for your actual work."

## Evidence

Community requests validate this approach:

> "Create a 'lite' MCP configuration that only exposes the most frequently used tools: Essential Tools (~15 tools, estimated ~10-12k tokens)" — GitHub

> "Don't create a single MCP server for everything, but instead create different MCPs for different goals. Build your MCP server around a user's workflow rather than around the underlying framework or API." — Stefano Demiliani

## Action Items

1. [x] Update README with token efficiency stats ✅ (v7.5.0)
2. [x] Add startup banner showing token savings ✅ (v7.5.0)
3. [x] Add token fields to getStatus response ✅ (v7.5.0)
4. [x] Add preset examples to documentation ✅ (v7.5.0)
5. [ ] Create blog post on MCP context bloat solution
6. [ ] Implement workflow-based preset names
7. [ ] Add user-definable preset support
