# Session-Aware Tool Loading

**Priority:** 2
**Status:** Proposed
**User Demand:** High
**Effort:** Medium-High

## Problem Statement

Users want tools to automatically load/unload based on task context:

> "SessionStart hook - enable only baseline MCPs. PreToolUse hook - enable when specific skill triggers. Stop hook - disable when skill completes to free context." — GitHub

## Vision

CKB tools automatically adapt to what the user is doing:
- Starting a session? Load minimal exploration tools
- User asks about architecture? Load architecture tools
- Refactoring task detected? Load reference-finding tools
- Task complete? Unload specialized tools to free context

## Proposed Implementation

### Claude Code Hook Integration

```bash
# .claude/hooks/session-start.sh
#!/bin/bash
# Load minimal baseline on session start
ckb tools enable --preset=baseline
```

```bash
# .claude/hooks/pre-tool-use.sh
#!/bin/bash
TOOL_NAME="$1"

# Detect task type and load appropriate tools
case "$TOOL_NAME" in
  "refactor"|"rename")
    ckb tools enable find-callers find-references find-dependents
    ;;
  "explain"|"understand")
    ckb tools enable architecture-overview codebase-overview
    ;;
esac
```

```bash
# .claude/hooks/post-tool-use.sh
#!/bin/bash
# Optionally unload tools after task completion
# ckb tools disable --non-baseline
```

### Smart Auto-Loading

CKB could analyze the conversation and proactively load tools:

```yaml
# .ckb/auto-loading.yaml
triggers:
  - pattern: "refactor|rename|move"
    enable:
      - find-callers
      - find-references
      - find-dependents

  - pattern: "architecture|structure|overview"
    enable:
      - architecture-overview
      - codebase-overview
      - dependency-graph

  - pattern: "debug|trace|investigate"
    enable:
      - find-callers
      - callgraph
      - file-outline
```

### MCP Tool for Self-Management

```json
{
  "name": "ckb-suggest-tools",
  "description": "Suggest additional CKB tools based on current task",
  "inputSchema": {
    "type": "object",
    "properties": {
      "task_description": {
        "type": "string",
        "description": "What the user is trying to accomplish"
      }
    }
  }
}
```

## User Experience

```
User: "I need to refactor the authentication module"

CKB: [Automatically enables refactoring tools]
     Enabled for this task: find-callers, find-references, find-dependents
     Context added: ~2k tokens

... later ...

User: "Great, now give me an overview of the codebase structure"

CKB: [Swaps tool sets]
     Disabled: find-callers, find-references, find-dependents
     Enabled: architecture-overview, codebase-overview
     Net context change: +500 tokens
```

## Technical Considerations

- Hook execution must be fast (<100ms)
- Need to track "baseline" vs "task-specific" tools
- State persistence across hook invocations
- Graceful degradation if hooks fail

## Related Features

- [Dynamic Tool Loading](./dynamic-tool-loading.md)
- [CLI Tool Toggle](./cli-tool-toggle.md)
- [Token-Efficient Presets](./token-efficient-presets.md)

## Action Items

1. [ ] Document Claude Code hook integration points
2. [ ] Implement baseline preset concept
3. [ ] Add pattern-based auto-loading config
4. [ ] Create example hook scripts
5. [ ] Test end-to-end with Claude Code
