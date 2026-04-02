# Unwired Module Detection

`ckb unwired` finds exported symbols that are never transitively reachable from your application's entrypoints. This catches the "built but never plugged in" pattern — modules that exist, are tested, and even imported by other unused modules, but are never called from the actual runtime pipeline.

> **How is this different from dead code?** `ckb dead-code` finds symbols with zero references. `ckb unwired` finds symbols that *have* references (from tests, from other unwired modules) but are never reachable from `main()`, `server.ts`, or any CLI entry point. Dead code is "nobody imports this." Unwired is "it's imported, tested, but never plugged into the app."

---

## Quick Start

```bash
# Analyze the entire repo
ckb unwired

# Scope to specific directories
ckb unwired --scope src/cost,src/multisampling

# JSON output for CI/scripts
ckb unwired --format json

# Higher confidence threshold (fewer results, fewer false positives)
ckb unwired --min-confidence 0.9
```

---

## How It Works

The detection runs in two phases:

### Phase 1: Import-Graph BFS

1. **Find entrypoints** — detects `main.go`, `server.ts`, `index.ts`, CLI commands, and scripts from `package.json` (`"dev": "bun run src/server.ts"`)
2. **Walk the import graph** — starting from entrypoint files, follow all symbol references to find which files they import, then follow those files' imports, recursively
3. **Mark reachable** — every symbol encountered during this traversal is marked as reachable

### Phase 2: Call-Graph BFS

4. **Walk callees** — for languages with rich SCIP call graph data (Go), also follow function-level caller/callee relationships to catch transitive calls within files

### Classification

5. **Compare** — every exported function/method in the repo that's NOT in the reachable set is classified as unwired
6. **Confidence scoring**:
   - **95%** — symbol has only test references, not reachable from any entrypoint
   - **85%** — symbol has non-test references but still not transitively reachable
   - **80%** — symbol is a method on a non-reachable type

---

## CLI Reference

```
ckb unwired [flags]
```

| Flag | Default | Description |
|------|---------|-------------|
| `--format` | `human` | Output format (`human`, `json`) |
| `--scope` | *(all)* | Limit to specific packages/paths (comma-separated) |
| `--limit` | `100` | Maximum results to return |
| `--min-confidence` | `0.80` | Minimum confidence threshold (0-1) |
| `--exclude` | *(none)* | Patterns to exclude (can be repeated) |
| `--include-types` | `false` | Include type definitions (higher false positive rate) |
| `--max-nodes` | `10000` | Max symbols in reachable set (BFS budget) |

---

## HTTP API

```bash
# GET /unwired
curl "http://localhost:8080/unwired"
curl "http://localhost:8080/unwired?scope=src/cost&minConfidence=0.9&limit=50"
```

---

## MCP Tool

```json
{
  "name": "findUnwiredModules",
  "arguments": {
    "scope": ["src/cost", "src/feedback"],
    "minConfidence": 0.85,
    "limit": 50
  }
}
```

Available in the `review` and `refactor` presets.

---

## PR Review Check

The `unwired` check runs automatically as part of `ckb review` (check #21). It scopes to changed files and reports any new unwired symbols introduced in the PR.

```bash
ckb review --checks=unwired
```

---

## Example: Real-World Detection

Running on a TypeScript project (LLMRouter) with modules that were built and fully tested but never wired into the server pipeline:

```
Entrypoints: 4
  - src/index.ts
  - src/server.ts
  - src/benchmark/run.ts
  - src/distillation/distill.ts

Reachable symbols: 1766
Total exported:    441
Unwired:           113

Unwired classes detected:
  BidCache          — bidding cache, tested but never used in request flow
  CostStore         — cost persistence, tested but no writes from pipeline
  FeedbackStore     — feedback storage, tested but judge loop never connected
  JudgeAgent        — LLM judge for response quality, fully tested but never called
  PairCollector     — distillation pair collection, built but no trigger
  ToolExecutor      — tool execution engine, tested but never registered
  WeightTable       — model weight learning, tested but resolver never consults it
```

Each of these modules had references (from tests, from type imports) but none were transitively reachable from `src/server.ts` → `createApp()` → handler chain.

---

## Entrypoint Detection

CKB finds entrypoints from multiple sources:

| Source | Examples |
|--------|----------|
| **Filename patterns** | `main.go`, `src/main.ts`, `src/index.ts`, `cli.ts`, `server.ts` |
| **package.json `main`** | `"main": "dist/index.js"` |
| **package.json `bin`** | `"bin": {"mycli": "src/cli.ts"}` |
| **package.json scripts** | `"dev": "bun run src/server.ts"` → extracts `src/server.ts` |
| **Go cmd/ directories** | `cmd/myapp/main.go` |
| **Cargo.toml** | `src/main.rs` for binary crates |

---

## Exclusions

The following are automatically excluded from unwired detection:

- Test files (`*_test.go`, `*.test.ts`, `*.spec.ts`)
- Generated files (`*.pb.go`, `*_generated.go`)
- `main()` and `init()` functions
- Common interface methods (`String`, `Error`, `MarshalJSON`, `ServeHTTP`)
- Constants and variables (not callable)

---

## Language Support

| Language | Import-Graph BFS | Call-Graph BFS | Quality |
|----------|-----------------|----------------|---------|
| **Go** | Full | Full (scip-go has rich call graph) | Excellent |
| **TypeScript** | Full | Shallow (scip-typescript) | Good |
| **Python** | Full | Shallow | Good |
| **Rust** | Full | Varies | Good |
| **Java/Kotlin** | Full | Varies | Good |

The import-graph BFS works well for all SCIP-indexed languages. The call-graph BFS adds extra depth for Go where `scip-go` populates detailed callee information.

---

## Tips

- **Start with high confidence** (`--min-confidence 0.9`) to see only clear-cut unwired modules, then lower the threshold
- **Scope to changed code** in CI: `ckb unwired --scope $(git diff --name-only main | xargs dirname | sort -u | tr '\n' ',')`
- **Combine with dead-code**: `ckb dead-code` finds zero-reference symbols, `ckb unwired` finds reference-having-but-unreachable symbols — together they cover the full spectrum
- If the reachable set says "partial", increase `--max-nodes` for a complete scan

> **See also:** [[Code-Review]] for the `unwired` PR review check, [[Features]] for all CKB capabilities.
