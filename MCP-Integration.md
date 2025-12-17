# CKB MCP Integration Guide (v5.2)

CKB exposes AI-native code navigation capabilities via the Model Context Protocol (MCP), enabling AI assistants like Claude Code to discover, understand, and navigate codebases.

> **v5.2 Theme:** Discovery, orientation, and flow comprehension
> **Non-goal:** Code mutation, refactoring, enforcement, or policy

## Quick Setup

### Claude Code CLI

```bash
# Add CKB to your project (creates .mcp.json)
claude mcp add --transport stdio ckb --scope project -- /path/to/ckb mcp

# Or add globally for all projects
claude mcp add --transport stdio ckb --scope user -- /path/to/ckb mcp

# Verify configuration
claude mcp list
```

### Manual Configuration

Add to `.mcp.json` in project root:

```json
{
  "mcpServers": {
    "ckb": {
      "type": "stdio",
      "command": "/path/to/ckb",
      "args": ["mcp"],
      "env": {}
    }
  }
}
```

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "/path/to/ckb",
      "args": ["mcp"],
      "cwd": "/path/to/your/repo"
    }
  }
}
```

---

## Platform Contracts

### Backend Budget Classification

Tools are classified by performance budget.

#### Cheap Tools (P95 < 300ms)
`findSymbols` · `explainFile` · `listEntrypoints` · `explainPath` · `getSymbol` · `searchSymbols` · `explainSymbol`

- Max 1 hop traversal
- Max 50 results
- No callgraph expansion or deep git history

#### Heavy Tools (P95 < 2000ms)
`traceUsage` · `getArchitectureMap` · `getHotspots` · `summarizeDiff` · `recentlyRelevant` · `listKeyConcepts` · `analyzeImpact` · `getCallGraph` · `findReferences` · `justifySymbol`

- Up to depth 5 traversal
- Up to 1000 git commits
- Must include `limitations` field

---

### Confidence Rules

| Condition | Max confidence |
|-----------|----------------|
| Full static analysis (SCIP/LSP) | 1.0 |
| Partial static analysis | 0.89 |
| Heuristics only | 0.79 |
| Key backend missing | 0.69 |
| Multiple backends missing | 0.39 |

---

### Time Window Defaults

| Tool | Default |
|------|---------|
| `getHotspots` | 30 days |
| `summarizeDiff` | 30 days |
| `recentlyRelevant` | 7 days |

---

## Tools Overview

### Discovery & Search
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `findSymbols` | Cheap | Fast symbol discovery | v5.2 |
| `searchSymbols` | Cheap | Search with filtering | v5.1 ✓ |
| `getSymbol` | Cheap | Get symbol details | v5.1 ✓ |

### Flow & Runtime
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `traceUsage` | Heavy | How is this reached? | v5.2 |
| `listEntrypoints` | Cheap | System entrypoints | v5.2 |
| `getCallGraph` | Heavy | Caller/callee graph | v5.1 ✓ |

### File Navigation
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `explainFile` | Cheap | File orientation | v5.2 |
| `explainPath` | Cheap | Path role explanation | v5.2 |

### Change Awareness
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `summarizeDiff` | Heavy | What changed? | v5.2 |

### System Orientation
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getArchitectureMap` | Heavy | Architecture overview | v5.2 |
| `getHotspots` | Heavy | Volatile areas | v5.2 |
| `listKeyConcepts` | Heavy | Domain concepts | v5.2 |
| `recentlyRelevant` | Heavy | What matters now? | v5.2 |
| `getModuleOverview` | Heavy | Module statistics | v5.1 ✓ |

### Symbol Analysis
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `explainSymbol` | Cheap | AI-friendly explanation | v5.1 ✓ |
| `justifySymbol` | Heavy | Keep/remove verdict | v5.1 ✓ |
| `findReferences` | Heavy | Find all usages | v5.1 ✓ |
| `analyzeImpact` | Heavy | Change risk | v5.1 ✓ |

### System
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getStatus` | Cheap | System health | v5.1 ✓ |
| `doctor` | Cheap | Diagnostics | v5.1 ✓ |

---

## v5.2 New Tools

### findSymbols

Fast symbol discovery without side effects.

**Budget:** Cheap

```json
{ "query": "auth", "kinds": ["function", "class"], "limit": 20 }
```

**Ranking signals:** `matchType`, `kind`, `scope`

---

### traceUsage

Show how something is reached (causal paths, not neighbors).

**Budget:** Heavy

```json
{ "symbolId": "...", "maxPaths": 10, "pathTypes": ["api", "cli"] }
```

**Path types:** `api` | `cli` | `job` | `event` | `test` | `unknown`

**Differs from getCallGraph:** Returns ranked paths from entrypoints, not local neighborhood.

---

### listEntrypoints

List system entrypoints.

**Budget:** Cheap

```json
{ "types": ["api", "cli"], "limit": 30 }
```

**Entrypoint types:** `api` | `cli` | `job` | `event`

**Detection basis:** `naming` | `framework-config` | `static-call`

---

### explainFile

File-level orientation.

**Budget:** Cheap

```json
{ "filePath": "internal/query/engine.go" }
```

**Output:** File role, top symbols (max 15), imports/exports, local hotspots.

---

### explainPath

Why does this path exist?

**Budget:** Cheap

```json
{ "filePath": "internal/legacy/handler.go", "contextHint": "from traceUsage" }
```

**Role classifications:** `core` | `glue` | `legacy` | `test-only` | `config` | `unknown`

---

### summarizeDiff

What changed, what might break?

**Budget:** Heavy

```json
{ "prId": "123" }
// or
{ "commitRange": { "base": "main", "head": "feature" } }
// or
{ "commit": "abc123" }
// or
{ "timeWindow": { "start": "2025-12-01", "end": "2025-12-17" } }
```

**Output:** Files touched, risk signals, suggested tests.

**Not allowed:** Code suggestions, refactor plans.

---

### getArchitectureMap

Conservative architectural overview.

**Budget:** Heavy

```json
{ "depth": 2, "includeExternalDeps": false }
```

**Hard caps:** 15–20 modules, 50 edges max.

---

### getHotspots

Highlight volatile areas.

**Budget:** Heavy

```json
{ "timeWindow": { "days": 30 }, "scope": "internal/query", "limit": 20 }
```

**Ranking signals:** `churn`, `coupling`, `recency`

---

### listKeyConcepts

Main domain concepts in the codebase.

**Budget:** Heavy

```json
{ "limit": 12 }
```

**Output per concept:**
- `label`: "Auth", "Billing", etc.
- `evidence`: Top 3–5 modules/symbols
- `basis`: `naming` | `cluster` | `entrypoints`

---

### recentlyRelevant

What should I care about now?

**Budget:** Heavy

```json
{ "timeWindow": { "days": 7 }, "moduleFilter": "internal/api" }
```

**Ranking signals:** `churn`, `fanIn`, `hasOpenChanges`

---

## v5.1 Implemented Tools

### searchSymbols

```json
{ "query": "Handler", "kinds": ["function"], "scope": "internal/api", "limit": 50 }
```

### getSymbol

```json
{ "symbolId": "...", "repoStateMode": "head" }
```

### findReferences

```json
{ "symbolId": "...", "scope": "internal/mcp", "includeTests": true, "limit": 100 }
```

### explainSymbol

```json
{ "symbolId": "..." }
```

**Output:** Name, kind, signature, usage stats, git history, related symbols.

### justifySymbol

```json
{ "symbolId": "..." }
```

**Verdicts:** `keep` | `investigate` | `remove`

### getCallGraph

```json
{ "symbolId": "...", "direction": "both", "depth": 2 }
```

### getModuleOverview

```json
{ "path": "internal/query" }
```

### analyzeImpact

```json
{ "symbolId": "...", "depth": 3 }
```

### getStatus

```json
{}
```

### doctor

```json
{}
```

---

## Navigation Presets

| Preset | Focus |
|--------|-------|
| `onboarding` | Broad, concept-first |
| `bug-investigation` | Trace-focused, recent changes |
| `refactor-safety` | Coupling and hotspots |
| `review` | Diff-centric, risk signals |

---

## Recommended Workflows

### New Codebase
```
getStatus() → listKeyConcepts() → getArchitectureMap() → listEntrypoints() → findSymbols()
```

### Bug Investigation
```
findSymbols() → traceUsage() → getCallGraph() → recentlyRelevant()
```

### Before Changes
```
findSymbols() → explainSymbol() → findReferences() → analyzeImpact() → getHotspots()
```

### Code Review
```
summarizeDiff() → getHotspots() → traceUsage()
```

### Dead Code
```
findSymbols() → justifySymbol() → explainFile()
```

---

## Error Codes

| Code | Fix |
|------|-----|
| `SYMBOL_NOT_FOUND` | Use findSymbols() first |
| `BACKEND_UNAVAILABLE` | Check getStatus() |
| `INDEX_STALE` | Run scip-go |
| `QUERY_TIMEOUT` | Add scope/limit |
| `BUDGET_EXCEEDED` | Use cheaper tool |

---

## What CKB Does NOT Do

- ❌ Code mutation/refactoring
- ❌ Test generation
- ❌ Fix suggestions
- ❌ Policy enforcement
- ❌ Lint judgments

*Navigation and comprehension only.*

---

## Implementation Status

### v5.1 ✓
`searchSymbols`, `getSymbol`, `findReferences`, `explainSymbol`, `justifySymbol`, `getCallGraph`, `getModuleOverview`, `analyzeImpact`, `getStatus`, `doctor`

### v5.2 MVP (Phase 1)
`findSymbols`, `explainFile`, `traceUsage`

### v5.2.1 (Phase 2)
`listEntrypoints`, `summarizeDiff`

### v5.2.2 (Phase 3)
`getHotspots`, `getArchitectureMap`

### v5.2.3 (Phase 4)
`explainPath`, `listKeyConcepts`, `recentlyRelevant`

---

## Troubleshooting

### Server won't start
```bash
which ckb
echo '{"jsonrpc":"2.0","id":1,"method":"initialize"}' | ckb mcp
```

### No tools available
```bash
ls -la .ckb/
ckb init
```

### Stale results
```bash
scip-go --repository-root=.
ckb doctor
```
