# CKB User Guide

## Introduction

CKB (Code Knowledge Backend) is a tool that helps AI assistants understand your codebase. It provides a unified interface to query code intelligence from multiple backends (SCIP, LSP, Git) and returns optimized responses designed for LLM context windows.

## Getting Started

### Prerequisites

- Go 1.21 or later
- Git repository
- (Optional) SCIP index for your project
- (Optional) Language server for your project's language

### Installation

```bash
# Build from source
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP
go build -o ckb ./cmd/ckb

# Add to PATH or move to /usr/local/bin
mv ckb /usr/local/bin/
```

### Initialize Your Project

Navigate to your project root and initialize CKB:

```bash
cd /path/to/your/project
ckb init
```

This creates a `.ckb/` directory with:
- `config.json` - Configuration file
- `ckb.db` - SQLite database for caching and symbol mappings

### Verify Setup

```bash
# Check system status
ckb status

# Run diagnostics
ckb doctor
```

## Core Concepts

### Stable Symbol IDs

CKB assigns stable IDs to symbols that survive refactoring:

```
ckb:myrepo:sym:a1b2c3d4e5f6...
```

When a symbol is renamed, CKB creates an alias from the old ID to the new one, so references using the old ID continue to work.

### Repository State

CKB tracks repository state using:
- HEAD commit hash
- Staged changes hash
- Working tree changes hash
- Untracked files hash

This composite state ID is used for cache invalidation.

### Backend Ladder

CKB queries backends in priority order:
1. **SCIP** - Pre-computed index (fastest, most accurate)
2. **LSP** - Language server (real-time, may be slower)
3. **Git** - Fallback for basic operations

### Architectural Memory

CKB maintains persistent knowledge that survives across sessions:

- **Module Registry** - Boundaries, responsibilities, and tags for each module
- **Ownership Registry** - Who owns what code (from CODEOWNERS + git blame)
- **Hotspot Tracker** - Historical risk tracking with trend analysis
- **Decision Log** - Architectural Decision Records (ADRs)

This data is stored in `~/.ckb/repos/<repo-hash>/` and persists until explicitly refreshed.

## CLI Commands

### `ckb init`

Initialize CKB in the current directory.

```bash
ckb init
```

Creates `.ckb/config.json` with default settings.

### `ckb status`

Show system status including:
- Repository state
- Backend availability
- Cache statistics
- Index freshness

```bash
ckb status
```

### `ckb doctor`

Run diagnostic checks:

```bash
ckb doctor
```

Checks:
- Configuration validity
- Backend availability
- SCIP index presence and freshness
- Database integrity

### `ckb search`

Search for symbols:

```bash
# Basic search
ckb search "myFunction"

# Filter by kind
ckb search "User" --kinds=class,interface

# Limit results
ckb search "handle" --limit=10

# Search within module
ckb search "process" --scope=internal/api
```

### `ckb refs`

Find references to a symbol:

```bash
# Find all references
ckb refs "symbol-id"

# Limit scope
ckb refs "symbol-id" --scope=internal/

# Include test files
ckb refs "symbol-id" --include-tests
```

### `ckb impact`

Analyze impact of changing a symbol:

```bash
# Basic impact analysis
ckb impact "symbol-id"

# Set analysis depth
ckb impact "symbol-id" --depth=3
```

### `ckb serve`

Start the HTTP API server:

```bash
# Default (localhost:8080)
ckb serve

# Custom port
ckb serve --port 8081

# Bind to all interfaces
ckb serve --host 0.0.0.0
```

### `ckb symbol`

Get detailed information about a specific symbol:

```bash
# Get symbol by stable ID
ckb symbol "ckb:myrepo:sym:abc123"

# Output as human-readable format
ckb symbol "ckb:myrepo:sym:abc123" --format=human

# Use full repo state (includes dirty working tree)
ckb symbol "ckb:myrepo:sym:abc123" --repo-state-mode=full
```

### `ckb arch`

Get a high-level architecture view of the codebase:

```bash
# Basic architecture overview
ckb arch

# Increase dependency depth
ckb arch --depth=3

# Include external dependencies
ckb arch --include-external-deps

# Force refresh (bypass cache)
ckb arch --refresh
```

### `ckb mcp`

Start the MCP (Model Context Protocol) server for AI assistant integration:

```bash
# Start MCP server (stdio mode)
ckb mcp

# Start with verbose logging
ckb mcp --verbose
```

See [[MCP Integration]] for setup with Claude Desktop.

### `ckb diag`

Create a diagnostic bundle for troubleshooting:

```bash
# Create diagnostic bundle
ckb diag --out ckb-diagnostic.zip

# Anonymize symbol names and paths
ckb diag --out ckb-diagnostic.zip --anonymize
```

The bundle includes sanitized configuration, doctor output, backend status, and system information. It excludes source code and sensitive credentials.

### `ckb refresh`

Refresh the architectural model:

```bash
# Refresh everything
ckb refresh

# Refresh only ownership
ckb refresh --scope ownership

# Force refresh even if data is fresh
ckb refresh --force

# Dry run - see what would change
ckb refresh --dry-run
```

**Scopes:**
- `all` - Refresh everything (default)
- `modules` - Module detection only
- `ownership` - CODEOWNERS + git blame
- `hotspots` - Hotspot snapshots
- `responsibilities` - Module responsibilities

### `ckb ownership`

Query code ownership:

```bash
# Get ownership for a file
ckb ownership internal/api/handler.go

# Get ownership for a module
ckb ownership --module internal/api

# Include ownership history
ckb ownership internal/api/handler.go --history
```

### `ckb decisions`

Work with Architectural Decision Records:

```bash
# List all decisions
ckb decisions

# Filter by status
ckb decisions --status accepted

# Search decisions
ckb decisions --search "caching"

# Create a new decision
ckb decisions new --title "Use Redis for caching"
```

### `ckb federation`

Manage repository federations for cross-repo queries. See [[Federation]] for full documentation.

```bash
# Create a federation
ckb federation create platform --description "Our microservices"

# Add repositories
ckb federation add platform --repo-id=api --path=/code/api-service
ckb federation add platform --repo-id=auth --path=/code/auth-service

# List federations
ckb federation list

# Check federation status
ckb federation status platform

# List repos in federation
ckb federation repos platform

# Sync federation index
ckb federation sync platform

# Rename a repo in federation
ckb federation rename platform old-api api

# Remove a repo from federation
ckb federation remove platform old-api

# Delete a federation
ckb federation delete platform --force
```

**Subcommands:**
- `create` - Create a new federation
- `delete` - Delete a federation
- `list` - List all federations
- `status` - Show federation status
- `add` - Add a repository
- `remove` - Remove a repository
- `rename` - Rename a repository
- `repos` - List repositories
- `sync` - Sync federation index

## Working with Responses

### Response Structure

All CKB responses include:

```json
{
  "data": { ... },
  "provenance": {
    "backends": ["scip", "lsp"],
    "repoStateId": "abc123...",
    "cachedAt": "2025-12-16T12:00:00Z"
  },
  "warnings": [],
  "drilldowns": []
}
```

### Drilldowns

When results are truncated, CKB suggests follow-up queries:

```json
{
  "drilldowns": [
    {
      "label": "Explore top module: internal/api",
      "query": "getModuleOverview internal/api",
      "relevanceScore": 0.9
    }
  ]
}
```

### Warnings

CKB reports limitations in analysis:

```json
{
  "warnings": [
    {
      "severity": "warning",
      "text": "SCIP index is 3 commits behind HEAD"
    }
  ]
}
```

## CI/CD Integration

For GitHub Actions workflows, PR analysis, and automated architecture refresh, see the dedicated [[CI/CD Integration]] guide.

## Best Practices

### Keep SCIP Index Fresh

Regenerate your SCIP index after significant changes:

```bash
# For Go projects
scip-go

# For TypeScript projects
scip-typescript index
```

### Use Scoped Queries

For large codebases, scope queries to specific modules:

```bash
ckb search "handler" --scope=internal/api
```

### Monitor Cache

Check cache statistics to ensure efficient operation:

```bash
ckb status
```

### Run Doctor Regularly

```bash
ckb doctor
```

Fix any issues before they impact queries.

## Troubleshooting

### "Backend unavailable" errors

1. Check if the backend is installed
2. Run `ckb doctor` to diagnose
3. Check backend-specific configuration in `.ckb/config.json`

### Stale results

1. Check repository state with `ckb status`
2. Regenerate SCIP index if stale
3. Clear cache: `ckb cache clear`

### Slow queries

1. Ensure SCIP index exists (fastest backend)
2. Reduce query scope
3. Lower result limits
4. Check if LSP server is responsive

## Next Steps

- [[Federation]] - Cross-repository queries and unified visibility
- [[API Reference]] - Detailed API documentation
- [[Configuration]] - All configuration options, MODULES.toml format, and ADR workflow
- [[Architecture]] - How CKB works internally
