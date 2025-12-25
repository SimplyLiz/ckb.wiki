# Token Usage Dashboard

**Priority:** 3
**Status:** Partially Implemented (v7.5.0)
**User Demand:** High
**Effort:** Low

## Problem Statement

Users have no visibility into how much context their MCP tools are consuming:

> "My MCP tools were consuming 66,000+ tokens of context before I even started a conversation." — Scott Spence

Users discovered this problem only through external analysis, not through the tools themselves.

## Proposed Solution

### Enhanced Status Command

```bash
ckb status --tokens

# Output:
# CKB Token Usage Report
# ══════════════════════════════════════════════════
#
# Active Tools: 12 / 74
#
# Tool                      Est. Tokens   % of Total
# ────────────────────────────────────────────────────
# find-symbol               ~800          10.0%
# references                ~600           7.5%
# file-outline              ~400           5.0%
# find-callers              ~600           7.5%
# codebase-overview         ~1500         18.8%
# architecture-overview     ~2000         25.0%
# ... (6 more tools)        ~2100         26.2%
# ────────────────────────────────────────────────────
# TOTAL                     ~8000         100%
#
# Context Efficiency: 83% reduction vs. full toolset
#
# Recommendations:
# - Disable architecture-overview to save ~2000 tokens
# - Use --preset=explore for minimal footprint (~3000 tokens)
```

### MCP Tool for Token Reporting

```json
{
  "name": "ckb-token-usage",
  "description": "Report current token usage by CKB tools",
  "inputSchema": {
    "type": "object",
    "properties": {
      "format": {
        "type": "string",
        "enum": ["summary", "detailed", "json"]
      }
    }
  }
}
```

### Real-Time Token Tracking

```yaml
# In daemon status output
{
  "tools": {
    "enabled": 12,
    "available": 74,
    "estimated_tokens": 8000,
    "by_tool": {
      "find-symbol": 800,
      "references": 600,
      ...
    }
  },
  "efficiency": {
    "reduction_percent": 83,
    "vs_full_tokens": 47000
  }
}
```

## Integration Points

### Status Line (if configured)

```
CKB: 12 tools | ~8k tokens | 83% efficient
```

### Claude Code Integration

When starting a session, CKB could report:

```
CKB initialized with standard preset
- Active tools: 12/74
- Estimated context: ~8k tokens (83% reduction)
- Use 'ckb status --tokens' for details
```

## Token Estimation Method

Tokens estimated based on:
1. Tool name and description length
2. Input schema complexity
3. Typical response size (sampled)

```go
func estimateToolTokens(tool Tool) int {
    base := len(tool.Name) + len(tool.Description)
    schema := estimateSchemaTokens(tool.InputSchema)
    return (base + schema) / 4 // rough char-to-token ratio
}
```

## Related Features

- [Token-Efficient Presets](./token-efficient-presets.md)
- [CLI Tool Toggle](./cli-tool-toggle.md)
- [Dynamic Tool Loading](./dynamic-tool-loading.md)

## Action Items

1. [x] Implement token estimation for each tool ✅ (v7.5.0 - `EstimateTokens()`)
2. [ ] Add `--tokens` flag to status command
3. [x] Create MCP tool for in-session reporting ✅ (v7.5.0 - `getStatus` now includes token fields)
4. [ ] Add efficiency recommendations
5. [x] Document token optimization strategies ✅ (v7.5.0 - README, MCP-Integration wiki)

### v7.5.0 Implementation

The following was implemented in v7.5.0:

**Startup banner:**
```
CKB MCP Server v7.5.0
  Active tools: 14 / 76 (18%)
  Estimated context: ~1k tokens
  Preset: core
```

**getStatus response includes:**
- `estimatedTokens` — Tokens for current preset
- `fullPresetTokens` — Tokens for full preset
- `tokenSavings` — Percentage reduction (e.g., "83%")
