# Index Management

CKB uses SCIP indexes to provide fast, accurate code intelligence. This guide explains how indexing works and the various ways to keep your index fresh.

## Quick Reference

| Method | Trigger | Latency | Best For |
|--------|---------|---------|----------|
| [Manual](#manual-indexing) | `ckb index` | Immediate | Scripts, one-off updates |
| [Index Watch](#standalone-index-watch) | Polling | Configurable | Non-MCP auto-refresh (v7.5) |
| [MCP Watch](#mcp-watch-mode) | Polling | Configurable | Claude Code / Cursor sessions |
| [File Watcher](#daemon-file-watcher) | Git events | ~5s | Always-on daemon |
| [Webhook API](#webhook-api) | HTTP POST | Immediate | CI/CD triggers (v7.5) |
| [Scheduler](#daemon-scheduler) | Cron/interval | Variable | Nightly builds, maintenance |

---

## How Indexing Works

### What is a SCIP Index?

SCIP (Source Code Intelligence Protocol) is a format for storing code intelligence data—symbols, definitions, references, and call graphs. CKB uses SCIP indexes as its primary backend for fast, accurate queries.

Without an index, CKB falls back to tree-sitter parsing (fast tier), which provides basic navigation but lacks cross-file references.

### Index Generation

When you run `ckb index`, CKB:

1. **Detects your language** based on marker files
2. **Checks if an indexer is installed** (shows install command if not)
3. **Runs the indexer** to generate `.scip/index.scip`
4. **Stores metadata** in `.ckb/index-meta.json`

```bash
# Auto-detect language and index
ckb index

# Force specific language
ckb index --lang go

# Preview without executing
ckb index --dry-run
```

### Language Detection

CKB auto-detects languages by looking for these marker files:

| Language | Marker Files |
|----------|--------------|
| Go | `go.mod` |
| TypeScript/JS | `package.json` |
| Python | `requirements.txt`, `setup.py`, `pyproject.toml` |
| Rust | `Cargo.toml` |
| Java/Kotlin | `pom.xml`, `build.gradle`, `build.gradle.kts` |
| C/C++ | `CMakeLists.txt`, `Makefile`, `compile_commands.json` |
| Dart | `pubspec.yaml` |
| Ruby | `Gemfile` |
| C# | `*.csproj`, `*.sln` |
| PHP | `composer.json` |

### Supported Indexers

| Language | Indexer | Install Command |
|----------|---------|-----------------|
| Go | scip-go | `go install github.com/sourcegraph/scip-go@latest` |
| TypeScript/JS | scip-typescript | `npm install -g @sourcegraph/scip-typescript` |
| Python | scip-python | `pip install scip-python` |
| Rust | rust-analyzer | `rustup component add rust-analyzer` |
| Java | scip-java | `cs install scip-java` |
| Kotlin | scip-java | Gradle plugin integration |
| C/C++ | scip-clang | Download from releases |
| Dart | scip_dart | `dart pub global activate scip_dart` |
| Ruby | scip-ruby | Download from releases |
| C# | scip-dotnet | `dotnet tool install --global scip-dotnet` |
| PHP | scip-php | `composer require --dev davidrjenni/scip-php` |

See [[Language-Support]] for detailed installation and configuration.

### Index Metadata

Index state is tracked in `.ckb/index-meta.json`:

```json
{
  "version": 1,
  "createdAt": "2024-12-21T12:00:00Z",
  "commitHash": "abc123...",
  "repoStateId": "...",
  "fileCount": 150,
  "duration": "2.1s",
  "indexer": "scip-go"
}
```

### Incremental vs Full Indexing

**Go projects (v7.3+)** support incremental indexing—only changed files are processed:

```bash
# Incremental by default (Go only)
ckb index

# Force full reindex
ckb index --force
```

**Incremental output:**
```
Incremental Index Complete
--------------------------
Files:   3 modified, 1 added, 0 deleted
Symbols: 15 added, 8 removed
Time:    1.2s
```

**Accuracy trade-offs:**

| Query Type | After Incremental | After Full |
|------------|-------------------|------------|
| Go to definition | Always accurate | Always accurate |
| Find refs FROM changed files | Always accurate | Always accurate |
| Find refs TO changed symbols | May be stale | Always accurate |
| Callees (outgoing) | Always accurate | Always accurate |
| Callers (incoming) | May be stale | Always accurate |

Use `--force` when you need 100% accurate reverse references. See [[Incremental-Indexing]] for details.

---

## Keeping Your Index Fresh

### Which Method Should I Use?

```
Are you using an AI assistant (Claude Code, Cursor)?
  ├─ Yes → Use MCP Watch Mode (ckb mcp --watch)
  └─ No
       │
       ├─ Want auto-refresh without daemon? → Use Index Watch (ckb index --watch)
       │
       ├─ Running a server/daemon? → Use File Watcher or Webhook API
       │
       ├─ CI/CD pipeline? → Use Webhook API or manual (ckb index)
       │
       └─ One-off update? → Use manual (ckb index)
```

---

### Manual Indexing

The simplest approach—run `ckb index` when you need fresh data.

```bash
# Index (skips if already fresh)
ckb index

# Force re-index even if fresh
ckb index --force

# Preview what would happen
ckb index --dry-run

# Specify language manually
ckb index --lang typescript
```

**Smart Indexing (v7.2):**

CKB tracks freshness automatically. When you run `ckb index`:

- **Fresh**: Skips with "Index is current (HEAD = abc1234)"
- **Stale**: Shows "Index is stale: 3 commit(s) behind HEAD"
- **Uncommitted changes**: Shows "Index is stale: uncommitted changes detected"

**Flags:**

| Flag | Description |
|------|-------------|
| `--force` | Re-index even if current |
| `--dry-run` | Show command without executing |
| `--lang` | Override language detection |
| `--compdb` | Path to compile_commands.json (C/C++) |
| `--watch` | Watch for changes and auto-reindex (v7.5) |
| `--watch-interval` | Polling interval (min 5s, max 5m, default 30s) (v7.5) |

---

### Standalone Index Watch

**New in v7.5:** Watch for changes without running MCP or daemon:

```bash
# Watch with default 30s interval
ckb index --watch

# Custom interval (min 5s, max 5m)
ckb index --watch --watch-interval 15s
ckb index --watch --watch-interval 1m
```

**How it works:**
- Polls for git commits at the specified interval
- Detects new commits by comparing HEAD to last indexed commit
- Runs incremental update for Go projects, shows staleness for others
- Graceful shutdown on Ctrl+C (SIGINT/SIGTERM)

**Output:**
```
Watching for changes... (polling every 30s, Ctrl+C to stop)

Changes detected (commit abc1234 -> def5678)
Incremental Index Complete
--------------------------
Files:   2 modified, 0 added, 0 deleted
Symbols: 8 added, 3 removed
Time:    0.8s

Watching for changes...
```

**When to use:**
- Development without MCP or daemon
- Testing index refresh behavior
- Lightweight auto-refresh for non-AI workflows

---

### MCP Watch Mode

For AI assistant sessions, use watch mode to auto-refresh while you work:

```bash
# Default 30s interval
ckb mcp --watch

# Custom interval (v7.5)
ckb mcp --watch --watch-interval 15s
ckb mcp --watch --watch-interval 1m
```

**How it works:**
- Polls at the specified interval (default 30s, min 5s, max 5m)
- Checks index freshness against current repo state
- If stale (commits behind or uncommitted changes), triggers reindex
- Uses lock file to prevent conflicts with manual `ckb index`
- Logs activity to stderr

**When to use:**
- Long-running MCP sessions with Claude Code, Cursor, etc.
- When you want hands-off index maintenance during development

**Limitations:**
- Single-repo only (one repo per MCP session)

---

### Daemon File Watcher

For always-on scenarios, the daemon can watch for git changes:

```bash
# Start daemon
ckb daemon start

# Check what's being watched
ckb daemon status
```

**What it monitors:**
- `.git/HEAD` — Branch changes
- `.git/index` — Staged file changes

**Configuration** (`.ckb/config.json`):

```json
{
  "daemon": {
    "watch": {
      "enabled": true,
      "debounceMs": 5000,
      "ignorePatterns": [
        "*.log",
        "node_modules/**",
        ".git/objects/**"
      ]
    }
  }
}
```

| Setting | Default | Description |
|---------|---------|-------------|
| `enabled` | true | Enable file watching |
| `debounceMs` | 5000 | Wait time (ms) after last change |
| `ignorePatterns` | [...] | Glob patterns to ignore |

**How debouncing works:**
Multiple rapid changes are batched. The watcher waits `debounceMs` after the last change before triggering refresh. This prevents redundant reindexes during active editing.

**When to use:**
- Shared development servers
- Always-on daemon scenarios
- When you need faster refresh than MCP watch mode (~5s vs ~30s)

See [[Daemon-Mode]] for full documentation.

---

### Webhook API

**New in v7.5:** Trigger index refresh via HTTP for CI/CD integration:

```bash
# Trigger incremental refresh
curl -X POST http://localhost:9120/api/v1/refresh

# Force full reindex
curl -X POST http://localhost:9120/api/v1/refresh \
  -H "Content-Type: application/json" \
  -d '{"full": true}'

# Specify repository
curl -X POST http://localhost:9120/api/v1/refresh \
  -H "Content-Type: application/json" \
  -d '{"repo": "/path/to/repo"}'
```

**Request body:**

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `full` | bool | false | Force full reindex instead of incremental |
| `repo` | string | (first watched) | Repository path |

**Response:**

```json
{
  "status": "queued",
  "repo": "/path/to/repo",
  "type": "incremental"
}
```

Status values:
- `queued` — Refresh started in background
- `already_queued` — Refresh already in progress
- `error` — Request failed (see `error` field)

**Webhook events:**

When refresh completes, the daemon emits an `index.updated` webhook event:

```json
{
  "type": "index.updated",
  "source": "/path/to/repo",
  "data": {
    "type": "incremental",
    "filesChanged": 3,
    "duration": "1.2s"
  }
}
```

**When to use:**
- CI/CD pipelines that need to trigger refresh
- Post-deploy hooks
- Custom automation scripts

See [[Daemon-Mode]] for webhook configuration.

---

### Daemon Scheduler

For predictable, time-based refresh:

```bash
# List schedules
ckb daemon schedule list

# Run a schedule now
ckb daemon schedule run <schedule-id>

# Enable/disable
ckb daemon schedule enable <schedule-id>
ckb daemon schedule disable <schedule-id>
```

**Schedule expressions:**

```
# Cron syntax
*/5 * * * *     # Every 5 minutes
0 */4 * * *     # Every 4 hours
0 2 * * *       # Daily at 2 AM
0 0 * * 0       # Weekly on Sunday

# Interval syntax
every 30m       # Every 30 minutes
every 4h        # Every 4 hours
daily at 02:00  # Daily at 2 AM
```

**Task types:**

| Type | Description |
|------|-------------|
| `refresh` | Re-index a repository |
| `federation_sync` | Sync federation members |
| `cleanup` | Clean old cache/logs |
| `health_check` | Check system health |
| `compaction` | Database maintenance (v7.3) |

**When to use:**
- Nightly/hourly CI builds
- Database maintenance (compaction)
- Federation sync

---

### CI/CD Integration

For pipelines, use manual indexing with caching:

```yaml
# .github/workflows/ckb.yml
- name: Cache CKB
  uses: actions/cache@v4
  with:
    path: .ckb/
    key: ckb-${{ runner.os }}-${{ github.sha }}
    restore-keys: |
      ckb-${{ runner.os }}-

- name: Index
  run: ckb index
```

**Strategies:**

| Strategy | Command | Use Case |
|----------|---------|----------|
| Smart | `ckb index` | Most PR checks (skips if fresh) |
| Force | `ckb index --force` | Nightly builds, guaranteed fresh |
| Webhook | `POST /api/v1/refresh` | Remote trigger via daemon (v7.5) |
| Incremental | `ckb index` (Go) | Fast PR checks |

**Async refresh** for long-running jobs:

```yaml
- name: Start Async Refresh
  run: |
    JOB_ID=$(curl -s -X POST http://localhost:8080/architecture/refresh \
      -H "Content-Type: application/json" \
      -d '{"async": true}' | jq -r '.jobId')
    echo "job_id=$JOB_ID" >> $GITHUB_OUTPUT
```

See [[CI-CD-Integration]] for complete workflow examples.

---

## Understanding Index Freshness

### How Staleness is Detected

CKB tracks a composite **repoStateId**:

```
repoStateId = hash(
  headCommit +
  stagedDiffHash +
  workingTreeDiffHash +
  untrackedListHash
)
```

This captures:
- Current HEAD commit
- Staged changes (git add)
- Unstaged working tree changes
- Untracked files

When `repoStateId` differs from the indexed state, the index is stale.

### Staleness Levels

For architectural data (ownership, hotspots, decisions):

| Level | Condition | Action |
|-------|-----------|--------|
| **fresh** | < 7 days, < 50 commits | Use as-is |
| **aging** | 7-30 days or 50-200 commits | Use with warning |
| **stale** | 30-90 days or 200-500 commits | Suggest refresh |
| **obsolete** | > 90 days or > 500 commits | Require refresh |

### Status Output

Check index status with:

```bash
ckb status
```

**Fresh:**
```
Index Status:
  ✓ Up to date (HEAD = abc1234)
  Files: 150
```

**Stale (v7.5 enhanced output):**
```
Index Status:
  ⚠ 5 commits behind HEAD + uncommitted changes
  Index age: 2 hours
  Run 'ckb index' to refresh.
```

**MCP getStatus response (v7.5):**

The MCP `getStatus` tool now includes index staleness info:

```json
{
  "index": {
    "exists": true,
    "fresh": false,
    "commitsBehind": 5,
    "hasUncommitted": true,
    "indexAge": "2 hours",
    "reason": "5 commit(s) behind HEAD + uncommitted changes"
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `exists` | bool | Whether an index file exists |
| `fresh` | bool | Whether the index is up to date |
| `commitsBehind` | int | Number of commits since last index |
| `hasUncommitted` | bool | Whether there are uncommitted changes |
| `indexAge` | string | Human-readable age (e.g., "2 hours") |
| `reason` | string | Staleness reason when not fresh |

### The Lock File

CKB uses `.ckb/index.lock` to prevent concurrent indexing:

- Created when indexing starts
- Uses `flock` for file locking
- Automatically released on process exit
- Stale locks from crashed processes are detected and removed

If you see "waiting for lock" messages:
1. Another indexing process is running, or
2. A previous process crashed (lock will be auto-removed)

---

## Troubleshooting

### "Index always stale"

1. **Enable watch mode**: `ckb mcp --watch`
2. **Check for uncommitted changes**: The index tracks working tree state
3. **Use daemon file watcher** for faster refresh

### "Watch mode not detecting changes"

1. **Verify daemon is running**: `ckb daemon status`
2. **Check watcher config**: Ensure `watch.enabled: true`
3. **Changes must be in git**: Commit or stage your changes
4. **Check ignore patterns**: May be too broad

### "Lock file issues"

1. **Another process running**: Wait for it to complete
2. **Stale lock**: Will be auto-removed (process crashed)
3. **Manual removal**: `rm .ckb/index.lock` (only if sure nothing is running)

### "Incremental accuracy concerns"

Incremental indexing trades some accuracy for speed:
- **Forward references** (what this symbol uses): Always accurate
- **Reverse references** (who uses this symbol): May be stale

For 100% accuracy:
```bash
ckb index --force
```

### "Indexer not found"

Check if the indexer is installed:
```bash
ckb doctor --tier standard
```

This shows which languages are ready and provides install commands for missing indexers.

### "Legacy index" message

If you see "legacy index - run 'ckb index' to enable freshness tracking":

Your index was created before v7.2 and doesn't have freshness metadata. Run `ckb index` once to upgrade it. This is a one-time operation.

### "Refresh already in progress"

If the webhook API returns `already_queued`:

```json
{"status": "already_queued", "repo": "/path/to/repo", "type": "incremental"}
```

A refresh is already running for this repository. CKB deduplicates rapid requests to prevent redundant work. Wait for the current refresh to complete.

---

## Advanced Topics

### Non-Git Repositories

CKB's freshness tracking is optimized for git repositories. For non-git repos:

- **No commit tracking**: Can't detect "commits behind"
- **Time-based fallback**: Index is considered stale after 24 hours
- **Manual refresh**: Use `ckb index --force` or scheduled refreshes

```bash
# For non-git repos, schedule periodic refresh
ckb daemon schedule add --type refresh --interval "every 4h" --repo /path/to/repo
```

### Debouncing vs Polling

CKB uses different strategies depending on the refresh method:

| Method | Strategy | Behavior |
|--------|----------|----------|
| `ckb index --watch` | Polling | Checks every N seconds (configurable) |
| `ckb mcp --watch` | Polling | Checks every N seconds (configurable) |
| Daemon file watcher | Debouncing | Waits for quiet period after changes |

**Polling** (CLI watch modes):
- Simple timer-based check
- Configurable interval (5s-5m)
- Lower CPU when idle, predictable latency

**Debouncing** (Daemon watcher):
- Monitors `.git/HEAD` and `.git/index` for changes
- Waits `debounceMs` (default 5000ms) after last change
- Batches rapid changes into single refresh
- Configure in `.ckb/config.json`:

```json
{
  "daemon": {
    "watch": {
      "debounceMs": 5000
    }
  }
}
```

### Automatic Fallback Behavior

When incremental indexing fails, CKB automatically falls back to full reindex:

```
Incremental not possible: no previous index state
Starting full reindex...
```

This happens when:
- No previous index exists
- Schema version mismatch (after CKB upgrade)
- Git history is unavailable
- >50% of files changed (incremental overhead exceeds full cost)

The fallback is automatic and transparent—you don't need to intervene.

### GitHub Actions Webhook Integration

Trigger index refresh after deployment:

```yaml
# .github/workflows/deploy.yml
name: Deploy and Refresh Index

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy application
        run: ./deploy.sh

      - name: Trigger CKB index refresh
        run: |
          curl -X POST https://your-ckb-server:9120/api/v1/refresh \
            -H "Authorization: Bearer ${{ secrets.CKB_API_TOKEN }}" \
            -H "Content-Type: application/json" \
            -d '{"repo": "/path/to/deployed/repo"}'
        continue-on-error: true  # Don't fail deploy if refresh fails
```

For self-hosted runners with local daemon:

```yaml
      - name: Trigger local CKB refresh
        run: |
          curl -X POST http://localhost:9120/api/v1/refresh \
            -d '{"full": true}'  # Force full after deploy
```

---

## See Also

- [[Incremental-Indexing]] — Deep dive on incremental indexing, transitive invalidation
- [[Daemon-Mode]] — Full daemon documentation, webhooks, HTTP API
- [[Language-Support]] — Indexer installation, language-specific tips
- [[CI-CD-Integration]] — Complete GitHub Actions workflows
- [[Configuration]] — All configuration options
