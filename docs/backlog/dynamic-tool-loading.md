# Dynamic Tool Loading/Unloading

**Priority:** 2
**Status:** Proposed
**User Demand:** Very High
**Effort:** Medium

## Problem Statement

Users want to add/remove MCP tools mid-session without restarting:

> "Right now Claude Code loads all MCP servers when you start a session. This causes two major issues: Context window gets eaten up immediately - I have 15+ MCP servers configured, and they're taking up over 50% of my context before I even start working. Can't add MCP servers mid-session." — GitHub

## User Impact

- Stuck with initial tool set for entire session
- Can't adapt tools to evolving task needs
- No way to free up context by removing unused tools

## Proposed Solution

### MCP Tool for Dynamic Loading

```json
{
  "name": "ckb-tools-manage",
  "description": "Enable or disable CKB tools during the session",
  "inputSchema": {
    "type": "object",
    "properties": {
      "action": {
        "type": "string",
        "enum": ["enable", "disable", "list"]
      },
      "tools": {
        "type": "array",
        "items": { "type": "string" }
      }
    }
  }
}
```

### Example Usage

```
User: "I'm done exploring, let's focus on refactoring. Disable the overview tools and enable the reference tools."

CKB: Disabled: codebase-overview, architecture-overview
     Enabled: find-references, find-callers, find-dependents
     Active tools: 12 → 14
     Estimated context: ~8k → ~9k tokens
```

### CLI Interface

```bash
ckb tools enable find-callers find-dependents
ckb tools disable architecture-overview
ckb tools list --enabled
ckb tools list --available
```

## Technical Considerations

- MCP protocol may not support dynamic tool list changes
- May require connection reset with preserved state
- Need to track enabled/disabled state per session

## Related GitHub Issue

> "Claude Code v2.0.10 introduced the ability to enable/disable MCP servers within a session via the @ UI menu. This is excellent for manual control, but there's currently no way to programmatically toggle MCP servers via CLI commands. This prevents automation through hooks and scripts." — GitHub

## Action Items

1. [ ] Research MCP protocol capabilities for dynamic tools
2. [ ] Design state management for tool enable/disable
3. [ ] Implement CLI commands
4. [ ] Add MCP tool wrapper
5. [ ] Test with Claude Code session
