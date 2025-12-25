# CKB MCP Integration Guide

CKB exposes AI-native code navigation and architectural memory capabilities via the Model Context Protocol (MCP), enabling AI assistants like Claude Code to discover, understand, and navigate codebases with persistent knowledge.

## Quick Setup

CKB works with any MCP-compatible AI coding tool.

### Claude Code

```bash
# Install CKB
npm install -g @tastehub/ckb

# Configure for current project
ckb setup

# Or configure globally for all projects
ckb setup --global

# Verify configuration
claude mcp list
```

Or with npx (no install):
```bash
npx @tastehub/ckb setup
```

**Manual configuration** — add to `.mcp.json` in project root:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp"]
    }
  }
}
```

---

### Cursor

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp"]
    }
  }
}
```

Or go to **Settings → Cursor Settings → MCP → Add new global MCP server**.

---

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp"]
    }
  }
}
```

Or go to **Windsurf Settings → Advanced Settings → Cascade → Manage MCP Servers**.

---

### VS Code

Add to your VS Code `settings.json`:

```json
{
  "mcp": {
    "servers": {
      "ckb": {
        "type": "stdio",
        "command": "npx",
        "args": ["@tastehub/ckb", "mcp"]
      }
    }
  }
}
```

---

### OpenCode

Add to `opencode.json` in project root:

```json
{
  "mcp": {
    "ckb": {
      "type": "local",
      "command": ["npx", "@tastehub/ckb", "mcp"],
      "enabled": true
    }
  }
}
```

Note: OpenCode uses a different config format - `command` is an array and requires `type: "local"`.

---

### Claude Desktop

Claude Desktop is a standalone app without a project context, so CKB needs to know which repository to analyze.

**Automatic setup** (recommended):
```bash
cd /path/to/your/repo
ckb setup --tool=claude-desktop
```

This prompts for your repository path and configures everything automatically.

**Manual configuration** — add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["-y", "@tastehub/ckb", "mcp"],
      "env": {
        "CKB_REPO": "/path/to/your/repo"
      }
    }
  }
}
```

The `CKB_REPO` environment variable tells CKB which repository to analyze. You can also use the `--repo` flag directly:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["-y", "@tastehub/ckb", "mcp", "--repo", "/path/to/your/repo"]
    }
  }
}
```

**Important:** Claude Desktop can only work with one repository at a time. To switch repositories, run `ckb setup --tool=claude-desktop` again or update the config manually.

---

### Windows

On Windows, wrap the command with `cmd /c` in any of the configs above:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "cmd",
      "args": ["/c", "npx", "@tastehub/ckb", "mcp"]
    }
  }
}
```

---

### Using a Local Binary

If you built from source or installed globally, use the binary directly:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "ckb",
      "args": ["mcp"]
    }
  }
}
```

---

## Tool Presets (v7.4)

CKB exposes 76 tools, but most sessions only need a subset. Presets reduce token overhead by up to 83% by limiting exposed tools to task-relevant sets.

### Available Presets

| Preset | Tools | Tokens | Use Case |
|--------|------:|-------:|----------|
| `core` | 14 | ~1,531 | Essential navigation and analysis (default) |
| `review` | 19 | ~2,294 | Code review: PR summary, ownership, diff |
| `refactor` | 19 | ~2,216 | Refactoring: coupling, dead code, impact |
| `docs` | 20 | ~2,093 | Documentation: coverage, staleness checks |
| `ops` | 25 | ~2,366 | Operations: jobs, webhooks, metrics |
| `federation` | 28 | ~3,122 | Multi-repo: cross-repo search |
| `full` | 76 | ~9,043 | All tools (legacy behavior) |

### CLI Usage

```bash
# Discover available presets
ckb mcp --list-presets

# Start MCP server with a preset
ckb mcp                      # Default: core preset (14 tools)
ckb mcp --preset=review      # Code review workflow
ckb mcp --preset=full        # All 76 tools (legacy)
```

### Preset Discovery

Use `--list-presets` to see all available presets with tool counts and token estimates:

```
$ ckb mcp --list-presets

Available presets:

  PRESET        TOOLS         TOKENS  DESCRIPTION
  ------        -----         ------  -----------
  core             14     ~2k tokens  Quick navigation, search, impact analysis (default)
  review           19     ~2k tokens  Code review with ownership and PR summaries
  refactor         19     ~2k tokens  Refactoring analysis with coupling and dead code
  federation       28     ~3k tokens  Multi-repo queries and cross-repo visibility
  docs             20     ~2k tokens  Documentation-symbol linking and coverage
  ops              25     ~2k tokens  Diagnostics, daemon, webhooks, jobs
  full             76     ~9k tokens  Complete feature set (all tools)

Use: ckb mcp --preset=<name>
```

### Token Efficiency Visibility

CKB shows token savings at startup:

```
CKB MCP Server v7.5.0
  Active tools: 14 / 76 (18%)
  Estimated context: ~1k tokens
  Preset: core
```

The `getStatus` tool also returns token estimates:

```json
"preset": {
  "active": "core",
  "exposed": 14,
  "total": 76,
  "estimatedTokens": 1529,
  "fullPresetTokens": 9040,
  "tokenSavings": "83%"
}
```

This addresses community concerns about MCP tools consuming 50-80k tokens before conversations even start.

### MCP Configuration

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp", "--preset=review"]
    }
  }
}
```

### Core Preset Tools

The core preset includes 14 essential tools for investigation and impact analysis:

| Category | Tools |
|----------|-------|
| **Discovery** | `searchSymbols`, `getSymbol` |
| **Understanding** | `explainSymbol`, `explainFile`, `findReferences`, `getCallGraph`, `traceUsage` |
| **Architecture** | `getArchitecture`, `getModuleOverview`, `listKeyConcepts` |
| **Impact** | `analyzeImpact`, `getHotspots` |
| **System** | `getStatus`, `expandToolset` |

### Dynamic Expansion

The `expandToolset` meta-tool allows AI to request additional tools mid-session:

```json
{
  "name": "expandToolset",
  "arguments": {
    "preset": "federation",
    "reason": "User asked about cross-repository dependencies"
  }
}
```

**Guardrails:**
- Requires a reason (minimum 10 characters) explaining why expansion is needed
- Rate-limited to one expansion per session
- Emits `tools/list_changed` notification for compliant clients

### Pagination

For MCP clients that support pagination, CKB uses cursor-based pagination with:
- **Page size:** 15 tools per page
- **Core-first ordering:** Page 1 always contains the complete core toolset
- **Cursor invalidation:** Cursors rejected when preset or toolset changes

Non-paginating clients receive all tools in the current preset on the first request.

---

## Platform Contracts

### Backend Budget Classification

Tools are classified by performance budget.

#### Cheap Tools (P95 < 300ms)
`searchSymbols` · `explainFile` · `listEntrypoints` · `explainPath` · `getSymbol` · `explainSymbol` · `getOwnership` · `getModuleResponsibilities` · `recordDecision` · `getDecisions` · `annotateModule` · `listFederations` · `federationStatus` · `federationRepos` · `daemonStatus` · `listSchedules` · `runSchedule` · `listWebhooks` · `testWebhook` · `webhookDeliveries` · `getFileComplexity` · `listContracts` · `suppressContractEdge` · `verifyContractEdge` · `getContractStats` · `getTelemetryStatus` · `getObservedUsage` · `explainOrigin` · `getDocsForSymbol` · `getSymbolsInDoc` · `getDocsForModule` · `federationAddRemote` · `federationRemoveRemote` · `federationListRemote` · `federationStatusRemote` · `federationListAllRepos`

- Max 1 hop traversal
- Max 50 results
- No callgraph expansion or deep git history

#### Heavy Tools (P95 < 2000ms)
`traceUsage` · `getArchitecture` · `getHotspots` · `summarizeDiff` · `recentlyRelevant` · `listKeyConcepts` · `analyzeImpact` · `getCallGraph` · `findReferences` · `justifySymbol` · `federationSearchModules` · `federationSearchOwnership` · `federationGetHotspots` · `federationSearchDecisions` · `federationSync` · `analyzeContractImpact` · `getContractDependencies` · `findDeadCodeCandidates` · `analyzeCoupling` · `exportForLLM` · `auditRisk` · `indexDocs` · `checkDocStaleness` · `getDocCoverage` · `federationSyncRemote` · `federationSearchSymbolsHybrid`

- Up to depth 5 traversal
- Up to 1000 git commits
- Must include `limitations` field

#### Heavy Tools (P95 < 30000ms)
`refreshArchitecture` · `summarizePr` · `getOwnershipDrift`

- `refreshArchitecture`: Supports async mode (v6.1) — returns `jobId` for polling
- `summarizePr`: Analyze PR changes, suggest reviewers, assess risk
- `getOwnershipDrift`: Compare CODEOWNERS vs actual git-blame ownership

---

### Response Envelope (v7.4)

All 76 MCP tools now return responses wrapped in a standardized envelope with metadata:

```json
{
  "schemaVersion": "1.0",
  "data": { /* tool-specific payload */ },
  "meta": {
    "confidence": {
      "score": 0.85,
      "tier": "medium",
      "reasons": ["SCIP+git hybrid"]
    },
    "provenance": {
      "backends": ["scip", "git"],
      "repoStateId": "abc123def456"
    },
    "freshness": {
      "indexAge": {
        "commitsBehind": 3,
        "staleReason": "behind-head"
      }
    },
    "truncation": {
      "isTruncated": true,
      "shown": 10,
      "total": 47,
      "reason": "max-results"
    }
  },
  "warnings": [
    { "code": "W001", "message": "Index slightly stale" }
  ],
  "error": null,
  "suggestedNextCalls": [
    {
      "tool": "getModuleOverview",
      "params": { "path": "internal/query" },
      "reason": "Explore top impacted module"
    }
  ]
}
```

**Key Envelope Fields:**

| Field | Description |
|-------|-------------|
| `schemaVersion` | Envelope format version (currently "1.0") |
| `data` | Tool-specific response payload |
| `meta.confidence` | How trustworthy the results are |
| `meta.provenance` | Which backends contributed data |
| `meta.freshness` | Index staleness information |
| `meta.truncation` | When results are cut off by limits |
| `warnings` | Non-fatal issues to be aware of |
| `error` | Error message if request failed |
| `suggestedNextCalls` | Structured follow-up recommendations |

---

### Confidence Tiers

| Tier | Score Range | Conditions |
|------|-------------|------------|
| `high` | ≥ 0.95 | Fresh SCIP index, full static analysis |
| `medium` | 0.70 - 0.94 | Stale SCIP, LSP fallback, partial analysis |
| `low` | 0.30 - 0.69 | Heuristics only, git-based analysis |
| `speculative` | < 0.30 | Cross-repo queries, uncommitted changes |

**Score Modifiers:**

| Condition | Effect |
|-----------|--------|
| Full static analysis (SCIP/LSP) | Base 1.0 |
| Partial static analysis | Cap at 0.89 |
| Heuristics only | Cap at 0.79 |
| Key backend missing | Cap at 0.69 |
| Multiple backends missing | Cap at 0.39 |
| Index > 5 commits behind | Downgrade to medium |
| Cross-repo query | Force speculative |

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
| `searchSymbols` | Cheap | Search with filtering | v5.1 ✓ |
| `getSymbol` | Cheap | Get symbol details | v5.1 ✓ |

### Flow & Runtime
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `traceUsage` | Heavy | How is this reached? | v5.2 ✓ |
| `listEntrypoints` | Cheap | System entrypoints | v5.2 ✓ |
| `getCallGraph` | Heavy | Caller/callee graph | v5.1 ✓ |

### File Navigation
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `explainFile` | Cheap | File orientation | v5.2 ✓ |
| `explainPath` | Cheap | Path role explanation | v5.2 ✓ |

### Change Awareness
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `summarizeDiff` | Heavy | What changed? | v5.2 ✓ |

### System Orientation
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getArchitecture` | Heavy | Architecture overview | v5.2 ✓ |
| `getHotspots` | Heavy | Volatile areas with trends | v6.0 ✓ |
| `listKeyConcepts` | Heavy | Domain concepts | v5.2 ✓ |
| `recentlyRelevant` | Heavy | What matters now? | v5.2 ✓ |
| `getModuleOverview` | Heavy | Module statistics | v5.1 ✓ |
| `getModuleResponsibilities` | Cheap | Module purpose & capabilities | v6.0 ✓ |

### Symbol Analysis
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `explainSymbol` | Cheap | AI-friendly explanation | v5.1 ✓ |
| `justifySymbol` | Heavy | Keep/remove verdict | v5.1 ✓ |
| `findReferences` | Heavy | Find all usages | v5.1 ✓ |
| `analyzeImpact` | Heavy | Change risk | v5.1 ✓ |

### Ownership (v6.0)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getOwnership` | Cheap | Who owns this code? | v6.0 ✓ |

### Architectural Decisions (v6.0)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `recordDecision` | Cheap | Create an ADR | v6.0 ✓ |
| `getDecisions` | Cheap | Query ADRs | v6.0 ✓ |
| `annotateModule` | Cheap | Add module metadata | v6.0 ✓ |
| `refreshArchitecture` | Heavy | Rebuild architectural model | v6.0 ✓ |

### System
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getStatus` | Cheap | System health | v5.1 ✓ |
| `doctor` | Cheap | Diagnostics | v5.1 ✓ |

### Background Jobs (v6.1)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getJobStatus` | Cheap | Query job by ID | v6.1 ✓ |
| `listJobs` | Cheap | List jobs with filters | v6.1 ✓ |
| `cancelJob` | Cheap | Cancel queued/running job | v6.1 ✓ |

### CI/CD Integration (v6.1)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `summarizePr` | Heavy | PR risk analysis & reviewers | v6.1 ✓ |
| `getOwnershipDrift` | Heavy | CODEOWNERS vs actual ownership | v6.1 ✓ |

### Daemon Mode (v6.2.1)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `daemonStatus` | Cheap | Daemon health and stats | v6.2.1 ✓ |
| `listSchedules` | Cheap | List scheduled tasks | v6.2.1 ✓ |
| `runSchedule` | Cheap | Run a schedule immediately | v6.2.1 ✓ |
| `listWebhooks` | Cheap | List configured webhooks | v6.2.1 ✓ |
| `testWebhook` | Cheap | Send test webhook | v6.2.1 ✓ |
| `webhookDeliveries` | Cheap | Get delivery history | v6.2.1 ✓ |

### Tree-sitter Complexity (v6.2.2)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getFileComplexity` | Cheap | Cyclomatic/cognitive complexity metrics | v6.2.2 ✓ |

### Contract Analysis (v6.3)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `listContracts` | Cheap | List contracts in federation | v6.3 ✓ |
| `analyzeContractImpact` | Heavy | Analyze impact of contract changes | v6.3 ✓ |
| `getContractDependencies` | Heavy | Get contract deps for a repo | v6.3 ✓ |
| `suppressContractEdge` | Cheap | Suppress false positive edge | v6.3 ✓ |
| `verifyContractEdge` | Cheap | Verify an edge | v6.3 ✓ |
| `getContractStats` | Cheap | Contract statistics | v6.3 ✓ |

### Runtime Telemetry (v6.4)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `getTelemetryStatus` | Cheap | Coverage metrics and sync status | v6.4 ✓ |
| `getObservedUsage` | Cheap | Usage data for a symbol | v6.4 ✓ |
| `findDeadCodeCandidates` | Heavy | Find symbols with zero runtime calls | v6.4 ✓ |

### Developer Intelligence (v6.5)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `explainOrigin` | Cheap | Why does this code exist? (origin, evolution, warnings) | v6.5 ✓ |
| `analyzeCoupling` | Heavy | Find files/symbols that change together | v6.5 ✓ |
| `exportForLLM` | Heavy | LLM-friendly codebase export | v6.5 ✓ |
| `auditRisk` | Heavy | Multi-signal risk audit (8 factors) | v6.5 ✓ |

### Doc-Symbol Linking (v7.3)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `indexDocs` | Heavy | Scan and index documentation for symbol references | v7.3 ✓ |
| `getDocsForSymbol` | Cheap | Find docs referencing a symbol | v7.3 ✓ |
| `getSymbolsInDoc` | Cheap | List symbols in a document | v7.3 ✓ |
| `getDocsForModule` | Cheap | Find docs linked to a module via directive | v7.3 ✓ |
| `checkDocStaleness` | Heavy | Check for stale symbol references | v7.3 ✓ |
| `getDocCoverage` | Heavy | Documentation coverage statistics | v7.3 ✓ |

### Remote Federation (v7.3)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `federationAddRemote` | Cheap | Add a remote CKB index server | v7.3 ✓ |
| `federationRemoveRemote` | Cheap | Remove a remote server | v7.3 ✓ |
| `federationListRemote` | Cheap | List remote servers in a federation | v7.3 ✓ |
| `federationSyncRemote` | Heavy | Sync metadata from remote servers | v7.3 ✓ |
| `federationStatusRemote` | Cheap | Get status of a remote server | v7.3 ✓ |
| `federationSearchSymbolsHybrid` | Heavy | Search symbols across local + remote | v7.3 ✓ |
| `federationListAllRepos` | Cheap | List repos from local and remote sources | v7.3 ✓ |

### Multi-Repo Management (v7.3)
| Tool | Budget | Purpose | Status |
|------|--------|---------|--------|
| `listRepos` | Cheap | List registered repos with state and active status | v7.3 ✓ |
| `switchRepo` | Cheap | Switch active repo context for MCP session | v7.3 ✓ |
| `getActiveRepo` | Cheap | Get information about currently active repo | v7.3 ✓ |

---

## v5.2 New Tools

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

### getArchitecture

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

**Output:** Name, kind, signature, usage stats, git history, related symbols, and (v6.5) `annotations` containing related ADRs and module metadata.

### justifySymbol

```json
{ "symbolId": "..." }
```

**Verdicts:** `keep` | `investigate` | `remove-candidate`

**v6.5:** Now considers related ADRs - if a module has an accepted/proposed ADR, symbols without callers return "investigate" instead of "remove-candidate" with reasoning like "No callers found, but related to ADR-001: Use Redis for caching".

### getCallGraph

```json
{ "symbolId": "...", "direction": "both", "depth": 2 }
```

### getModuleOverview

```json
{ "path": "internal/query" }
```

**v6.5:** Now includes `annotations` (responsibility, capabilities, tags, boundaries) and `relatedDecisions` (ADRs affecting this module).

### analyzeImpact

```json
{ "symbolId": "...", "depth": 3, "includeTelemetry": true }
```

**v6.5:** Now includes `relatedDecisions` showing ADRs that affect any of the impacted modules.

### getStatus

Get system status including backend availability, cache statistics, and index freshness.

```json
{}
```

Response includes (v7.5):
```json
{
  "version": "7.5.0",
  "repository": "/path/to/repo",
  "backends": {
    "scip": "available",
    "treeSitter": "available"
  },
  "index": {
    "fresh": false,
    "commitsBehind": 5,
    "hasUncommitted": true,
    "indexAge": "2 hours",
    "reason": "5 commit(s) behind HEAD + uncommitted changes"
  },
  "cache": {
    "queries": 156,
    "hitRate": 0.85
  },
  "preset": {
    "active": "core",
    "exposed": 14,
    "total": 76,
    "expanded": false,
    "estimatedTokens": 1529,
    "fullPresetTokens": 9040,
    "tokenSavings": "83%"
  }
}
```

The `index` field (v7.5) provides staleness visibility:
- `fresh` — Whether the index is up to date
- `commitsBehind` — Number of commits since last index
- `hasUncommitted` — Whether there are uncommitted changes in the working tree
- `indexAge` — Human-readable age (e.g., "2 hours", "1 day")
- `reason` — Staleness reason when not fresh

The `preset` field (v7.5) provides token efficiency visibility:
- `active` — Current preset name
- `exposed` — Number of tools exposed to the AI
- `total` — Total available tools
- `expanded` — Whether `expandToolset` was called this session
- `estimatedTokens` — Estimated tokens for current preset's tools/list
- `fullPresetTokens` — Estimated tokens if using all tools
- `tokenSavings` — Percentage reduction vs full preset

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
getStatus() → listKeyConcepts() → getArchitecture() → listEntrypoints() → searchSymbols()
```

### Bug Investigation
```
searchSymbols() → traceUsage() → getCallGraph() → recentlyRelevant()
```

### Before Changes
```
searchSymbols() → explainSymbol() → findReferences() → analyzeImpact() → getHotspots()
```

### Code Review
```
summarizeDiff() → getHotspots() → getOwnership() → traceUsage()
```

### Dead Code
```
searchSymbols() → justifySymbol() → explainFile()
```

### Understanding Module Ownership (v6.0)
```
getArchitecture() → getOwnership() → getModuleResponsibilities()
```

### Recording Design Decisions (v6.0)
```
getDecisions() → recordDecision() → annotateModule()
```

### Annotation-Aware Dead Code Detection (v6.5)
```
findDeadCodeCandidates() → justifySymbol() → [check for "investigate" with ADR reasoning]
```
If `justifySymbol` returns "investigate" with reasoning mentioning an ADR, the code isn't dead—it was an intentional architectural decision. Only "remove-candidate" without ADR context suggests safe removal.

### Annotation-Aware Impact Analysis (v6.5)
```
analyzeImpact() → [check relatedDecisions] → getDecisions()
```
When `analyzeImpact` shows `relatedDecisions`, read them before making changes to understand the architectural context.

### Risk Assessment (v6.0)
```
getHotspots() → getOwnership() → summarizeDiff()
```

### CI/CD Integration (v6.1)
```
summarizePr() → getOwnershipDrift() → getHotspots()
```

### Background Refresh (v6.1)
```
refreshArchitecture({ async: true }) → getJobStatus() → [poll until complete]
```

### Cross-Repo Analysis (v6.2)
```
listFederations() → federationStatus() → federationSearchModules() → federationGetHotspots()
```

### Organization-Wide Review (v6.2)
```
federationSearchOwnership() → federationSearchDecisions() → federationSync()
```

### Daemon Monitoring (v6.2.1)
```
daemonStatus() → listSchedules() → listWebhooks() → webhookDeliveries()
```

### Scheduled Automation (v6.2.1)
```
listSchedules() → runSchedule() → listJobs() → getJobStatus()
```

### Contract Impact Analysis (v6.3)
```
listContracts() → analyzeContractImpact() → getContractDependencies() → getContractStats()
```

### Before Changing Shared API (v6.3)
```
listContracts() → analyzeContractImpact() → [contact owners] → federationSync()
```

### Dead Code Detection (v6.4)
```
getTelemetryStatus() → [verify coverage is medium+] → findDeadCodeCandidates() → justifySymbol()
```

### Understanding Actual Usage (v6.4)
```
searchSymbols() → getObservedUsage() → analyzeImpact({ includeTelemetry: true })
```

### Understand Why Code Exists (v6.5)
```
searchSymbols() → explainOrigin() → analyzeCoupling() → auditRisk()
```

### Find Co-Change Patterns (v6.5)
```
analyzeCoupling() → getHotspots() → getOwnership()
```

### LLM Context Generation (v6.5)
```
exportForLLM() → [paste to LLM for codebase understanding]
```

### Risk Audit & Quick Wins (v6.5)
```
auditRisk() → auditRisk({ quickWins: true }) → explainOrigin()
```

### Documentation Maintenance (v7.3)
```
indexDocs() → checkDocStaleness({ all: true }) → getDocsForSymbol() → getDocCoverage()
```

### Before Renaming a Symbol (v7.3)
```
searchSymbols() → getDocsForSymbol() → [rename symbol] → checkDocStaleness()
```

### Remote Federation Setup (v7.3)
```
federationAddRemote() → federationSyncRemote() → federationStatusRemote() → federationSearchSymbolsHybrid()
```

### Cross-Organization Search (v7.3)
```
federationListRemote() → federationSearchSymbolsHybrid({ servers: [...] }) → federationListAllRepos()
```

---

## Error Codes

| Code | Fix |
|------|-----|
| `SYMBOL_NOT_FOUND` | Use searchSymbols() first |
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

## v6.0 Architectural Memory Tools

### getOwnership

Query ownership for a path, module, or symbol.

**Budget:** Cheap

```json
{ "path": "internal/api/handler.go" }
// or
{ "moduleId": "internal/api" }
// or
{ "symbolId": "...", "includeHistory": true }
```

**Output:**
- `owners`: List of owners with scope (maintainer/reviewer/contributor)
- `source`: "codeowners" | "git-blame" | "declared"
- `suggestedReviewers`: Recommended PR reviewers
- `history`: Ownership changes over time (if `includeHistory: true`)

**Sources:** CODEOWNERS file (confidence: 1.0), git blame (confidence: 0.79)

---

### getModuleResponsibilities

Query what a module is responsible for.

**Budget:** Cheap

```json
{ "moduleId": "internal/query", "includeSymbols": true }
```

**Output per module:**
- `summary`: One-sentence description
- `capabilities`: What the module provides
- `keySymbols`: Important exports (if `includeSymbols: true`)
- `confidence`: How certain we are
- `source`: "declared" | "inferred" | "llm-generated"

---

### recordDecision

Create an Architectural Decision Record (ADR).

**Budget:** Cheap

```json
{
  "title": "Use SCIP for code indexing",
  "context": "We need fast, accurate symbol resolution...",
  "decision": "We will use SCIP indexes generated by scip-go...",
  "consequences": ["Requires index regeneration on code changes", "..."],
  "affectedModules": ["internal/backends/scip"],
  "alternatives": ["LSP-only approach", "Custom parser"],
  "status": "proposed"
}
```

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `title` | Yes | Short title for the decision |
| `context` | Yes | Background and forces driving the decision |
| `decision` | Yes | What was decided and why |
| `consequences` | No | List of consequences (positive and negative) |
| `affectedModules` | No | Module paths this decision applies to |
| `alternatives` | No | Other options that were considered |
| `status` | No | `proposed` (default), `accepted`, `deprecated`, `superseded` |
| `author` | No | Who made this decision |

**Output:**
- `id`: Assigned ADR ID (e.g., "ADR-001")
- `path`: File path to the ADR markdown file
- `status`: "created" | "updated"

**v6.5 Integration:** Once recorded, decisions automatically appear in:
- `explainSymbol` → `annotations.relatedDecisions` for symbols in affected modules
- `justifySymbol` → Influences verdict (prevents "remove-candidate" for intentional code)
- `analyzeImpact` → `relatedDecisions` when impacting modules with ADRs
- `getModuleOverview` → `relatedDecisions` for the module

---

### getDecisions

Query architectural decisions.

**Budget:** Cheap

```json
{ "moduleId": "internal/query", "status": ["accepted"], "search": "caching" }
```

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `id` | No | Get a specific ADR by ID (e.g., "ADR-001") |
| `moduleId` | No | Filter to ADRs affecting a specific module |
| `status` | No | Filter by status: `proposed`, `accepted`, `deprecated`, `superseded` |
| `search` | No | Full-text search in title and content |
| `limit` | No | Max results (default: 50) |

**Output:**
```json
{
  "decisions": [
    {
      "id": "ADR-001",
      "title": "Use Redis for caching",
      "status": "accepted",
      "affectedModules": ["internal/cache"],
      "filePath": "docs/decisions/adr-001-use-redis.md",
      "date": "2024-01-15",
      "author": "team-platform"
    }
  ],
  "totalCount": 1
}
```

---

### annotateModule

Add or update module metadata. Annotations are used by other tools for context.

**Budget:** Cheap

```json
{
  "moduleId": "internal/api",
  "responsibility": "HTTP API handlers and middleware",
  "capabilities": ["REST", "WebSocket", "Authentication"],
  "tags": ["core", "api"],
  "publicPaths": ["handler.go", "routes.go"],
  "internalPaths": ["helpers.go", "middleware.go"]
}
```

**Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `moduleId` | Yes | Module path (e.g., "internal/api") |
| `responsibility` | No | One-sentence description of the module's purpose |
| `capabilities` | No | List of capabilities this module provides |
| `tags` | No | Categorization tags (e.g., "core", "deprecated", "infrastructure") |
| `publicPaths` | No | Files that are part of the public API |
| `internalPaths` | No | Files that are internal implementation |

**Output:**
- `status`: "created" | "updated"
- `moduleId`: The module that was annotated
- `responsibility`: The set responsibility
- `capabilities`: The set capabilities
- `tags`: The set tags

**v6.5 Integration:** Once annotated, module metadata appears in:
- `explainSymbol` → `annotations.moduleAnnotations` with responsibility, capabilities, tags
- `getModuleOverview` → `annotations` field with full module metadata
- `getModuleResponsibilities` → Declared annotations override inferred ones with higher confidence

---

### refreshArchitecture

Rebuild the architectural model from sources.

**Budget:** Heavy (up to 30s)

```json
{ "scope": "all", "force": true, "dryRun": false }
```

**Scope options:**
- `all`: Refresh everything
- `modules`: Only module detection
- `ownership`: Only CODEOWNERS + git-blame
- `hotspots`: Only hotspot snapshots
- `responsibilities`: Only responsibility extraction

**Output:**
- `status`: "completed" | "skipped"
- `changes`: Count of updates per category
- `duration`: Time taken

---

### Enhanced getHotspots (v6.0)

Now includes historical trends and module-level aggregation.

**New fields in response:**
```json
{
  "hotspots": [{
    "targetId": "internal/query/engine.go",
    "score": 0.85,
    "trend": {
      "direction": "increasing",
      "velocity": 0.02,
      "projection30d": 0.91
    },
    "metrics": {
      "churnCommits30d": 12,
      "churnAuthors30d": 3,
      "complexityCyclomatic": 25
    }
  }]
}
```

---

## v6.1 New Tools

### getJobStatus

Query status and result of a background job.

**Budget:** Cheap

```json
{ "jobId": "job-abc123" }
```

**Output:**
- `id`: Job identifier
- `type`: Job type (e.g., "refresh-architecture")
- `status`: "queued" | "running" | "completed" | "failed" | "cancelled"
- `progress`: 0-100 percentage
- `result`: Job-specific result (when completed)
- `error`: Error message (when failed)

---

### listJobs

List jobs with optional filters.

**Budget:** Cheap

```json
{ "status": "running", "type": "refresh-architecture", "limit": 20 }
```

**Filters:**
- `status`: Filter by job status
- `type`: Filter by job type
- `limit`: Max results (default: 20)

---

### cancelJob

Cancel a queued or running job.

**Budget:** Cheap

```json
{ "jobId": "job-abc123" }
```

**Output:**
- `cancelled`: true if job was cancelled
- `status`: Final job status

---

### refreshArchitecture (Enhanced in v6.1)

Now supports async mode for long-running operations.

**Budget:** Heavy (sync) / Cheap (async)

```json
{ "scope": "all", "force": true, "async": true }
```

**New async fields:**
- `async`: Set to `true` to run in background
- Response includes `jobId` when async

**Usage pattern:**
```
1. refreshArchitecture({ async: true }) → { jobId: "..." }
2. getJobStatus({ jobId }) → { status: "running", progress: 50 }
3. getJobStatus({ jobId }) → { status: "completed", result: {...} }
```

---

### summarizePr

Analyze a pull request for risk, affected modules, and suggested reviewers.

**Budget:** Heavy

```json
{ "baseBranch": "main", "headBranch": "feature/my-feature" }
// or
{ "baseBranch": "main" }  // uses current branch as head
```

**Output:**
- `filesChanged`: Number of files modified
- `linesAdded` / `linesRemoved`: Change volume
- `modulesAffected`: List of affected module IDs
- `hotspotsTouched`: Hotspots in changed files
- `suggestedReviewers`: Recommended reviewers from ownership data
- `riskAssessment`: "low" | "medium" | "high"
- `riskFactors`: Reasons for the risk level

**Risk factors considered:**
- Hotspot files touched
- Number of modules affected
- Breaking API changes
- Missing test coverage

---

### getOwnershipDrift

Compare declared ownership (CODEOWNERS) vs actual ownership (git-blame).

**Budget:** Heavy

```json
{ "scope": "internal/api", "threshold": 0.3, "limit": 20 }
```

**Parameters:**
- `scope`: Module or path to analyze (optional, defaults to all)
- `threshold`: Minimum drift score to include (0.0-1.0, default: 0.3)
- `limit`: Max results (default: 20)

**Output per drifted file:**
- `path`: File path
- `declaredOwner`: Owner from CODEOWNERS
- `actualOwners`: Top contributors from git-blame
- `driftScore`: 0.0 (no drift) to 1.0 (complete drift)
- `recommendation`: Suggested action

**Use cases:**
- Audit CODEOWNERS accuracy
- Find stale ownership assignments
- Identify knowledge silos

---

## v6.2 Federation Tools

Federation enables cross-repository queries and unified visibility. See [[Federation]] for full documentation.

### listFederations

List all available federations.

**Budget:** Cheap

```json
{}
```

**Output:**
- `federations`: Array of federation names
- `count`: Total number of federations

---

### federationStatus

Get detailed status of a federation including repos, compatibility, and sync state.

**Budget:** Cheap

```json
{ "federation": "platform" }
```

**Output:**
- `name`: Federation name
- `description`: Federation description
- `createdAt`: Creation timestamp
- `repoCount`: Number of repos
- `repos`: Array of repo configs
- `compatibility`: Compatible vs incompatible repo counts

---

### federationRepos

List repositories in a federation with paths, tags, and optional compatibility status.

**Budget:** Cheap

```json
{ "federation": "platform", "includeCompatibility": true }
```

**Output:**
- `repos`: Array of repo configs with UUID, ID, path, tags
- `count`: Total repos
- `compatibility`: Optional schema compatibility checks

---

### federationSearchModules

Search for modules across all repositories in a federation.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "query": "authentication",
  "repos": ["api", "auth"],
  "tags": ["security"],
  "limit": 20
}
```

**Parameters:**
- `federation`: Federation name (required)
- `query`: FTS search query
- `repos`: Optional repo ID filter
- `tags`: Optional tag filter
- `limit`: Max results (default: 50)

**Output:**
- `modules`: Array of module results with repoId, moduleId, name, responsibility, owner
- `total`: Result count
- `staleness`: Federation-wide staleness info

---

### federationSearchOwnership

Search for ownership patterns across all repositories.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "path": "**/api/**",
  "repos": ["api", "web"],
  "limit": 50
}
```

**Parameters:**
- `federation`: Federation name (required)
- `path`: Glob pattern to match
- `repos`: Optional repo ID filter
- `limit`: Max results (default: 50)

**Output:**
- `matches`: Array of ownership matches with pattern, owners, scope, source, confidence
- `total`: Result count
- `staleness`: Federation-wide staleness info

---

### federationGetHotspots

Get merged hotspots across all repositories in the federation.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "repos": ["api"],
  "top": 20,
  "minScore": 0.3
}
```

**Parameters:**
- `federation`: Federation name (required)
- `repos`: Optional repo ID filter
- `top`: Number of top hotspots (default: 20)
- `minScore`: Minimum score threshold (default: 0.3)

**Output:**
- `hotspots`: Array of hotspots with repoId, targetId, score, churn, complexity, coupling
- `total`: Result count
- `staleness`: Federation-wide staleness info

---

### federationSearchDecisions

Search for architectural decisions (ADRs) across all repositories.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "query": "database",
  "status": ["accepted"],
  "repos": ["api"],
  "module": "persistence",
  "limit": 50
}
```

**Parameters:**
- `federation`: Federation name (required)
- `query`: FTS search query
- `status`: Status filter (proposed, accepted, deprecated, superseded)
- `repos`: Optional repo ID filter
- `module`: Filter by affected module
- `limit`: Max results (default: 50)

**Output:**
- `decisions`: Array of decisions with repoId, decisionId, title, status, affectedModules
- `total`: Result count
- `staleness`: Federation-wide staleness info

---

### federationSync

Sync federation index from repository data.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "force": true,
  "dryRun": false,
  "repos": ["api"]
}
```

**Parameters:**
- `federation`: Federation name (required)
- `force`: Force sync even if data is fresh
- `dryRun`: Preview what would be synced
- `repos`: Optional specific repos to sync (default: all)

**Output:**
- `results`: Per-repo sync results with modulesSynced, ownershipSynced, hotspotsSynced, decisionsSynced
- `summary`: Overall success/failed/skipped counts

---

## v6.2.1 Daemon Mode Tools

The daemon provides an always-on service for continuous code intelligence. See [[Daemon Mode]] for full documentation.

### daemonStatus

Get daemon health and statistics.

**Budget:** Cheap

```json
{}
```

**Output:**
- `running`: Whether daemon is running
- `pid`: Process ID (when running)
- `logFile`: Path to log file
- `dbFile`: Path to database file
- `pidFile`: Path to PID file
- `daemonDir`: Daemon storage directory
- `hint`: Suggested CLI commands

---

### listSchedules

List scheduled tasks with optional filtering.

**Budget:** Cheap

```json
{ "taskType": "refresh", "enabled": true, "limit": 20 }
```

**Parameters:**
- `taskType`: Filter by task type (refresh, federation_sync, cleanup, health_check)
- `enabled`: Filter by enabled state
- `limit`: Max results (default: 20)

**Output:**
- `schedules`: Array of schedule objects with id, taskType, target, schedule, enabled, nextRun, lastRun
- `totalCount`: Total number of schedules

---

### runSchedule

Run a scheduled task immediately.

**Budget:** Cheap

```json
{ "scheduleId": "schedule-abc123" }
```

**Output:**
- `success`: Whether the trigger succeeded
- `scheduleId`: The triggered schedule ID
- `message`: Status message

---

### listWebhooks

List configured webhooks.

**Budget:** Cheap

```json
{}
```

**Output:**
- `webhooks`: Array of webhook summaries with id, url, events, enabled, deliveriesTotal, deliveriesSuccessful
- `totalCount`: Total number of webhooks

---

### testWebhook

Send a test event to a webhook.

**Budget:** Cheap

```json
{ "webhookId": "webhook-abc123" }
```

**Output:**
- `success`: Whether the test was queued
- `webhookId`: The tested webhook ID
- `message`: Status message

---

### webhookDeliveries

Get delivery history for a webhook.

**Budget:** Cheap

```json
{ "webhookId": "webhook-abc123", "status": "failed", "limit": 20 }
```

**Parameters:**
- `webhookId`: Webhook ID (required)
- `status`: Filter by status (queued, pending, delivered, failed, dead)
- `limit`: Max results (default: 20)

**Output:**
- `deliveries`: Array of delivery objects with id, eventType, status, attempts, lastAttemptAt, lastError
- `totalCount`: Total number of deliveries

---

## v6.2.2 Tree-sitter Complexity Tool

### getFileComplexity

Get code complexity metrics for a source file using tree-sitter parsing.

**Budget:** Cheap

```json
{
  "filePath": "internal/query/engine.go",
  "includeFunctions": true,
  "limit": 20,
  "sortBy": "cyclomatic"
}
```

**Parameters:**
- `filePath`: Path to the source file (required)
- `includeFunctions`: Include per-function breakdown (default: true)
- `limit`: Maximum functions to return (default: 20)
- `sortBy`: Sort by "cyclomatic", "cognitive", or "lines" (default: "cyclomatic")

**Output:**
- `filePath`: Analyzed file path
- `language`: Detected language
- `aggregate`:
  - `totalCyclomatic`: Sum of all function cyclomatic complexity
  - `totalCognitive`: Sum of all function cognitive complexity
  - `averageCyclomatic`: Average per function
  - `averageCognitive`: Average per function
  - `maxCyclomatic`: Highest cyclomatic in file
  - `maxCognitive`: Highest cognitive in file
  - `functionCount`: Number of functions
  - `lineCount`: Total lines
- `functions`: Array of function metrics (sorted by `sortBy`)
  - `name`: Function name
  - `line`: Start line
  - `endLine`: End line
  - `cyclomatic`: Cyclomatic complexity
  - `cognitive`: Cognitive complexity
  - `lines`: Lines of code
  - `parameters`: Parameter count

**Supported Languages:**
Go, JavaScript, TypeScript, Python, Rust, Java, Kotlin

**Complexity Types:**
- **Cyclomatic** — Decision points count (if, for, while, switch, &&, ||)
- **Cognitive** — Nesting-weighted complexity for maintainability assessment

**Integration:** Complexity metrics feed into `getHotspots` risk scoring.

---

## v6.3 Contract-Aware Impact Analysis Tools

Contract analysis enables cross-repo intelligence through explicit API boundaries. See [[Federation]] for full documentation.

### listContracts

List API contracts (protobuf, OpenAPI) in a federation.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "repoId": "api",
  "contractType": "proto",
  "visibility": "public"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `repoId`: Filter to contracts from this repo
- `contractType`: Filter by type (proto, openapi)
- `visibility`: Filter by visibility (public, internal, unknown)

**Output:**
- `contracts`: Array of contracts with repoId, path, contractType, visibility, confidence
- `totalCount`: Total number of contracts

---

### analyzeContractImpact

Analyze the impact of changing an API contract.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "repoId": "api",
  "path": "proto/api/v1/user.proto",
  "includeHeuristic": false,
  "includeTransitive": true,
  "maxDepth": 3
}
```

**Parameters:**
- `federation`: Federation name (required)
- `repoId`: Repository containing the contract (required)
- `path`: Path to the contract file (required)
- `includeHeuristic`: Include tier 3 edges (default: false)
- `includeTransitive`: Include transitive consumers (default: true)
- `maxDepth`: Max depth for transitive analysis (default: 3)

**Output:**
- `contract`: Contract details (repoId, path, type, visibility)
- `directConsumers`: Repos that directly use this contract
  - `repoId`, `tier`, `evidenceType`, `confidence`, `consumerPaths`
- `transitiveConsumers`: Repos reached through imports
  - `repoId`, `viaContract`, `depth`
- `summary`:
  - `directRepoCount`: Number of direct consumers
  - `transitiveRepoCount`: Number of transitive consumers
  - `riskLevel`: "low" | "medium" | "high"
  - `riskFactors`: Array of risk reasons
- `ownership`:
  - `approvalRequired`: Owners who should approve changes

**Risk Levels:**
- **Low**: ≤2 direct consumers, internal visibility
- **Medium**: 3-5 direct consumers
- **High**: >5 direct consumers, public visibility, has services

---

### getContractDependencies

Get contract dependencies for a repository.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "repoId": "api",
  "direction": "both",
  "includeHeuristic": false
}
```

**Parameters:**
- `federation`: Federation name (required)
- `repoId`: Repository to analyze (required)
- `direction`: "dependencies", "consumers", or "both" (default: "both")
- `includeHeuristic`: Include tier 3 edges (default: false)

**Output:**
- `dependencies`: Contracts this repo depends on
  - `contract`: Contract details
  - `tier`: Evidence tier
  - `confidence`: Confidence score
- `consumers`: Repos consuming this repo's contracts
  - `contract`: Contract details
  - `consumerRepo`: Consumer details with tier and confidence

---

### suppressContractEdge

Suppress a false positive contract dependency edge.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "edgeId": 123,
  "reason": "Not actually used - legacy import"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `edgeId`: Edge ID to suppress (required)
- `reason`: Reason for suppression

**Output:**
- `success`: Whether suppression succeeded
- `edgeId`: The suppressed edge ID

---

### verifyContractEdge

Verify a contract edge, increasing confidence.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "edgeId": 123
}
```

**Parameters:**
- `federation`: Federation name (required)
- `edgeId`: Edge ID to verify (required)

**Output:**
- `success`: Whether verification succeeded
- `edgeId`: The verified edge ID

---

### getContractStats

Get contract statistics for a federation.

**Budget:** Cheap

```json
{
  "federation": "platform"
}
```

**Parameters:**
- `federation`: Federation name (required)

**Output:**
- `totalContracts`: Total number of contracts
- `publicContracts`: Public contracts count
- `internalContracts`: Internal contracts count
- `byType`: Breakdown by contract type (proto, openapi)
- `totalEdges`: Total dependency edges
- `declaredEdges`: Tier 1 edge count
- `derivedEdges`: Tier 2 edge count

---

## v6.4 Runtime Telemetry Tools

Telemetry tools enable confident answers to "is this code actually used?" by integrating runtime observability data.

### getTelemetryStatus

Get telemetry coverage metrics and sync status.

**Budget:** Cheap

```json
{}
```

**Output:**
- `enabled`: Whether telemetry is enabled
- `lastSync`: Last successful sync timestamp
- `coverage`:
  - `attribute`: % of events with file_path, namespace, line_number
  - `match`: % of events matched to symbols (exact + strong)
  - `service`: % of repos with telemetry data
  - `overall`: Combined coverage score
  - `level`: "high" (≥0.8), "medium" (≥0.6), "low" (≥0.4), "insufficient" (<0.4)
- `unmappedServices`: Services that couldn't be mapped to repos
- `warnings`: Coverage warnings and recommendations

---

### getObservedUsage

Get runtime observed usage for a symbol.

**Budget:** Cheap

```json
{
  "symbolId": "ckb:repo:sym:abc123",
  "period": "90d",
  "includeCallers": true
}
```

**Parameters:**
- `symbolId`: Symbol to query (required)
- `period`: Time period - "7d", "30d", "90d", or "all" (default: "90d")
- `includeCallers`: Include caller service breakdown (default: false)

**Output:**
- `symbolId`: Queried symbol
- `callCount`: Total calls in period
- `errorCount`: Errors in period
- `matchQuality`: "exact" | "strong" | "weak"
- `matchConfidence`: Confidence score (0.60-0.95)
- `trend`: "increasing" | "stable" | "decreasing"
- `callers`: Caller breakdown (if includeCallers: true)
  - `service`: Calling service name
  - `callCount`: Calls from this service
  - `lastSeen`: Last call timestamp

**Match Quality Levels:**
| Quality | Confidence | Criteria |
|---------|------------|----------|
| Exact | 0.95 | file_path + function_name + line_number |
| Strong | 0.85 | file_path + function_name |
| Weak | 0.60 | namespace + function_name (no file) |

---

### findDeadCodeCandidates

Find symbols that may be dead code based on observed runtime telemetry.

**Budget:** Heavy

```json
{
  "repoId": "my-repo",
  "minConfidence": 0.7,
  "limit": 100
}
```

**Parameters:**
- `repoId`: Repository to analyze (optional, defaults to current repo)
- `minConfidence`: Minimum confidence threshold 0-1 (default: 0.7)
- `limit`: Max candidates to return (default: 100)

**Output:**
- `candidates`: Array of dead code candidates
  - `symbolId`: Symbol identifier
  - `name`: Symbol name
  - `filePath`: File location
  - `staticRefs`: Static reference count
  - `observedCalls`: Runtime call count (always 0 for candidates)
  - `matchQuality`: How symbol was matched
  - `confidence`: Confidence score (capped at 0.90)
  - `reasons`: Factors affecting confidence
- `summary`:
  - `totalAnalyzed`: Symbols analyzed
  - `candidateCount`: Dead code candidates found
  - `coverageLevel`: Telemetry coverage level
  - `observationDays`: Days of telemetry data
- `coverage`: Coverage details
- `limitations`: Analysis limitations

**Confidence Factors:**
- Base: exact (0.90), strong (0.80)
- Coverage adjustment: medium (-0.05), low (N/A - disabled)
- High static refs: -0.05
- Short observation: -0.10 (< 90 days)
- Sampling detected: -0.15

**Requirements:**
- Coverage level must be "medium" or higher
- Only exact/strong matches are considered
- Minimum observation period applies

**Exclusions (configurable):**
- Test files (`**/test/**`)
- Migrations (`**/migrations/**`)
- Functions matching patterns (`*Migration*`, `Test*`, `*Scheduled*`)

---

### Enhanced analyzeImpact (v6.4)

The `analyzeImpact` tool now accepts an optional `includeTelemetry` parameter.

**Additional Parameters:**
- `includeTelemetry`: Include observed callers in analysis (default: true)
- `telemetryPeriod`: Time period for telemetry data - "7d", "30d", "90d", or "all" (default: "90d")

**Additional Output (when telemetry enabled and coverage is medium+):**
- `observedImpact`:
  - `observedCallers`: Services that call this symbol
    - `service`: Service name
    - `repoId`: Mapped repository
    - `callCount`: Call volume
    - `lastSeen`: Last call timestamp
  - `comparison`:
    - `staticOnly`: Consumers found only via static analysis
    - `observedOnly`: Callers found only via telemetry
    - `both`: Present in both static and observed
  - `coverageContext`: Coverage level and warnings

---

### Enhanced getHotspots (v6.4)

The `getHotspots` tool now includes observed usage data when telemetry is enabled.

**Additional Output:**
- `hotspots[].observedUsage` (when telemetry enabled):
  - `callCount90d`: Calls in last 90 days
  - `trend`: "increasing" | "stable" | "decreasing"
  - `matchQuality`: "exact" | "strong" | "weak" | "unmatched"

The hotspot scoring formula now includes a usage weight (0.20) when telemetry data is available.

---

## v6.5 Developer Intelligence Tools

Developer Intelligence tools help understand *why* code exists, not just *what* it does. They combine git history, co-change patterns, and multi-signal risk analysis.

### explainOrigin

Explain why code exists with full context: who wrote it, when, why, and what might be concerning.

**Budget:** Cheap

```json
{
  "symbol": "internal/query/engine.go:42",
  "includeUsage": true,
  "includeCoChange": true,
  "historyLimit": 10
}
```

**Parameters:**
- `symbol`: File path, file:line, or symbol name (required)
- `includeUsage`: Include usage analysis (default: true)
- `includeCoChange`: Include co-change data (default: true)
- `historyLimit`: Max history entries (default: 10)

**Output:**
- `origin`:
  - `commitSha`: Introducing commit
  - `author`: Original author
  - `date`: Creation date
  - `commitMessage`: Why it was added
  - `prNumber` / `issueNumber`: Linked references
- `evolution`:
  - `totalCommits`: Times modified
  - `contributors`: Unique contributors
  - `lastModified`: Most recent change
  - `timeline`: Significant changes
- `usage`:
  - `staticRefs`: Reference count
  - `observedCalls`: Runtime calls (if telemetry enabled)
  - `importance`: "low" | "medium" | "high" | "critical"
- `coChanges`:
  - Array of files that frequently change together
  - `file`, `correlation`, `coCommits`
- `warnings`:
  - `type`: "temporary_code" | "bus_factor" | "high_coupling" | "stale" | "complex"
  - `message`: Human-readable description
  - `severity`: "info" | "warning" | "critical"
- `references`:
  - `issues`: Linked GitHub issues
  - `prs`: Linked pull requests
  - `jiraTickets`: Linked JIRA tickets

**Warning Types:**
| Type | Trigger |
|------|---------|
| `temporary_code` | Contains TODO, FIXME, HACK, XXX |
| `bus_factor` | Only 1 contributor |
| `high_coupling` | ≥5 files with correlation >0.7 |
| `stale` | Not touched in 12+ months |
| `complex` | Cyclomatic complexity >20 |

---

### analyzeCoupling

Find files and symbols that historically change together (temporal coupling).

**Budget:** Heavy

```json
{
  "target": "internal/query/engine.go",
  "minCorrelation": 0.3,
  "windowDays": 365,
  "limit": 20
}
```

**Parameters:**
- `target`: File or symbol to analyze (required)
- `minCorrelation`: Minimum correlation threshold (default: 0.3)
- `windowDays`: Time window in days (default: 365)
- `limit`: Max results (default: 20)

**Output:**
- `target`: Analyzed file/symbol
- `coupledFiles`: Array of coupled files
  - `file`: File path
  - `correlation`: Correlation score (0-1)
  - `coCommits`: Number of commits together
  - `lastCoChange`: Last time they changed together
  - `authors`: Shared authors
- `summary`:
  - `totalFiles`: Files above threshold
  - `strongCoupling`: Files with correlation >0.7
  - `moderateCoupling`: Files with 0.5-0.7
  - `weakCoupling`: Files with 0.3-0.5
- `insights`:
  - Recommendations based on coupling patterns
  - Example: "Consider extracting shared logic from X and Y"

**Use Cases:**
- Find hidden dependencies
- Identify refactoring targets
- Understand implicit contracts
- Plan code reviews (suggest reviewing coupled files)

---

### exportForLLM

Export codebase structure in LLM-friendly format with importance ranking.

**Budget:** Heavy

```json
{
  "includeUsage": true,
  "includeOwnership": true,
  "includeContracts": true,
  "includeComplexity": true,
  "minComplexity": 10,
  "minCalls": 100,
  "maxSymbols": 500
}
```

**Parameters:**
- `includeUsage`: Include call counts (default: true)
- `includeOwnership`: Include owners (default: true)
- `includeContracts`: Include contract info (default: true)
- `includeComplexity`: Include complexity metrics (default: true)
- `minComplexity`: Skip symbols below this complexity (default: 0)
- `minCalls`: Skip symbols below this call count (default: 0)
- `maxSymbols`: Maximum symbols to include (default: unlimited)

**Output:**
- `text`: Formatted text output for LLM consumption
- `metadata`:
  - `repo`: Repository name
  - `generated`: Generation timestamp
  - `symbolCount`: Total symbols exported
  - `fileCount`: Total files
  - `moduleCount`: Total modules

**Text Format:**
```
# Codebase: my-project
# Generated: 2025-12-18T10:00:00Z
# Symbols: 150 | Files: 45 | Modules: 8

## internal/api/ (owner: @api-team)

  ! handler.go
      $ Server                  c=5  calls=10k/day ★★★
      # HandleRequest()         c=12 calls=8k/day  ★★★
      # ValidateInput()         c=8  calls=8k/day  ★★

  ! middleware.go
      # AuthMiddleware()        c=15 calls=10k/day ★★★  contract:auth.proto

---
Legend:
  !  = file
  $  = class/struct
  #  = function/method
  c  = complexity (cyclomatic)
  ★  = importance (usage × complexity)
  contract: = exposes or consumes a contract
```

**Importance Ranking:**
| Level | Stars | Criteria |
|-------|-------|----------|
| Critical | ★★★ | High usage + high complexity |
| High | ★★ | High usage OR high complexity |
| Medium | ★ | Moderate usage and complexity |
| Low | (none) | Low usage and complexity |

---

### auditRisk

Find risky code based on multiple weighted signals.

**Budget:** Heavy

```json
{
  "minScore": 40,
  "limit": 50,
  "factor": "complexity",
  "quickWins": false
}
```

**Parameters:**
- `minScore`: Minimum risk score to include (default: 40)
- `limit`: Max results (default: 50)
- `factor`: Focus on specific factor (optional)
- `quickWins`: Return only high-impact, low-effort targets (default: false)

**Output:**
- `risks`: Array of risky items
  - `target`: File or symbol path
  - `score`: Risk score (0-100)
  - `factors`: Individual factor scores
    - `complexity`: 0-100 (weight: 20%)
    - `testCoverage`: 0-100 inverted (weight: 20%)
    - `busFactor`: 0-100 (weight: 15%)
    - `securitySensitive`: 0-100 (weight: 15%)
    - `staleness`: 0-100 (weight: 10%)
    - `errorRate`: 0-100 (weight: 10%)
    - `coupling`: 0-100 (weight: 5%)
    - `churn`: 0-100 (weight: 5%)
  - `topFactors`: Top 3 contributing factors
  - `suggestions`: Remediation suggestions
- `summary`:
  - `totalAnalyzed`: Files/symbols analyzed
  - `highRisk`: Count with score ≥70
  - `mediumRisk`: Count with score 40-70
  - `factorDistribution`: Breakdown by dominant factor
- `quickWins`: (when `quickWins: true`)
  - Items with high risk but low effort to fix
  - Ranked by impact/effort ratio

**Risk Factor Weights:**
| Factor | Weight | Description |
|--------|--------|-------------|
| Complexity | 20% | Cyclomatic/cognitive complexity |
| Test Coverage | 20% | Lack of test coverage |
| Bus Factor | 15% | Single-author code |
| Security | 15% | Handles auth, crypto, PII |
| Staleness | 10% | Not touched in 6+ months |
| Error Rate | 10% | Runtime error frequency |
| Coupling | 5% | High co-change coupling |
| Churn | 5% | Frequent modifications |

**Quick Wins Criteria:**
- High risk score (≥60)
- Low complexity (easy to fix)
- High usage (high impact)
- Clear owner (someone to assign)

---

## v7.3 Doc-Symbol Linking Tools

Doc-symbol linking bridges documentation and code by automatically detecting symbol references in markdown files.

### indexDocs

Scan and index documentation for symbol references.

**Budget:** Heavy

```json
{
  "force": false
}
```

**Parameters:**
- `force`: Re-index all docs even if unchanged (default: false)

**Output:**
- `indexed`: Number of documents indexed
- `references`: Total symbol references found
- `resolved`: References successfully resolved to symbols
- `duration`: Indexing duration

---

### getDocsForSymbol

Find documentation that references a symbol.

**Budget:** Cheap

```json
{
  "symbol": "Engine.Start",
  "limit": 10
}
```

**Parameters:**
- `symbol`: Symbol name or ID to search for (required)
- `limit`: Max results (default: 10)

**Output:**
- `docs`: Array of documents referencing the symbol
  - `path`: Document path
  - `line`: Line number of reference
  - `context`: Surrounding text
  - `detection`: How it was detected (backtick, directive, fence)
  - `confidence`: Resolution confidence

---

### getSymbolsInDoc

List all symbol references found in a documentation file.

**Budget:** Cheap

```json
{
  "path": "README.md"
}
```

**Parameters:**
- `path`: Path to the documentation file (required)

**Output:**
- `symbols`: Array of symbol references
  - `rawText`: Original text in document
  - `line`: Line number
  - `symbolId`: Resolved symbol ID (if resolved)
  - `status`: "exact" | "suffix" | "ambiguous" | "missing"
  - `confidence`: Resolution confidence
  - `detection`: Detection method

---

### getDocsForModule

Find documents linked to a module via `<!-- ckb:module -->` directives.

**Budget:** Cheap

```json
{
  "moduleId": "internal/query"
}
```

**Parameters:**
- `moduleId`: Module ID (directory path) to find docs for (required)

**Output:**
- `docs`: Array of documents linked to the module
  - `path`: Document path
  - `line`: Line number of directive

---

### checkDocStaleness

Check documentation for stale symbol references.

**Budget:** Heavy

```json
{
  "path": "README.md"
}
```

Or check all documents:

```json
{
  "all": true
}
```

**Parameters:**
- `path`: Path to check (optional)
- `all`: Check all indexed documentation (default: false)

**Output:**
- `reports`: Array of staleness reports
  - `docPath`: Document path
  - `stale`: Array of stale references
    - `rawText`: Original text in document
    - `line`: Line number
    - `reason`: "missing_symbol" | "ambiguous_symbol" | "index_incomplete" | "symbol_renamed"
    - `message`: Human-readable description
    - `suggestions`: Alternative symbol names (for ambiguous)
    - `newSymbolId`: New symbol ID (for renamed symbols)
- `totalStale`: Total stale references count

**Staleness Reasons:**
| Reason | Description |
|--------|-------------|
| `missing_symbol` | Symbol no longer exists in codebase |
| `ambiguous_symbol` | Reference matches multiple symbols |
| `index_incomplete` | Language not indexed at current tier |
| `symbol_renamed` | Symbol was renamed (alias chain detected) |

---

### getDocCoverage

Get documentation coverage statistics.

**Budget:** Heavy

```json
{
  "exportedOnly": false,
  "topN": 10
}
```

**Parameters:**
- `exportedOnly`: Only count exported/public symbols (default: false)
- `topN`: Number of top undocumented symbols to return (default: 10)

**Output:**
- `coverage`:
  - `totalSymbols`: Total symbols in codebase
  - `documentedSymbols`: Symbols with at least one doc reference
  - `percentage`: Coverage percentage (0-100)
- `topUndocumented`: Most important undocumented symbols
  - `symbolId`: Symbol identifier
  - `name`: Symbol name
  - `kind`: Symbol kind (function, class, etc.)
  - `centrality`: Importance score based on references
- `byModule`: Coverage breakdown by module

**CI Integration:**

```bash
# Fail if coverage drops below threshold
ckb docs coverage --fail-under=80
```

Exit codes:
- `0`: Coverage meets threshold
- `1`: Coverage below threshold

---

## v7.3 Remote Federation Tools

Remote federation enables querying remote CKB index servers alongside local repositories. This transforms federation from local-only aggregation to a distributed code intelligence network.

### federationAddRemote

Add a remote CKB index server to a federation.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "name": "prod",
  "url": "https://ckb.company.com",
  "token": "${CKB_PROD_TOKEN}",
  "cacheTtl": "1h",
  "timeout": "30s"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `name`: Unique server name (required)
- `url`: Server URL - https:// or http:// (required)
- `token`: Auth token - supports `${VAR}` expansion (optional)
- `cacheTtl`: Cache TTL duration (default: "1h")
- `timeout`: Request timeout (default: "30s")

**Output:**
- `name`: Server name
- `url`: Server URL
- `cacheTtl`: Cache TTL
- `timeout`: Request timeout
- `enabled`: Whether server is enabled
- `message`: Success message

---

### federationRemoveRemote

Remove a remote server from a federation.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "name": "staging"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `name`: Server name to remove (required)

**Output:**
- `name`: Removed server name
- `message`: Success message

---

### federationListRemote

List remote servers in a federation.

**Budget:** Cheap

```json
{
  "federation": "platform"
}
```

**Parameters:**
- `federation`: Federation name (required)

**Output:**
- `servers`: Array of server configs
  - `name`: Server name
  - `url`: Server URL
  - `cacheTtl`: Cache TTL
  - `timeout`: Request timeout
  - `enabled`: Whether server is enabled
  - `addedAt`: When server was added
  - `lastSyncedAt`: Last successful sync
  - `lastError`: Last error message
- `count`: Total server count

---

### federationSyncRemote

Sync metadata from remote server(s).

**Budget:** Heavy

```json
{
  "federation": "platform",
  "name": "prod"
}
```

Or sync all servers:

```json
{
  "federation": "platform"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `name`: Specific server to sync (optional - syncs all if omitted)

**Output (specific server):**
- `server`: Server name
- `repoCount`: Number of repos synced
- `message`: Success message

**Output (all servers):**
- `total`: Total servers
- `success`: Successful syncs
- `failed`: Failed syncs
- `errors`: Array of error details
- `message`: Summary message

---

### federationStatusRemote

Get status of a remote server including connectivity check.

**Budget:** Cheap

```json
{
  "federation": "platform",
  "name": "prod"
}
```

**Parameters:**
- `federation`: Federation name (required)
- `name`: Server name (required)

**Output:**
- `name`: Server name
- `url`: Server URL
- `enabled`: Whether server is enabled
- `online`: Whether server is reachable
- `latency`: Response latency
- `pingError`: Error message if offline
- `lastSyncedAt`: Last successful sync
- `lastError`: Last error message
- `cachedRepoCount`: Number of cached repos

---

### federationSearchSymbolsHybrid

Search symbols across local federation repositories AND remote servers.

**Budget:** Heavy

```json
{
  "federation": "platform",
  "query": "Handler",
  "limit": 100,
  "language": "go",
  "kind": "function",
  "servers": ["prod", "staging"]
}
```

**Parameters:**
- `federation`: Federation name (required)
- `query`: Search query (required)
- `limit`: Max results (default: 100)
- `language`: Filter by language (optional)
- `kind`: Filter by symbol kind (optional)
- `servers`: Specific remote servers to query (optional - queries all if omitted)

**Output:**
- `results`: Array of symbol results
  - `symbol`: Symbol details
  - `source`: "local" or remote server name
  - `repoId`: Repository ID
  - `serverUrl`: Server URL (empty for local)
- `sources`: Which servers responded
  - `name`: Source name
  - `latency`: Response time
  - `resultCount`: Results from this source
- `errors`: Which servers failed
  - `source`: Server name
  - `message`: Error message
- `totalResults`: Total result count
- `truncated`: Whether results were truncated

**Source Attribution:**

Results include source attribution showing where each result came from:
- `"local"` - From local federation repositories
- Server name (e.g., `"prod"`) - From remote server

---

### federationListAllRepos

List repositories from both local federation and remote servers.

**Budget:** Cheap

```json
{
  "federation": "platform"
}
```

**Parameters:**
- `federation`: Federation name (required)

**Output:**
- `local`: Local repository info
  - `repos`: Array of local repos
  - `count`: Local repo count
- `remote`: Remote repository info
  - `servers`: Array of server details
    - `name`: Server name
    - `repos`: Array of remote repos
    - `count`: Repo count for this server
  - `totalCount`: Total remote repos
- `totalCount`: Grand total (local + remote)

---

### Remote Federation Workflows

**Add and sync a remote server:**
```
federationAddRemote({ federation: "platform", name: "prod", url: "..." })
  → federationSyncRemote({ federation: "platform", name: "prod" })
  → federationSearchSymbolsHybrid({ federation: "platform", query: "..." })
```

**Monitor remote server health:**
```
federationListRemote({ federation: "platform" })
  → federationStatusRemote({ federation: "platform", name: "prod" })
```

**Cross-organization code search:**
```
federationSearchSymbolsHybrid({ federation: "org", query: "Auth", servers: ["team-a", "team-b"] })
```

---

## v7.3 Multi-Repo Management Tools

Multi-repo management enables quick context switching between multiple repositories in MCP sessions. Unlike federation (which queries across repos), this feature lets you focus on one repo at a time with easy switching.

### listRepos

List all registered repositories with their state and active status.

**Budget:** Cheap

```json
{}
```

**Output:**
- `repos`: Array of registered repositories
  - `name`: Repository alias
  - `path`: Absolute filesystem path
  - `state`: Current state (`valid`, `uninitialized`, `missing`)
  - `active`: Whether this is the currently active repo
  - `default`: Whether this is the default repo
  - `loaded`: Whether engine is currently loaded in memory
  - `addedAt`: When repo was registered
  - `lastUsedAt`: When repo was last accessed
- `count`: Total number of registered repos
- `activeRepo`: Name of currently active repo (if any)

**States:**
- `valid`: Path exists and `.ckb/` is initialized
- `uninitialized`: Path exists but `.ckb/` is missing
- `missing`: Path no longer exists

---

### switchRepo

Switch to a different repository by name.

**Budget:** Cheap

```json
{
  "name": "myproject"
}
```

**Parameters:**
- `name`: Name of the registered repository to switch to (required)

**Output:**
- `success`: Whether switch succeeded
- `name`: Repository name
- `path`: Repository path
- `state`: Repository state
- `activeRepo`: Current active repo name

**Errors:**
- Repo not found in registry
- Path does not exist (`missing` state)
- Repo not initialized (`uninitialized` state) — returns actionable fix

**Engine Lifecycle:**
- Max 5 engines in memory at once
- LRU eviction when switching to a 6th repo
- Active repo is never evicted
- Each engine loads its own `.ckb/config.json`

---

### getActiveRepo

Get information about the currently active repository.

**Budget:** Cheap

```json
{}
```

**Output (active repo):**
- `name`: Repository name
- `path`: Repository path
- `state`: Current state

**Output (no active repo):**
- `name`: null
- `state`: "none"
- `error`: Actionable message

**Legacy mode (single-repo):**
- `mode`: "legacy"
- `path`: Repository path
- `state`: "valid"

---

### Multi-Repo Workflows

**Setup and switch:**
```bash
# CLI: Register repos
ckb repo add frontend /path/to/frontend
ckb repo add backend /path/to/backend
ckb repo default frontend

# MCP: Switch context
listRepos()
  → switchRepo({ name: "backend" })
  → searchSymbols({ query: "Auth" })
```

**Start MCP with specific repo:**
```bash
ckb mcp --repo backend
```

**Scripting:**
```bash
# Get current repo name
REPO=$(ckb repo which | cut -f1)

# Check all repos are valid
ckb repo check --json | jq '.missing'
```

---

## Implementation Status

### v5.1 ✓
`searchSymbols`, `getSymbol`, `findReferences`, `explainSymbol`, `justifySymbol`, `getCallGraph`, `getModuleOverview`, `analyzeImpact`, `getStatus`, `doctor`

### v5.2 ✓ (Complete)
All v5.2 tools are now implemented:

**Phase 1:** `explainFile`, `traceUsage`, `listEntrypoints`

**Phase 2:** `summarizeDiff`

**Phase 3:** `getHotspots`, `getArchitecture`

**Phase 4:** `explainPath`, `listKeyConcepts`, `recentlyRelevant`

### v6.0 ✓ (Complete - Architectural Memory)
All v6.0 tools are implemented:

**Phase 1:** `getArchitecture` (enhanced), `refreshArchitecture`

**Phase 2:** `getOwnership`

**Phase 3:** `getHotspots` (enhanced with trends), `getModuleResponsibilities`

**Phase 4:** `recordDecision`, `getDecisions`, `annotateModule`

### v6.1 ✓ (Complete - Production Ready)
All v6.1 tools are implemented:

**Background Jobs:** `getJobStatus`, `listJobs`, `cancelJob`

**Async Operations:** `refreshArchitecture` now supports `async: true` mode

**CI/CD Integration:** `summarizePr`, `getOwnershipDrift`

### v6.2 ✓ (Complete - Federation)
All v6.2 tools are implemented:

**Federation Management:** `listFederations`, `federationStatus`, `federationRepos`, `federationSync`

**Cross-Repo Queries:** `federationSearchModules`, `federationSearchOwnership`, `federationGetHotspots`, `federationSearchDecisions`

### v6.2.1 ✓ (Complete - Daemon Mode)
All v6.2.1 tools are implemented:

**Daemon Status:** `daemonStatus`

**Scheduler:** `listSchedules`, `runSchedule`

**Webhooks:** `listWebhooks`, `testWebhook`, `webhookDeliveries`

### v6.2.2 ✓ (Complete - Tree-sitter Complexity)
Language-agnostic complexity metrics via `getFileComplexity` tool:

**Supported Languages:** Go, JavaScript, TypeScript (+ TSX), Python, Rust, Java, Kotlin

**Metrics:**
- Cyclomatic complexity — decision points analysis
- Cognitive complexity — nesting-weighted for maintainability

**Integration:** Complexity feeds into `getHotspots` risk scores

### v6.3 ✓ (Complete - Contract-Aware Impact Analysis)
All v6.3 tools are implemented:

**Contract Detection:** `listContracts`

**Impact Analysis:** `analyzeContractImpact`, `getContractDependencies`

**Edge Management:** `suppressContractEdge`, `verifyContractEdge`

**Statistics:** `getContractStats`

### v6.4 ✓ (Complete - Runtime Telemetry)
All v6.4 tools are implemented:

**Telemetry Status:** `getTelemetryStatus`

**Usage Display:** `getObservedUsage`

**Dead Code Detection:** `findDeadCodeCandidates`

**Enhanced Tools:**
- `analyzeImpact` - Now includes `includeTelemetry` parameter for observed callers
- `getHotspots` - Now includes `observedUsage` field when telemetry is enabled

### v6.5 ✓ (Complete - Developer Intelligence)
All v6.5 tools are implemented:

**Symbol Explanation:** `explainOrigin`

**Co-Change Analysis:** `analyzeCoupling`

**LLM Export:** `exportForLLM`

**Risk Audit:** `auditRisk`

**Annotation Integration:** ADRs and module annotations are now wired into core tools:
- `explainSymbol` - Now includes `annotations` field with related ADRs and module metadata
- `justifySymbol` - Verdict considers ADRs; returns "investigate" instead of "remove-candidate" when an accepted/proposed ADR exists for the module
- `analyzeImpact` - Now includes `relatedDecisions` field showing ADRs affecting impacted modules
- `getModuleOverview` - Now includes `annotations` and `relatedDecisions` fields
- `getModuleResponsibilities` - Declared annotations now override inferred responsibilities with higher confidence

### v7.3 ✓ (Complete - Doc-Symbol Linking)
All v7.3 tools are implemented:

**Documentation Indexing:** `indexDocs`

**Symbol Queries:** `getDocsForSymbol`, `getSymbolsInDoc`, `getDocsForModule`

**Staleness Detection:** `checkDocStaleness`

**Coverage Analysis:** `getDocCoverage`

**Features:**
- Backtick detection - Automatically detect `Symbol.Name` references in markdown
- Directive support - `<!-- ckb:symbol -->` for explicit references, `<!-- ckb:module -->` for module linking
- Fence scanning - Extract symbols from fenced code blocks (8 languages via tree-sitter)
- Staleness detection - Find broken references when symbols are renamed or deleted
- Rename awareness - Suggest new names when documented symbols are renamed via alias chain
- CI enforcement - `--fail-under` flag for documentation coverage thresholds
- known_symbols directive - Allow single-segment symbol detection

### v7.3 ✓ (Complete - Remote Federation)
All v7.3 tools are implemented:

**Server Management:** `federationAddRemote`, `federationRemoveRemote`, `federationListRemote`

**Synchronization:** `federationSyncRemote`

**Status & Health:** `federationStatusRemote`

**Hybrid Queries:** `federationSearchSymbolsHybrid`, `federationListAllRepos`

**Features:**
- Remote server connections with Bearer token auth
- Environment variable expansion for tokens (`${VAR}` syntax)
- Configurable cache TTL and request timeout per server
- Hybrid local+remote queries with source attribution
- Graceful degradation when remotes unavailable
- Exponential backoff retry logic (max 3 retries)
- SQLite caching layer for remote metadata

### v7.3 ✓ (Complete - Multi-Repo Management)
All v7.3 multi-repo tools are implemented:

**Registry Management:** `listRepos`, `getActiveRepo`

**Context Switching:** `switchRepo`

**Features:**
- Global repository registry at `~/.ckb/repos.json`
- Named shortcuts for quick context switching in MCP sessions
- Multi-engine support (up to 5 engines in memory with LRU eviction)
- Per-repo configuration loading from each repo's `.ckb/config.json`
- Repo state tracking: `valid`, `uninitialized`, `missing`
- `--repo` flag for `ckb mcp` and `ckb serve` to start with specific repo
- Graceful engine lifecycle with in-flight operation tracking

**CLI Commands:**
- `ckb repo add [name] [path]` - Register a repository
- `ckb repo list` - List repos grouped by state
- `ckb repo remove <name>` - Unregister a repo
- `ckb repo default [name]` - Get or set default repo
- `ckb repo which` - Print current repo (for scripts)
- `ckb repo check` - Validate all registered repos

### v7.4 ✓ (Complete - Standardized Response Envelope)
All 74 MCP tool responses now include structured metadata:

**Envelope Features:**
- Schema version for forward compatibility
- Confidence scoring with tiers (high/medium/low/speculative)
- Provenance tracking (which backends contributed)
- Freshness metadata (index staleness)
- Truncation awareness (shown vs total counts)
- Structured suggested next calls

**Files Added:**
- `internal/envelope/envelope.go` — Core types and builder
- `internal/mcp/tool_helpers.go` — MCP-specific response helpers

**Total: 76 MCP tools available**

---

## Caveats & Platform Notes

### The npx Sandbox Problem (Fixed in 7.3+)

> **Good news:** As of CKB 7.3, this is handled automatically. The Node.js shim now detects your repo root and sets `CKB_REPO` for you.

**Background:** When `npx` runs CKB, it executes from a sandboxed temp directory (like `~/.npm/_npx/...`), not your project directory. CKB needs to find `.ckb/` in the project root.

**How CKB 7.3+ fixes this:**
The npm package includes a shim that walks up from `process.cwd()` looking for `.ckb/` or `.git/` and automatically sets `CKB_REPO`. This means simple configs now work:

```json
{
  "command": "npx",
  "args": ["@tastehub/ckb", "mcp"]
}
```

**If auto-detection fails** (rare edge cases), you can still set `CKB_REPO` explicitly:

```json
{
  "command": "npx",
  "args": ["-y", "@tastehub/ckb", "mcp"],
  "env": {
    "CKB_REPO": "/path/to/your/repo"
  }
}
```

### Tool-Specific Considerations

| Tool | Notes |
|------|-------|
| **Claude Code** | Works out of the box with npx |
| **Cursor** | Works out of the box; global config auto-detects repo |
| **Windsurf** | Global-only; auto-detection works in most cases |
| **VS Code** | Works out of the box with npx |
| **OpenCode** | Works out of the box with npx |
| **Claude Desktop** | Auto-detection works if launched from a repo directory |

**Limitation:** With auto-detected or explicit `CKB_REPO`, CKB works with one repository at a time. To switch repos, update the config or use project-scoped configuration.

---

### NVM / asdf / Version Managers

If you use NVM, asdf, or other Node version managers, `npx` may not work correctly because these tools rely on shell initialization that MCP clients don't run.

**Symptoms:**
- "command not found: npx"
- Server starts but uses wrong Node version
- Intermittent failures

**Solution:** Use absolute paths instead of `npx`:

```json
{
  "mcpServers": {
    "ckb": {
      "command": "/Users/you/.nvm/versions/node/v22.11.0/bin/node",
      "args": [
        "/Users/you/.nvm/versions/node/v22.11.0/lib/node_modules/@tastehub/ckb/bin/ckb.js",
        "mcp"
      ]
    }
  }
}
```

Find your paths:
```bash
# Find node path
which node

# Find global package location
npm root -g
```

**Alternative:** Install CKB globally with the system Node (not NVM):
```bash
/usr/local/bin/npm install -g @tastehub/ckb
```

---

### Environment Variables Not Passed

MCP clients typically only pass `PATH` to servers. Other environment variables like `$HOME` are NOT automatically available.

**What works:**
- `PATH` (usually)
- Variables explicitly listed in `env` config

**What doesn't work:**
- `$HOME`, `$USER`, custom variables
- Variable substitution (`${VAR}`) in config files
- Shell expansion

**If CKB needs specific variables**, add them explicitly:
```json
{
  "env": {
    "HOME": "/Users/you",
    "CKB_REPO": "/path/to/repo"
  }
}
```

---

### Cursor-Specific Issues

**Process orphaning:** Cursor doesn't always terminate MCP servers when closing. You may need to manually kill orphaned processes:
```bash
pkill -f "ckb mcp"
```

**Sandbox environment:** When using `npx`, Cursor runs servers in a sandboxed temp directory. Use `CKB_REPO` or project-scoped config.

**Logging disabled:** Cursor breaks MCP logging connections. Debug by writing to a file instead:
```bash
ckb mcp 2>/tmp/ckb-debug.log
```

---

### Windsurf-Specific Notes

**Config location varies:**
- Official: `~/.codeium/windsurf/mcp_config.json`
- Legacy: `~/.codeium/mcp_config.json`

CKB's setup command probes both locations and uses whichever exists.

**Global-only:** Windsurf only supports global MCP configuration, not per-project. Consider using `CKB_REPO` if you work with multiple repositories.

---

## Troubleshooting

### Server won't start

```bash
# Check if ckb is available
npx @tastehub/ckb version

# Test MCP server manually
echo '{"jsonrpc":"2.0","id":1,"method":"initialize"}' | npx @tastehub/ckb mcp

# If using NVM, check with absolute path
/path/to/node /path/to/ckb mcp --help
```

### "MCP server disconnected" or "Connection closed"

**Common causes:**

1. **Wrong working directory** — CKB can't find `.ckb/` database
   ```bash
   # Fix: Add CKB_REPO to config
   "env": { "CKB_REPO": "/path/to/your/repo" }
   ```

2. **npx not found** (NVM/asdf users)
   ```bash
   # Fix: Use absolute paths instead of npx
   ```

3. **Non-JSON output to stdout** — Check for rogue print statements
   ```bash
   # Test: Should output only JSON
   echo '{}' | ckb mcp 2>/dev/null
   ```

### No tools available

```bash
# Check CKB is initialized
ls -la .ckb/

# Initialize if missing
ckb init

# Check status
ckb status
```

### Stale results

```bash
# Regenerate SCIP index
ckb index

# Check for issues
ckb doctor

# Force refresh architecture
ckb refresh --force
```

### Debug MCP communication

```bash
# macOS: Watch MCP logs (Claude Desktop)
tail -f ~/Library/Logs/Claude/mcp*.log

# Write debug output to file
CKB_REPO=/path/to/repo ckb mcp 2>/tmp/ckb-mcp.log
```
