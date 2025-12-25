# CLI Commands for Dynamic Tool Enable/Disable

**Priority:** 2 (part of Dynamic Tool Loading)
**Status:** Proposed
**User Demand:** High
**Effort:** Low-Medium

## Problem Statement

> "Claude Code v2.0.10 introduced the ability to enable/disable MCP servers within a session via the @ UI menu. This is excellent for manual control, but there's currently no way to programmatically toggle MCP servers via CLI commands. This prevents automation through hooks and scripts." — GitHub

Users want programmatic control over tool availability for:
- Automation through hooks and scripts
- Workflow-specific tool sets
- Context window optimization

## Proposed CLI Interface

### Enable/Disable Tools

```bash
# Enable specific tools
ckb tools enable find-callers find-dependents

# Disable specific tools
ckb tools disable architecture-overview codebase-overview

# Enable a preset
ckb tools enable --preset=refactor

# Disable all except essentials
ckb tools disable --all-except=find-symbol,references
```

### List Tools

```bash
# List enabled tools
ckb tools list --enabled

# List all available tools
ckb tools list --available

# List with token estimates
ckb tools list --tokens

# Output:
# ENABLED  TOOL                    TOKENS
# ✓        find-symbol             ~800
# ✓        references              ~600
# ✓        file-outline            ~400
# -        architecture-overview   ~2000
# -        codebase-overview       ~1500
#
# Total enabled: 3 tools, ~1800 tokens
```

### Status Command Enhancement

```bash
ckb status

# Output:
# CKB Status:
# - Index: healthy (last update: 2s ago)
# - Active tools: 12 / 74 (16%)
# - Estimated context: ~8k tokens
# - Preset: standard
# - Daemon: running (pid 12345)
```

## Integration with Claude Code Hooks

```bash
# In .claude/hooks/session-start.sh
ckb tools enable --preset=explore

# In .claude/hooks/pre-tool-use.sh
if [[ "$TOOL_NAME" == "refactor" ]]; then
  ckb tools enable find-callers find-dependents
fi
```

## Technical Implementation

1. CLI parses enable/disable commands
2. Sends message to daemon via socket
3. Daemon updates internal tool registry
4. Next MCP tools/list call reflects changes

## Related Features

- [Dynamic Tool Loading](./dynamic-tool-loading.md)
- [Token Usage Dashboard](./token-usage-dashboard.md)
- [Session-Aware Loading](./session-aware-loading.md)

## Action Items

1. [ ] Add `tools` subcommand to CLI
2. [ ] Implement daemon communication protocol
3. [ ] Add tool state persistence
4. [ ] Test with automation scripts
5. [ ] Document CLI interface
