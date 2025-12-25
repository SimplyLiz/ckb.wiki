# CKB Roadmap

## Executive Summary

Based on community research across GitHub issues, forums, and competitor analysis, **git hooks are a "nice-to-have" but NOT what users are actually asking for.**

The real pain points are:
1. **Context window bloat from MCP tools** (users are desperate for this)
2. **Stale/wrong data accuracy**, not refresh speed
3. **Dynamic MCP server loading/reloading** during sessions
4. **Large codebase context management**

## Priority Matrix

| Feature | User Demand | Effort | Priority |
|---------|-------------|--------|----------|
| Token-efficient presets/profiles | Extremely High | Low (we have this!) | **0 - MARKET NOW** |
| Graceful MCP reload without context loss | Very High | Medium | **1** |
| Dynamic tool loading/unloading | Very High | Medium | **2** |
| File-save-level index refresh | High | Medium | **3** |
| Git hooks for branch switch refresh | Low | Low | **4** |

## Key Insight: Our 83% Token Reduction Is THE Answer

> "Other MCP servers bloat your context by 50-60k tokens before you even start. CKB uses smart presets to deliver 74+ tools in under 15k tokens—leaving room for your actual work."

The MCP community is screaming for solutions to context bloat—and we've already built the answer. They just don't know about it.

## Evidence from the Community

### MCP Context Bloat (The #1 Pain Point)

- "My MCP tools were consuming 66,000+ tokens of context before I even started a conversation." — Scott Spence
- "In Anthropic's testing, a modest five-server setup with 58 tools consumed approximately 55K tokens before the conversation even started." — Medium
- "When we add a lot of global MCP servers, the context window blows up significantly" — GitHub

### Dynamic MCP Server Reload (30+ thumbs up on GitHub)

- "Add a /reload-mcps slash command to restart all MCP servers without losing the current conversation context."
- "Right now Claude Code loads all MCP servers when you start a session... Can't add MCP servers mid-session."

### Large Codebase Context

- "Augment is orders of magnitude better than cursor... Its ability to quickly figure out what I'm talking about from zero context inside a very large code base is unmatched."
- Our SCIP-based precise indexing is a real differentiator here.

## Feature Backlog

See individual feature documents in [docs/backlog/](./backlog/) for detailed specifications:

| Feature | File | Status |
|---------|------|--------|
| Token-Efficient Presets | [token-efficient-presets.md](./backlog/token-efficient-presets.md) | Ready to market |
| Graceful MCP Reload | [graceful-mcp-reload.md](./backlog/graceful-mcp-reload.md) | Proposed |
| Dynamic Tool Loading | [dynamic-tool-loading.md](./backlog/dynamic-tool-loading.md) | Proposed |
| File-Save Index Refresh | [file-save-index-refresh.md](./backlog/file-save-index-refresh.md) | Proposed |
| Git Hooks Integration | [git-hooks-integration.md](./backlog/git-hooks-integration.md) | Low priority |
| CLI Tool Toggle | [cli-tool-toggle.md](./backlog/cli-tool-toggle.md) | Proposed |
| Session-Aware Loading | [session-aware-loading.md](./backlog/session-aware-loading.md) | Proposed |
| Token Usage Dashboard | [token-usage-dashboard.md](./backlog/token-usage-dashboard.md) | Proposed |

## Competitive Positioning

| Competitor | Weakness | CKB Advantage |
|------------|----------|---------------|
| Cursor | "Shallow in finding the right context" | SCIP-based precise cross-references |
| Generic MCP | 50-60k token overhead | 83% token reduction with presets |
| Others | Manual file selection | Automatic intelligent context |

## Next Steps

1. **Immediately**: Market token efficiency (blog post, README updates, examples)
2. **Short-term**: Dynamic preset switching without daemon restart
3. **Medium-term**: Claude Code hook integration for automatic tool loading
4. **Low priority**: Git hooks (ship as polish feature)
