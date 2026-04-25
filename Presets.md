# Tool Presets

CKB exposes 110 tools via MCP, but most sessions only need a subset. **Presets** group tools by workflow, reducing token overhead by up to 77% while maintaining full functionality.

## Why Presets Matter

> "My MCP tools were consuming 66,000+ tokens before I even started a conversation." — Community feedback

Every MCP tool definition consumes context window tokens. With 110 tools, the full `tools/list` response costs ~17,000 tokens before you even ask a question. Presets solve this by exposing only relevant tools.

## Quick Reference

```bash
# List all available presets
ckb mcp --list-presets

# Start with a specific preset
ckb mcp --preset=review
```

**Output:**
```
Available presets:

  PRESET        TOOLS         TOKENS  DESCRIPTION
  ------        -----         ------  -----------
  core             25     ~4k tokens  Quick navigation, search, impact analysis (default)
  review           42     ~8k tokens  Code review, compliance, ownership
  refactor         42     ~8k tokens  Refactoring analysis with coupling, dead code, SRP
  federation       46     ~7k tokens  Multi-repo queries and cross-repo visibility
  docs             34     ~5k tokens  Documentation-symbol linking and coverage
  ops              43     ~6k tokens  Diagnostics, daemon, webhooks, jobs
  full            110    ~17k tokens  Complete feature set (all tools)

Use: ckb mcp --preset=<name>
```

## Preset Details

### `core` (Default)

**25 tools | ~4k tokens**

The default preset enables the "Investigate & Assess Impact" workflow—sufficient for most coding sessions.

| Category | Tools |
|----------|-------|
| **Discovery** | `searchSymbols`, `getSymbol` |
| **Understanding** | `explainSymbol`, `explainFile`, `findReferences`, `getCallGraph`, `traceUsage` |
| **Architecture** | `getArchitecture`, `getModuleOverview`, `listKeyConcepts` |
| **Impact** | `analyzeImpact`, `getHotspots` |
| **Refactoring** | `planRefactor` |
| **System** | `getStatus`, `switchProject`, `expandToolset` |

**Best for:** General development, debugging, understanding code, assessing change impact.

---

### `review`

**42 tools | ~8k tokens** (core + review-specific tools)

Code review workflow with ownership and PR analysis.

| Added Tools | Purpose |
|-------------|---------|
| `summarizeDiff` | Analyze git diffs with symbol-level context |
| `summarizePr` | Comprehensive PR analysis with risk assessment |
| `getOwnership` | CODEOWNERS + git-blame analysis |
| `getOwnershipDrift` | Detect ownership changes over time |
| `recentlyRelevant` | Find recently modified related code |
| `scanSecrets` | Secret detection for PR reviews |

**Best for:** Pull request reviews, understanding who owns what, reviewing changes.

---

### `refactor`

**42 tools | ~8k tokens** (core + refactor-specific tools)

Refactoring analysis with coupling detection, dead code identification, cycle detection, and proactive suggestions.

| Added Tools | Purpose |
|-------------|---------|
| `justifySymbol` | Explain why a symbol exists (trace to entrypoints) |
| `analyzeCoupling` | Detect co-change patterns from git history |
| `findDeadCodeCandidates` | Identify potentially unused code (telemetry-based) |
| `findDeadCode` | Static dead code detection (no telemetry needed) |
| `getAffectedTests` | Find tests affected by changes |
| `compareAPI` | Breaking change detection |
| `auditRisk` | Multi-factor risk scoring (8 weighted factors) |
| `explainOrigin` | Trace symbol history through renames |
| `scanSecrets` | Secret detection for security audits |
| `analyzeTestGaps` | Find functions lacking test coverage (v8.1) |
| `planRefactor` | Unified refactoring planner (v8.1, also in core) |
| `findCycles` | Dependency cycle detection with Tarjan's SCC (v8.1) |
| `suggestRefactorings` | Proactive refactoring suggestions (v8.1) |

**Best for:** Refactoring planning, identifying dead code, understanding dependencies, cycle detection.

---

### `docs`

**34 tools | ~5k tokens** (core + docs-specific tools)

Documentation-symbol linking and coverage analysis.

| Added Tools | Purpose |
|-------------|---------|
| `indexDocs` | Index markdown documentation |
| `getDocsForSymbol` | Find documentation mentioning a symbol |
| `getSymbolsInDoc` | Find symbols referenced in a document |
| `getDocsForModule` | Get documentation for a module |
| `checkDocStaleness` | Detect outdated documentation |
| `getDocCoverage` | Documentation coverage metrics |

**Best for:** Documentation maintenance, finding related docs, checking doc freshness.

---

### `ops`

**43 tools | ~6k tokens** (core + ops-specific tools)

Operational tools for daemon management, jobs, and webhooks.

| Added Tools | Purpose |
|-------------|---------|
| `doctor` | Diagnose configuration issues |
| `daemonStatus` | Check daemon health |
| `listJobs`, `getJobStatus`, `cancelJob` | Background job management |
| `listSchedules`, `runSchedule` | Scheduled task management |
| `listWebhooks`, `testWebhook`, `webhookDeliveries` | Webhook management |
| `getWideResultMetrics` | Tool response size analytics |

**Best for:** CKB administration, debugging indexing issues, monitoring.

---

### `federation`

**46 tools | ~7k tokens** (core + federation-specific tools)

Multi-repository queries and cross-repo visibility.

| Added Tools | Purpose |
|-------------|---------|
| `listFederations` | List configured federations |
| `federationStatus` | Federation health check |
| `federationRepos` | List repos in a federation |
| `federationSearchModules` | Search modules across repos |
| `federationSearchOwnership` | Find owners across repos |
| `federationGetHotspots` | Cross-repo hotspot analysis |
| `federationSync` | Sync federation data |
| `federationAddRemote`, `federationRemoveRemote` | Manage remote repos |
| `federationListRemote`, `federationSyncRemote`, `federationStatusRemote` | Remote repo operations |
| `federationSearchSymbolsHybrid` | Hybrid local+remote symbol search |
| `federationListAllRepos` | List all federated repos |

**Best for:** Monorepos, microservices, cross-repository dependency analysis.

---

### `full`

**110 tools | ~17k tokens**

All available tools. Use when you need capabilities not covered by other presets.

**Best for:** Power users, when you need everything, legacy compatibility.

---

## Dynamic Expansion

The `expandToolset` meta-tool (included in all presets) allows the AI to request additional tools mid-session:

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
- Requires a reason (minimum 10 characters)
- Rate-limited to one expansion per session
- Emits `tools/list_changed` notification for compliant clients

This means you can start with `core` and let the AI expand when needed, rather than loading everything upfront.

---

## MCP Configuration

### Claude Code / Cursor / Windsurf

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

### Claude Desktop

```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp", "--preset=core", "--repo", "/path/to/repo"]
    }
  }
}
```

---

## Token Efficiency Visibility

CKB shows token savings at startup:

```
CKB MCP Server v9.2.0
  Active tools: 25 / 110 (23%)
  Estimated context: ~4k tokens
  Preset: core
```

The `getStatus` tool also returns token efficiency metrics:

```json
{
  "preset": {
    "active": "core",
    "exposed": 25,
    "total": 110,
    "expanded": false,
    "estimatedTokens": 4000,
    "fullPresetTokens": 17000,
    "tokenSavings": "77%"
  }
}
```

---

## Choosing a Preset

| If you're... | Use |
|--------------|-----|
| Just exploring code | `core` (default) |
| Reviewing a PR | `review` |
| Planning a refactor | `refactor` |
| Updating documentation | `docs` |
| Debugging CKB itself | `ops` |
| Working across repos | `federation` |
| Not sure / need everything | `full` |

When in doubt, start with `core`. The AI can expand if needed.

---

## See Also

- [[MCP Integration]] — Full MCP setup guide
- [[API Reference]] — Complete tool documentation
- [[Performance]] — Token optimization strategies
