# Change Impact Analysis

**Added in v8.0**

Analyze the impact of code changes from git diffs before committing. This feature answers three critical questions:

1. **What downstream code might break?** — Identify symbols that depend on what you changed
2. **Which tests should I run?** — Find tests affected by your changes (future enhancement)
3. **Who needs to review this?** — Surface impacted modules and their owners

---

## Quick Start

### CLI

```bash
# Analyze current working tree changes
ckb impact diff

# Analyze only staged changes
ckb impact diff --staged

# Compare against a different branch
ckb impact diff --base=main

# Deeper transitive analysis
ckb impact diff --depth=3

# Strict mode (fail if index is stale)
ckb impact diff --strict
```

### MCP Tool

```json
{
  "name": "analyzeChange",
  "arguments": {
    "staged": false,
    "baseBranch": "HEAD",
    "depth": 2,
    "includeTests": false,
    "strict": false
  }
}
```

---

## How It Works

### Pipeline

```
Git Diff → Parse Hunks → Map to Symbols → Analyze Impact → Aggregate Results
```

1. **Parse Diff**: Uses `sourcegraph/go-diff` to parse unified diffs into structured hunks
2. **Map to Symbols**: Matches changed lines to SCIP symbol definitions and occurrences
3. **Analyze Impact**: For each changed symbol, runs impact analysis (callers, transitive callers)
4. **Aggregate Results**: Deduplicates affected symbols, aggregates module impacts, computes risk

### Confidence Scoring

Symbol mapping includes confidence scores based on match precision:

| Confidence | Meaning |
|------------|---------|
| 1.0 | Exact definition line match |
| 0.8 | Change within symbol body |
| 0.7 | Reference on changed line |
| 0.3 | File-level only (no SCIP data) |

### Risk Scoring

Aggregated risk is computed from four weighted factors:

| Factor | Weight | Thresholds |
|--------|--------|------------|
| `symbols_changed` | 20% | >5 = 0.5, >10 = 0.7, >20 = 1.0 |
| `direct_impact` | 30% | >10 = 0.5, >20 = 0.7, >50 = 1.0 |
| `transitive_impact` | 20% | >20 = 0.5, >50 = 0.7, >100 = 1.0 |
| `module_spread` | 30% | >1 = 0.4, >3 = 0.7, >5 = 1.0 |

Risk levels: `low` (<0.4), `medium` (0.4-0.6), `high` (0.6-0.8), `critical` (>0.8)

---

## Output

### Summary

```json
{
  "summary": {
    "filesChanged": 5,
    "symbolsChanged": 23,
    "directlyAffected": 12,
    "transitivelyAffected": 45,
    "estimatedRisk": "medium"
  }
}
```

### Changed Symbols

Symbols directly modified by the diff:

```json
{
  "changedSymbols": [
    {
      "symbolId": "scip-go gomod example.com/api Handler().",
      "name": "Handler",
      "file": "internal/api/handler.go",
      "changeType": "modified",
      "lines": [45, 46, 47],
      "confidence": 1.0
    }
  ]
}
```

### Affected Symbols

Downstream symbols that may be impacted:

```json
{
  "affectedSymbols": [
    {
      "stableId": "...",
      "name": "ServeHTTP",
      "kind": "direct-caller",
      "distance": 1,
      "moduleId": "internal/server",
      "confidence": 0.9
    }
  ]
}
```

### Blast Radius

```json
{
  "blastRadius": {
    "moduleCount": 3,
    "fileCount": 8,
    "uniqueCallerCount": 15,
    "riskLevel": "medium"
  }
}
```

### Recommendations

Actionable suggestions based on the analysis:

```json
{
  "recommendations": [
    {
      "type": "review",
      "severity": "warning",
      "message": "High-risk change affecting 5 modules. Consider additional code review.",
      "action": "Request review from module owners"
    },
    {
      "type": "test",
      "severity": "warning",
      "message": "Significant transitive impact (45 symbols). Run comprehensive test suite.",
      "action": "Run full test suite before merging"
    }
  ]
}
```

### Index Staleness

Warns when the SCIP index is behind HEAD:

```json
{
  "indexStaleness": {
    "isStale": true,
    "commitsBehind": 3,
    "indexedCommit": "abc123",
    "headCommit": "def456",
    "stalenessMessage": "SCIP index is 3 commit(s) behind HEAD."
  }
}
```

Use `--strict` to fail if the index is stale.

---

## Parameters

### CLI Flags

| Flag | Default | Description |
|------|---------|-------------|
| `--staged` | false | Analyze only staged changes (`git diff --cached`) |
| `--base` | HEAD | Base branch/commit for comparison |
| `--depth` | 2 | Transitive impact depth (1-4) |
| `--include-tests` | false | Include test files in analysis |
| `--strict` | false | Fail if SCIP index is stale |
| `--format` | json | Output format (json, human) |

### MCP Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `diffContent` | string | - | Raw diff (if empty, uses git diff) |
| `staged` | boolean | false | Analyze staged changes only |
| `baseBranch` | string | HEAD | Base for comparison |
| `depth` | number | 2 | Transitive depth (1-4) |
| `includeTests` | boolean | false | Include test files |
| `strict` | boolean | false | Fail if index stale |

---

## Best Practices

### When to Use

- **Before pushing**: Run `ckb impact diff` to understand what you're about to affect
- **In code review**: Use `analyzeChange` tool to assess PR risk
- **CI gates**: Add `ckb impact diff --strict` to prevent merging stale analyses

### Keeping Index Fresh

For accurate results, keep your SCIP index up to date:

```bash
# Manual refresh
ckb index

# Watch mode (auto-refresh on file changes)
ckb index --watch

# MCP watch mode
ckb mcp --watch
```

### Handling Large Diffs

For large changes (>20 symbols), consider:
1. Breaking into smaller PRs (`split` recommendation)
2. Using `--depth=1` for faster, more focused analysis
3. Focusing on high-confidence (>0.7) impacts first

---

## Architecture

### Components

```
internal/diff/
├── gitdiff.go      # Git diff parser (go-diff wrapper)
├── gitdiff_test.go # Parser tests
├── symbolmap.go    # Diff→Symbol mapper
├── symbolmap_test.go
└── scipadapter.go  # SCIP index adapter

internal/impact/
└── interfaces.go   # Core types (ChangedSymbol, ParsedDiff, etc.)

internal/query/
└── impact.go       # AnalyzeChangeSet() engine method
```

### Data Flow

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Git Diff   │───►│ GitDiffParser│───►│ ParsedDiff  │
└─────────────┘    └─────────────┘    └──────┬──────┘
                                             │
┌─────────────┐    ┌─────────────┐    ┌──────▼──────┐
│ SCIPIndex   │◄───│SCIPSymbolIdx│◄───│DiffSymbolMap│
└──────┬──────┘    └─────────────┘    └──────┬──────┘
       │                                     │
       │    ┌───────────────────────────────┘
       │    │
┌──────▼────▼─────┐    ┌─────────────┐    ┌─────────────┐
│AnalyzeChangeSet │───►│AnalyzeImpact│───►│ Aggregated  │
└─────────────────┘    │  (per sym)  │    │   Result    │
                       └─────────────┘    └─────────────┘
```

---

## Limitations

1. **Go only (currently)**: Symbol mapping relies on SCIP; other languages get file-level analysis
2. **Static analysis**: Can't detect runtime-only dependencies
3. **New files**: Added files not in the index get low-confidence entries
4. **Deleted symbols**: Deletion detection limited to what was indexed

---

## See Also

- [[MCP-Tools#analyzeChange]] — Full tool reference
- [[Features#impact-analysis--safety]] — Related impact features
- [[Index-Management]] — Keeping your index fresh
- [[CI-CD-Integration]] — Using in CI pipelines
