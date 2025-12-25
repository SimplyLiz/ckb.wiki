# File-Save-Level Index Refresh

**Priority:** 3
**Status:** Proposed
**User Demand:** High
**Effort:** Medium

## Problem Statement

Users want index updates on file save, not just on git events:

> "Cursor continuously updates its vector index as files change, ensuring that new code becomes searchable almost immediately. This constant reindexing means the AI's knowledge of your codebase is never stale." — Substack

> "Windsurf's standout capability is how the Cascade agent reacts to your edits in real-time – if you modify code during an AI Flow, Cascade notices and adjusts its plan accordingly." — Substack

## Key Insight

Users want **file-save-level refresh**, not git-event-level refresh. Git hooks (post-merge, post-checkout) help with branch switching, but the real ask is about edit-level freshness.

## Current State

CKB currently supports:
- Incremental indexing on demand
- File watcher for change detection
- Daemon mode for persistent index

## Proposed Enhancement

### Real-Time File Watching

```yaml
# Configuration
watch:
  enabled: true
  debounce_ms: 500
  patterns:
    - "**/*.go"
    - "**/*.ts"
    - "**/*.py"
  ignore:
    - "**/node_modules/**"
    - "**/.git/**"
```

### Behavior

1. File saved in editor
2. File watcher detects change (debounced)
3. Incremental index update triggered
4. Symbol table updated in-place
5. Next query sees fresh data

### Performance Considerations

- Debouncing prevents thrashing during rapid saves
- Incremental updates only (no full re-index)
- Background processing doesn't block queries
- Memory-efficient diff-based updates

## Competitive Analysis

| Tool | Refresh Mechanism | Latency |
|------|------------------|---------|
| Cursor | Continuous vector index | ~instant |
| Windsurf | Real-time Cascade | ~instant |
| CKB (current) | On-demand/daemon | Seconds |
| CKB (proposed) | File watcher | ~500ms |

## Action Items

1. [ ] Audit current file watcher implementation
2. [ ] Implement debounced refresh trigger
3. [ ] Optimize incremental index path
4. [ ] Add configuration options
5. [ ] Benchmark refresh latency
