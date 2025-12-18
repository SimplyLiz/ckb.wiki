# CKB - Code Knowledge Backend

A language-agnostic codebase comprehension layer that orchestrates multiple code intelligence backends (SCIP, LSP, Git) and provides semantically compressed, LLM-optimized views with persistent architectural understanding.

## What is CKB?

CKB (Code Knowledge Backend) is the missing link between your codebase and AI assistants. While AI coding tools like Claude, Cursor, and GitHub Copilot are powerful, they struggle with large codebases because they lack deep structural understanding of your code.

CKB solves this by providing:

- **A unified query layer** that abstracts away the complexity of different code intelligence tools
- **Semantic compression** that delivers exactly what an LLM needs without overwhelming its context window
- **Stable symbol tracking** that survives refactoring, renames, and code moves
- **Architectural memory** that maintains persistent knowledge about your codebase structure, ownership, and design decisions

## The Problem CKB Solves

### AI Assistants Are Blind to Code Structure

When you ask an AI assistant "what calls this function?", it typically:
1. Searches for text patterns (error-prone)
2. Reads random files hoping to find context (inefficient)
3. Gives up and asks you to provide more context (frustrating)

### Existing Tools Don't Talk to Each Other

Your codebase has valuable intelligence scattered across:
- **SCIP indexes** - Precise symbol information, but requires setup
- **Language servers** - Real-time analysis, but slow for large queries
- **Git** - History and blame, but no semantic understanding
- **CODEOWNERS** - Ownership rules, but no integration with code intelligence

Each tool speaks a different language. None of them are optimized for AI consumption.

### Context Windows Are Limited

Even with 100K+ token context windows, you can't just dump your entire codebase into an LLM. You need:
- Relevant information only
- Properly compressed responses
- Smart truncation with follow-up suggestions

## How CKB Helps

### For AI-Assisted Development

```
You: "What's the impact of changing the UserService.authenticate() method?"

CKB provides:
├── Symbol details (signature, visibility, location)
├── 12 direct callers across 4 modules
├── Risk score: HIGH (public API, many dependents)
├── Affected modules: auth, api, admin, tests
├── Code owners: @security-team, @api-team
└── Suggested drilldowns for deeper analysis
```

### For Code Understanding

```
You: "Show me the architecture of this codebase"

CKB provides:
├── Module dependency graph
├── Key symbols per module
├── Module responsibilities and ownership
├── Import/export relationships
└── Compressed to fit LLM context
```

### For Refactoring Safety

```
You: "Is it safe to rename this function?"

CKB provides:
├── All references (not just text matches)
├── Cross-module dependencies
├── Test coverage of affected code
├── Hotspot risk assessment
└── Breaking change warnings
```

### For Code Review

```
You: "Who should review changes to internal/api?"

CKB provides:
├── Primary owners from CODEOWNERS
├── Recent contributors from git blame
├── Related architectural decisions
└── Historical hotspot trends
```

## Key Features

### Multi-Backend Orchestration
Query SCIP, LSP, and Git through a single interface. CKB automatically:
- Routes queries to the best available backend
- Falls back gracefully when backends are unavailable
- Merges results from multiple sources

### Stable Symbol Identity
Symbols get permanent IDs that survive:
- Renames (`oldName` → `newName`)
- Moves (`pkg/old/` → `pkg/new/`)
- Refactoring (extract method, inline, etc.)

Old references automatically redirect to current locations.

### Smart Compression
Responses are optimized for LLM consumption:
- Configurable token budgets
- Intelligent truncation (most relevant first)
- Drilldown suggestions for deeper exploration
- Deterministic output for reliable caching

### Impact Analysis
Understand the blast radius before making changes:
- Visibility detection (public/private/internal)
- Risk scoring based on usage patterns
- Module-level impact summaries
- Breaking change detection

### Three-Tier Caching
Fast responses through intelligent caching:
- **Query cache** - Recent query results
- **View cache** - Expensive computations
- **Negative cache** - Avoid repeated failures

All caches invalidate automatically when code changes.

### Architectural Memory
Persistent knowledge that survives across sessions:
- **Module registry** - Boundaries, responsibilities, and tags from `MODULES.toml` or inference
- **Ownership tracking** - CODEOWNERS integration + git-blame analysis with time decay
- **Hotspot trends** - Historical risk tracking with trend analysis and 30-day projections
- **Decision log** - Architectural Decision Records (ADRs) with full-text search

### Background Operations (v6.1)
Long-running operations run asynchronously:
- **Job queue** - SQLite-backed job persistence in `~/.ckb/jobs.db`
- **Async refresh** - `refreshArchitecture` with `async: true` returns immediately with `jobId`
- **Progress tracking** - Poll `getJobStatus` for progress and results
- **Job management** - List, filter, and cancel running jobs

### CI/CD Integration (v6.1)
Built for automated pipelines:
- **PR analysis** - `summarizePr` assesses risk, suggests reviewers, identifies affected modules
- **Ownership drift** - `getOwnershipDrift` compares CODEOWNERS vs actual contributors
- **GitHub Actions** - Example workflows in `examples/github-actions/`

### Federation (v6.2)
Cross-repository queries and unified visibility:
- **Multi-repo collections** - Group related repositories into named federations
- **Cross-repo search** - Search modules, ownership, hotspots, and decisions across repos
- **Stable identity** - UUID-based repo identity survives renames
- **Staleness propagation** - Federation freshness reflects weakest link

### Ownership Intelligence
Know who owns what code:
- Parse CODEOWNERS files automatically
- Compute ownership from git blame with time decay
- Track ownership changes over time
- Suggest reviewers for pull requests

### Hotspot Detection
Identify volatile areas before they become problems:
- Track churn metrics over time
- Compute composite risk scores (churn + coupling + complexity)
- Detect trends (increasing/stable/decreasing)
- Project future hotspot scores

## Use Cases

| Use Case | Without CKB | With CKB |
|----------|-------------|----------|
| Find all callers | Grep + manual filtering | Precise semantic results |
| Understand function | Read surrounding files | Structured summary with context |
| Safe refactoring | Hope for the best | Impact analysis + risk score |
| Code review | Check changed files only | See downstream effects + owners |
| Onboarding | Read docs + explore | Query architecture instantly |
| Find code owner | Search CODEOWNERS manually | Query ownership for any path |
| Track tech debt | Gut feeling | Hotspot trends with data |

## Who Should Use CKB?

- **Developers using AI assistants** - Give your AI tools superpowers
- **Teams with large codebases** - Navigate complexity efficiently
- **Anyone doing refactoring** - Understand impact before changing
- **Code reviewers** - See the full picture of changes
- **Tech leads** - Track architectural health over time

## Table of Contents

- **[[Quick Start]]** - Step-by-step installation for Windows, macOS, and Linux
- **[[Prompt Cookbook]]** - Real prompts for real problems (start here if you're new!)
- [[Practical Limits]] - Accuracy notes, blind spots, and how to validate results
- [[User Guide]] - Getting started, CLI commands, best practices
- [[Federation]] - Cross-repository queries and unified visibility (v6.2)
- [[CI/CD Integration]] - GitHub Actions workflows, PR analysis, automated refresh
- [[API Reference]] - HTTP API documentation
- [[MCP Integration]] - Claude Desktop / AI assistant setup (38 tools available)
- [[Architecture]] - System design and components
- [[Configuration]] - All configuration options, MODULES.toml format, and ADR workflow
- [[Performance]] - Latency targets and benchmarks
- [[Contributing]] - Development guidelines

## Installation

> **New to CKB?** See the **[[Quick Start]]** guide for detailed, copy-paste instructions for your operating system.

```bash
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP
go build -o ckb ./cmd/ckb
```

## Quick Start

```bash
# Initialize in your project
cd /path/to/your/project
ckb init

# Generate SCIP index (for Go projects)
scip-go --repository-root=.

# Check status
ckb status

# Search for symbols
ckb search "myFunction"

# Find references
ckb refs "symbol-id"

# Analyze impact
ckb impact "symbol-id"

# Query ownership
ckb ownership internal/api/handler.go

# View architectural decisions
ckb decisions

# Start MCP server for AI assistants
ckb mcp
```

## MCP Tools (38 Available)

CKB exposes code intelligence through the Model Context Protocol:

### v5.1 — Core Navigation
| Tool | Purpose |
|------|---------|
| `searchSymbols` | Find symbols by name with filtering |
| `getSymbol` | Get symbol details |
| `findReferences` | Find all usages |
| `explainSymbol` | AI-friendly symbol explanation |
| `justifySymbol` | Keep/investigate/remove verdict |
| `getCallGraph` | Caller/callee relationships |
| `getModuleOverview` | Module statistics |
| `analyzeImpact` | Change risk analysis |
| `getStatus` | System health |
| `doctor` | Diagnostics |

### v5.2 — Discovery & Flow
| Tool | Purpose |
|------|---------|
| `traceUsage` | How is this symbol reached? |
| `listEntrypoints` | System entrypoints (API, CLI, jobs) |
| `explainFile` | File-level orientation |
| `explainPath` | Why does this path exist? |
| `summarizeDiff` | What changed, what might break? |
| `getArchitecture` | Module dependency overview |
| `getHotspots` | Volatile areas with trends |
| `listKeyConcepts` | Domain concepts in codebase |
| `recentlyRelevant` | What matters now? |

### v6.0 — Architectural Memory
| Tool | Purpose |
|------|---------|
| `getOwnership` | Who owns this code? |
| `getModuleResponsibilities` | What does this module do? |
| `recordDecision` | Create an ADR |
| `getDecisions` | Query architectural decisions |
| `annotateModule` | Add module metadata |
| `refreshArchitecture` | Rebuild architectural model |

### v6.1 — Production Ready
| Tool | Purpose |
|------|---------|
| `getJobStatus` | Query background job status |
| `listJobs` | List jobs with filters |
| `cancelJob` | Cancel queued/running job |
| `summarizePr` | PR risk analysis & reviewers |
| `getOwnershipDrift` | CODEOWNERS vs actual ownership |

### v6.2 — Federation
| Tool | Purpose |
|------|---------|
| `listFederations` | List all federations |
| `federationStatus` | Get federation status |
| `federationRepos` | List repos in federation |
| `federationSearchModules` | Cross-repo module search |
| `federationSearchOwnership` | Cross-repo ownership search |
| `federationGetHotspots` | Merged hotspots across repos |
| `federationSearchDecisions` | Cross-repo decision search |
| `federationSync` | Sync federation index |

## Interfaces

CKB provides three ways to interact:

| Interface | Best For |
|-----------|----------|
| **CLI** | Quick queries, scripting, CI/CD |
| **HTTP API** | Web integrations, custom tools |
| **MCP Server** | Claude Desktop, AI assistants |

## License

Free for personal use. Commercial/enterprise use requires a license. See [LICENSE](https://github.com/SimplyLiz/CodeMCP/blob/main/LICENSE) for details.
