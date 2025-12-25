# Graceful MCP Reload Without Context Loss

**Priority:** 1
**Status:** Proposed
**User Demand:** Very High (30+ thumbs up on GitHub)
**Effort:** Medium

## Problem Statement

Users developing or configuring MCP servers lose their entire conversation context when they need to reload:

> "Add a /reload-mcps slash command to restart all MCP servers without losing the current conversation context. When developing and testing MCP servers, changes require restarting the MCP servers to take effect. Currently, this means: Lost context: Need to restart entire Claude Code sessions to pick up MCP server changes." — GitHub (30+ thumbs up)

> "It would be great if Claude Code could reset an MCP server during one session. One use case is to allow Claude Code to develop and debug new MCP servers." — GitHub (28 thumbs up)

## User Impact

- Developers lose work-in-progress context
- Testing MCP changes is friction-heavy
- Configuration changes require full restart

## Proposed Solution

### Daemon Graceful Reload

```bash
# CLI command
ckb daemon reload

# Or via MCP tool
tool: ckb-reload
description: "Reload CKB daemon configuration without losing index state"
```

### Behavior

1. Daemon receives reload signal
2. Current index state preserved in memory
3. Configuration re-read from disk
4. New tool set exposed to client
5. Existing connections maintained

### Technical Considerations

- Index state must persist across reload
- File watchers need graceful restart
- Connection state management
- Potential race conditions during reload

## Related Features

- [Dynamic Tool Loading](./dynamic-tool-loading.md)
- [Session-Aware Loading](./session-aware-loading.md)

## Action Items

1. [ ] Design reload signal handling in daemon
2. [ ] Implement state preservation mechanism
3. [ ] Add `ckb daemon reload` CLI command
4. [ ] Test with Claude Code integration
5. [ ] Document reload behavior
