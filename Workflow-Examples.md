# Workflow Examples

Production-ready CI/CD workflows for GitHub Actions, GitLab CI, and local git hooks.

All workflow files are available in the [`examples/`](https://github.com/SimplyLiz/CodeMCP/tree/master/examples) directory of the repository.

> **Want to enforce code standards?** See [[Quality Gates]] for configuring thresholds, warn vs fail modes, and combining multiple gates.

---

## Quick Install

```bash
# GitHub Actions - copy all workflows
cp examples/github-actions/*.yml .github/workflows/

# GitLab CI
cp examples/gitlab-ci/.gitlab-ci.yml .gitlab-ci.yml

# Git hooks
cp examples/hooks/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

---

## Table of Contents

### GitHub Actions

| Workflow | File | Purpose |
|----------|------|---------|
| [**PR Review**](#pr-review) | `pr-review.yml` | **Recommended** — unified review with 21 checks, PR comment, SARIF |
| [Starter Template](#starter-template) | `starter-template.yml` | Modular template, delete sections you don't need |
| [Full Showcase](#full-showcase) | `full-showcase.yml` | Complete demo — all features, CKB's own workflow |
| [Impact Comment](#impact-comment) | `impact-comment.yml` | Simple PR comment widget (minimal setup) |
| [Impact Analysis](#impact-analysis) | `impact-analysis.yml` | Full impact analysis with risk gates |
| [PR Analysis](#pr-analysis) | `pr-analysis.yml` | Legacy — risk assessment via HTTP API |
| [Scheduled Refresh](#scheduled-refresh) | `scheduled-refresh.yml` | Daily architecture model updates |
| [Incremental Indexing](#incremental-indexing) | `incremental-indexing.yml` | Fast CI with cached incremental indexes |
| [Complexity Gate](#complexity-gate) | `complexity-gate.yml` | Block PRs exceeding complexity thresholds |
| [Affected Tests](#affected-tests) | `affected-tests.yml` | Run only tests affected by changes |
| [Dead Code Detection](#dead-code-detection) | `dead-code-detection.yml` | Weekly scan for unused code |
| [Hotspot Monitor](#hotspot-monitor) | `hotspot-monitor.yml` | Track and alert on code hotspots |
| [CODEOWNERS Sync](#codeowners-sync) | `codeowners-sync.yml` | Auto-update CODEOWNERS from git history |
| [Contract Check](#contract-check) | `contract-check.yml` | Detect cross-boundary API changes |
| [Doc Quality](#doc-quality) | `doc-quality.yml` | Documentation coverage and staleness |
| [Risk Audit](#risk-audit) | `risk-audit.yml` | 8-factor codebase risk analysis |
| [Slack Notifications](#slack-notifications) | `slack-notifications.yml` | Team alerts for high-risk changes |
| [Reusable Analysis](#reusable-analysis) | `reusable-analysis.yml` | Organization-wide standardized workflow |
| [Eval Suite](#eval-suite) | `eval-suite.yml` | Regression testing for search quality |
| [Coupling Analysis](#coupling-analysis) | `coupling-analysis.yml` | Detect co-change patterns and missing files |
| [Language Quality](#language-quality) | `language-quality.yml` | Per-language indexer quality metrics |
| [Telemetry Dead Code](#telemetry-dead-code) | `telemetry-dead-code.yml` | Production-aware dead code detection |

### Other Platforms

| Platform | Files | Purpose |
|----------|-------|---------|
| [GitLab CI](#gitlab-ci) | `gitlab-ci/.gitlab-ci.yml` | Complete GitLab CI/CD configuration |
| [Git Hooks](#git-hooks) | `hooks/pre-commit`, `hooks/pre-push` | Local pre-commit and pre-push validation |
| [Pre-commit Framework](#pre-commit-framework) | `hooks/.pre-commit-config.yaml` | pre-commit.com integration |
| [Husky + lint-staged](#husky--lint-staged) | `hooks/husky-pre-commit`, `hooks/ckb-check.js` | Node.js project integration |

### Best Practices

| Section | Topics |
|---------|--------|
| [Security Hardening](#security-hardening) | SHA pinning, minimal permissions, OIDC |
| [Caching Strategy](#caching-strategy) | Restore-keys, conditional caching |
| [Job Outputs vs Artifacts](#job-outputs-vs-artifacts) | When to use each |
| [Reusable Workflows](#reusable-workflows) | Secrets inherit, workflow outputs |
| [Composite Actions](#composite-actions) | Local CKB setup action |
| [Performance Tips](#performance-tips) | Indexing, caching, parallelization |

---

## PR Review

**File:** [`examples/github-actions/pr-review.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/pr-review.yml)

The recommended workflow for PR review. Runs `ckb review` with all 21 quality checks: breaking changes, secrets, tests, complexity, code health, coupling gaps, hotspots, risk scoring, critical paths, traceability, reviewer independence, generated file detection, change classification, PR split suggestion, dead code, unwired modules, test gaps, blast radius, comment drift, format consistency, and bug patterns.

### What It Does

- Runs `ckb review --ci` and captures JSON output (verdict, score, findings)
- Emits GitHub Actions inline annotations (warnings on changed files)
- Posts a markdown PR comment with checks table, key risks, and collapsible details
- Optionally uploads SARIF to GitHub Code Scanning
- Writes a job summary table
- Fails the pipeline based on review verdict

### How to Use

1. Copy `examples/github-actions/pr-review.yml` to `.github/workflows/pr-review.yml`
2. Customize the `fail-on` level, checks, and critical paths
3. The workflow runs automatically on PR open/update

### GitHub Action Alternative

Instead of the full workflow, use the composite action for simpler setup:

```yaml
- uses: SimplyLiz/CodeMCP/action/ckb-review@main
  with:
    fail-on: 'error'
    comment: 'true'
    sarif: 'true'
    critical-paths: 'drivers/**'
```

See [[Code Review]] for full documentation of checks, policy, and output formats.

---

## Starter Template

**File:** [`examples/github-actions/starter-template.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/starter-template.yml)

A modular CI workflow with all CKB features as optional sections. Copy this file and delete the sections you don't need.

### How to Use

1. Copy the file to `.github/workflows/ckb.yml`
2. Delete sections you don't need (each marked with `###`)
3. Adjust thresholds in the `env:` block
4. Commit and push

### Features Included

Each feature is a self-contained section you can keep or remove:

| Section | Description | Delete if... |
|---------|-------------|--------------|
| Impact Analysis | Shows what symbols changed and their dependencies | You only want basic metrics |
| Complexity Check | Warns/fails on high complexity code | You don't enforce complexity |
| Coupling Check | Warns when related files are missing | You don't track co-changes |
| Hotspot Check | Flags changes to volatile files | You don't track hotspots |
| Suggested Reviewers | Auto-assigns based on ownership | You assign reviewers manually |
| PR Comment | Posts beautiful summary comment | You prefer step summaries only |
| Quality Gates | Fails on configurable risk level | You want warnings only |

### Configuration

All thresholds are configured via environment variables at the top:

```yaml
env:
  MAX_CYCLOMATIC: 15        # Cyclomatic complexity limit
  MAX_COGNITIVE: 20         # Cognitive complexity limit
  COUPLING_THRESHOLD: 0.7   # How related files must be (0.0-1.0)
  FAIL_ON_RISK: critical    # Risk level to fail on
  DEAD_CODE_THRESHOLD: 0.9  # Dead code confidence threshold
```

### Example: Minimal Setup

Keep only Impact Analysis and PR Comment for basic visibility:

```yaml
# Delete these sections from the template:
# - Complexity Check
# - Coupling Check
# - Hotspot Check
# - Suggested Reviewers
# - Quality Gates
```

### Example: Strict Quality Gate

Keep everything and tighten thresholds:

```yaml
env:
  MAX_CYCLOMATIC: 10        # Stricter than default
  MAX_COGNITIVE: 15
  FAIL_ON_RISK: high        # Fail on high risk, not just critical
```

### Triggers

- `pull_request` - Runs on all PRs
- `workflow_dispatch` - Manual trigger for testing

### When to Use

Use this template when you want:
- A starting point that's easy to customize
- All features available to pick from
- Clear documentation of what each section does

For a non-modular reference, see [Full Showcase](#full-showcase).

---

## Full Showcase

**File:** [`examples/github-actions/full-showcase.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/full-showcase.yml)

The complete feature demonstration workflow - this is the actual workflow CKB uses on itself. It showcases every feature in a single, comprehensive workflow.

### Features Included

- Risk scoring with badges
- Blast radius analysis
- Complexity gates
- Coupling analysis
- Contract detection (protobuf, GraphQL, OpenAPI)
- Dead code detection
- Ownership drift
- Suggested reviewers with auto-assignment
- Eval suite (regression testing)
- Language quality metrics
- Beautiful PR comments with collapsible sections

### Example PR Comment

The showcase generates rich PR comments with badges, linked files, and collapsible sections:

```markdown
## CKB Analysis

[![MEDIUM-45%](https://img.shields.io/badge/MEDIUM-45%25-f39c12?style=for-the-badge)] ![Files-12](https://img.shields.io/badge/Files-12-3498db?style=flat-square) ![+450](https://img.shields.io/badge/%2B450-2ecc71?style=flat-square) ![-120](https://img.shields.io/badge/−120-e74c3c?style=flat-square)

> 🎯 5 changed → 23 affected · 🔥 2 hotspots · ⚠️ 3 risk · 📊 1 complex

**Risk factors:** Touches 2 hotspot(s) • Spans 3 modules

👥 Suggested: **@api-team** (67%), **@jane-doe** (45%)

| Metric | Value | |
|:-------|------:|:-:|
| Impact Analysis | 5 symbols → 23 affected | 🟡 |
| Doc Coverage | 78% | ✅ |
| Complexity | 1 violations | ⚠️ |
| Blast Radius | 2 modules, 8 files | ⚠️ |

<details>
<summary>🎯 Change Impact Analysis · 🟡 MEDIUM · 5 changed → 23 affected</summary>

| Metric | Value |
|:-------|------:|
| Symbols Changed | 5 |
| Directly Affected | 12 |
| Transitively Affected | 23 |

**Symbols changed in this PR:**
- `ExecuteQuery` [modified] — `internal/query/engine.go`
- `ParseRequest` [modified] — `internal/api/handlers.go`

**Downstream symbols affected:**
*Direct callers (12):*
- `HandleSearch` in `internal/api`
- `RunBatchQuery` in `internal/batch`

</details>

<details>
<summary>📊 Complexity · 1 violations</summary>

| File | Cyclomatic | Cognitive |
|:-----|----------:|----------:|
| `internal/query/engine.go` | ⚠️ 18 | ⚠️ 24 |

</details>

---
Generated by CKB · Run details
```

### When to Use

Use this workflow when you want:
- The most comprehensive analysis possible
- A reference for building custom workflows
- To see all CKB features in action

### Triggers

- `pull_request: branches: [develop, main]`
- `schedule: '0 3 * * *'` (daily refresh)
- `workflow_dispatch` (manual with force option)

---

## Impact Comment

**File:** [`examples/github-actions/impact-comment.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/impact-comment.yml)

The simplest way to get CKB analysis on your PRs. Just 45 lines - posts impact analysis as a sticky PR comment.

### What It Does

1. Indexes the repository (with 24h cache)
2. Generates impact analysis in markdown format
3. Posts as a sticky PR comment (updates on each push)

### Example PR Comment

```markdown
## Change Impact Analysis 🟡

**Risk Level:** medium

### Summary
| Metric | Value |
|--------|-------|
| Symbols Changed | 5 |
| Directly Affected | 12 |
| Transitively Affected | 23 |
| Modules in Blast Radius | 2 |

### Changed Symbols
- `ExecuteQuery` in `internal/query/engine.go`
- `ParseRequest` in `internal/api/handlers.go`

### Recommendations
- ⚠️ Changes span multiple modules - consider splitting PR
- ℹ️ 2 hotspot files modified - extra review recommended
```

### When to Use

Use this workflow when you want:
- Minimal setup (just copy the file)
- Basic impact visibility without risk gates
- A starting point before adding more features

### Triggers

- `pull_request: [opened, synchronize]`

---

## Impact Analysis

**File:** [`examples/github-actions/impact-analysis.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/impact-analysis.yml)

Full change impact analysis with risk gates, automatic reviewer assignment, and PR comments.

### What It Does

1. Analyzes which symbols changed and their downstream impact
2. Posts detailed impact analysis as PR comment
3. Automatically requests reviewers based on code ownership
4. Fails CI if risk level is critical (configurable)
5. Caches index for faster subsequent runs

### Example PR Comment

Same as Impact Comment, plus automatic reviewer assignment.

### Risk Gate

The workflow fails if risk is critical:

```
::error::Critical risk detected. Manual review required.
## ⛔ Critical Risk Detected
This PR affects critical paths. Please review carefully.
```

### Outputs

The job exposes outputs for downstream jobs:

```yaml
outputs:
  risk: ${{ steps.impact.outputs.risk }}
  affected: ${{ steps.impact.outputs.affected }}
```

### When to Use

Use this workflow when you want:
- Impact analysis with automatic enforcement
- Reviewer auto-assignment
- A balance between simplicity and features

### Triggers

- `pull_request: [opened, synchronize, reopened]`
- `push: branches: [main, develop]`

---

## PR Analysis

**File:** [`examples/github-actions/pr-analysis.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/pr-analysis.yml)

Comprehensive pull request analysis that posts a detailed comment with risk assessment, suggested reviewers, and ownership drift warnings.

### What It Does

1. Analyzes all changed files in the PR
2. Calculates risk level based on impact and complexity
3. Identifies hotspots touched by the changes
4. Suggests reviewers based on code ownership
5. Detects CODEOWNERS drift
6. Posts a formatted comment on the PR

### Example PR Comment

```markdown
## CKB PR Analysis 🟡

### Summary
- **Files Changed:** 12
- **Lines Changed:** +450 / -120
- **Modules Affected:** 3
- **Hotspots Touched:** 2
- **Risk Level:** medium

### Risk Factors
- Touches 2 hotspot(s)
- Spans 3 modules
- Modifies API contract boundary

### Suggestions
- Extra review recommended for hotspot changes
- Consider splitting into smaller PRs

### Suggested Reviewers
- **@api-team** - Owns 8 of 12 changed files
- **@jane-doe** - Recent contributor to auth module
- **@security-team** - Changes affect authentication

### ⚠️ Ownership Drift Detected
3 file(s) in this PR have significant ownership drift. Consider updating CODEOWNERS.

---
*Generated by CKB*
```

### Triggers

- `pull_request: [opened, synchronize, reopened]`

---

## Scheduled Refresh

**File:** [`examples/github-actions/scheduled-refresh.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/scheduled-refresh.yml)

Daily job that refreshes CKB's architectural model, recomputes hotspots, and generates reports.

### What It Does

1. Runs full repository indexing
2. Refreshes module detection
3. Recomputes hotspot rankings
4. Generates architecture report artifact
5. Optionally commits `.ckb/` cache for faster queries

### Artifacts Generated

- `architecture.json` - Full architecture data
- `hotspots.json` - Current hotspot rankings
- `drift.json` - Ownership drift analysis
- `ARCHITECTURE_REPORT.md` - Human-readable summary

### Triggers

- `schedule: '0 2 * * *'` (daily at 2 AM UTC)
- `workflow_dispatch` (manual with scope/force options)

---

## Incremental Indexing

**File:** [`examples/github-actions/incremental-indexing.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/incremental-indexing.yml)

Optimized workflow using incremental indexing for fast CI runs.

### What It Does

1. Restores cached `.ckb/` directory from previous runs
2. Uses incremental indexing for PRs (processes only changed files)
3. Uses full indexing for main branch pushes (maximum accuracy)
4. Caches results for next run

### Performance

| Scenario | Full Index | Incremental |
|----------|------------|-------------|
| Large Go project (10k files) | ~60s | ~2-5s |
| Typical PR (5-10 files) | ~60s | ~1-2s |
| Single file hotfix | ~60s | <1s |

### Triggers

- `pull_request`
- `push: branches: [main]`

---

## Complexity Gate

**File:** [`examples/github-actions/complexity-gate.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/complexity-gate.yml)

Quality gate that fails PRs when changed files exceed complexity thresholds.

### What It Does

1. Identifies source files changed in the PR
2. Measures cyclomatic and cognitive complexity for each
3. Compares against configurable thresholds
4. Posts detailed report as PR comment
5. Fails the check if any file exceeds thresholds

### Example PR Comment

```markdown
## Complexity Analysis

### Violations

- `internal/query/engine.go`: Cyclomatic complexity 23 exceeds 15
- `internal/query/engine.go`: Cognitive complexity 31 exceeds 20

### Warnings

- `internal/api/handlers.go`: Cyclomatic complexity 13 approaching limit

<details>
<summary>Thresholds</summary>

- Cyclomatic complexity: 15
- Cognitive complexity: 20
- Total file complexity: 100

</details>

---
*Generated by CKB*
```

### Default Thresholds

| Metric | Default | Environment Variable |
|--------|---------|---------------------|
| Cyclomatic | 15 | `MAX_CYCLOMATIC` |
| Cognitive | 20 | `MAX_COGNITIVE` |
| Total file | 100 | `MAX_FILE_COMPLEXITY` |

### Triggers

- `pull_request: [opened, synchronize, reopened]`

---

## Affected Tests

**File:** [`examples/github-actions/affected-tests.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/affected-tests.yml)

Smart test selection that runs only tests affected by code changes.

### What It Does

1. Analyzes which code paths changed in the PR
2. Maps changes to affected tests using multiple strategies
3. Runs only affected tests per language (Go, JS/TS, Python)
4. Reports which tests were run and why

### Test Selection Strategies

| Strategy | Accuracy | Requirements |
|----------|----------|--------------|
| `coverage` | Highest | Coverage file from previous run |
| `imports` | High | SCIP index |
| `naming` | Medium | Naming conventions (e.g., `foo.go` → `foo_test.go`) |

### Example Summary

```markdown
## Affected Tests Summary

**Strategy:** coverage
**Tests run:** 12

<details>
<summary>Test files</summary>

- `internal/query/engine_test.go`
- `internal/query/parser_test.go`
- `internal/api/handlers_test.go`

</details>
```

### Triggers

- `pull_request: [opened, synchronize, reopened]`

---

## Dead Code Detection

**File:** [`examples/github-actions/dead-code-detection.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/dead-code-detection.yml)

Weekly scan for potentially unused code.

### What It Does

1. Scans repository for unused functions, types, and variables
2. Filters by confidence threshold (default 90%)
3. Generates detailed report with file locations
4. Creates GitHub issue if significant dead code found
5. Updates existing issue on subsequent runs

### Example Report

```markdown
# Dead Code Detection Report

**Run Date:** 2025-01-15
**Threshold:** 0.9

## Summary

- **Total candidates found:** 23

## High Confidence Candidates (>95%)

| File | Symbol | Type | Confidence |
|------|--------|------|------------|
| `internal/legacy/old_handler.go` | HandleV1Request | function | 98% |
| `internal/utils/deprecated.go` | FormatOldDate | function | 97% |

---
*Generated by CKB*
```

### Triggers

- `schedule: '0 3 * * 1'` (weekly on Mondays at 3 AM UTC)
- `workflow_dispatch` (manual with threshold/limit options)

---

## Hotspot Monitor

**File:** [`examples/github-actions/hotspot-monitor.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/hotspot-monitor.yml)

Continuous monitoring of code hotspots with alerts.

### What It Does

1. Computes current hotspot rankings (churn × complexity)
2. Compares against historical baseline
3. On PRs: warns if changes touch hotspot files
4. On schedule: creates alert issues if hotspots worsen
5. Tracks trends over time via artifacts

### Example PR Warning

```markdown
### Hotspot Warning

This PR modifies the following hotspot files:

- `internal/query/engine.go` (score: 0.89)
- `internal/api/handlers.go` (score: 0.72)

Extra review recommended for changes to high-churn files.
```

### Triggers

- `schedule: '0 5 * * *'` (daily at 5 AM UTC)
- `pull_request: [opened, synchronize]`
- `workflow_dispatch`

---

## CODEOWNERS Sync

**File:** [`examples/github-actions/codeowners-sync.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/codeowners-sync.yml)

Automated CODEOWNERS maintenance based on git history.

### What It Does

1. Analyzes git history to determine actual file ownership
2. Compares with declared CODEOWNERS rules
3. Generates suggested CODEOWNERS updates
4. Creates a PR with the proposed changes
5. Supports dry-run mode for preview

### Example PR Description

```markdown
# Ownership Drift Report

This PR updates CODEOWNERS based on actual commit history.

## Summary

- **Files with ownership drift:** 15
- **Significant changes:** 8

## Changes

| Path | Declared Owner | Actual Owner | Confidence |
|------|----------------|--------------|------------|
| `internal/api/` | @backend-team | @api-team | 87% |
| `internal/auth/oauth.go` | @backend-team | @security-team | 92% |

---
*Generated by CKB ownership analysis*
```

### Triggers

- `schedule: '0 4 * * 0'` (weekly on Sundays at 4 AM UTC)
- `workflow_dispatch` (manual with threshold/dry_run options)

---

## Contract Check

**File:** [`examples/github-actions/contract-check.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/contract-check.yml)

Detects changes to API contracts and warns about cross-boundary impact.

### What It Does

1. Identifies changed contract files (protobuf, OpenAPI, swagger)
2. Analyzes impact on downstream consumers
3. Generates contract change checklist
4. Fails if high-risk contract changes detected

### Example Report

```markdown
## Contract Change Analysis

This PR modifies API contract files. Cross-boundary impact analysis:

### `proto/api/v1/user.proto`

- **Visibility:** public
- **Known consumers:** 2
- **Risk level:** high

**Consumers:**
- frontend (high confidence)
- mobile-app (medium confidence)

**Risk factors:**
- Public contract with 2 known consumers
- Breaking field removal detected
```

### Triggers

- `pull_request` (on paths: `**/*.proto`, `**/openapi*.yaml`, etc.)

---

## Doc Quality

**File:** [`examples/github-actions/doc-quality.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/doc-quality.yml)

Enforces documentation coverage and detects stale symbol references.

### What It Does

1. Indexes documentation and code
2. Checks documentation coverage against threshold
3. Detects stale symbol references (renamed/deleted symbols)
4. Posts quality report as PR comment

### Example Report

```markdown
## Documentation Quality Report

### ✅ Coverage: 78% (threshold: 70%)

### ⚠️ Stale References: 3

The following documentation references symbols that may have changed:

- `docs/api.md:45`: UserService.authenticate (symbol renamed)
- `docs/guide.md:120`: handleRequest (symbol deleted)

---
*Generated by CKB documentation analysis*
```

### Triggers

- `pull_request` (on paths: `**/*.md`, `**/*.go`, `**/*.ts`, `**/*.py`)

---

## Risk Audit

**File:** [`examples/github-actions/risk-audit.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/risk-audit.yml)

Comprehensive 8-factor codebase risk analysis.

### Risk Factors

| Factor | Weight | Description |
|--------|--------|-------------|
| Complexity | 20% | Cyclomatic/cognitive complexity |
| Test Coverage | 20% | Percentage covered by tests |
| Bus Factor | 15% | Single-author code is risky |
| Security Sensitive | 15% | Auth/crypto/credential code |
| Staleness | 10% | Time since last modification |
| Error Rate | 10% | Runtime errors from telemetry |
| Coupling | 5% | Tightly coupled files |
| Churn | 5% | Frequency of changes |

### What It Does

1. Analyzes entire codebase for risk factors
2. Generates prioritized list of risky files
3. Identifies quick wins (low effort, high impact)
4. Creates GitHub issue for tracking
5. Uploads detailed report as artifact

### Example Report

```markdown
# Risk Audit Report

## Summary

| Risk Level | Count |
|------------|-------|
| 🔴 Critical | 3 |
| 🟠 High | 12 |
| 🟡 Medium | 45 |

## Critical Risk Files

| File | Score | Top Factors |
|------|-------|-------------|
| `internal/auth/login.go` | 82 | security_sensitive, complexity |
| `internal/api/legacy.go` | 78 | bus_factor, staleness |

## Quick Wins

- **Add tests**: `internal/auth/login.go` (effort: medium, impact: high)
- **Add second reviewer**: `internal/core/engine.go` (effort: low, impact: high)
```

### Triggers

- `schedule: '0 6 * * 1'` (weekly on Mondays at 6 AM UTC)
- `workflow_dispatch`

---

## Slack Notifications

**File:** [`examples/github-actions/slack-notifications.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/slack-notifications.yml)

Team notifications for high-risk changes and daily summaries.

### What It Does

1. Analyzes PR risk level
2. Sends Slack alert for high/critical risk PRs
3. Sends daily summary with hotspot and dead code stats
4. Includes links to PR and action details

### Example Slack Message

```
🚨 High-Risk PR Detected

Repository: your-org/your-repo
Risk Level: critical

Files Changed: 23
Transitively Affected: 156

PR: #142 - Refactor authentication system
Author: jane-doe

Generated by CKB analysis
```

### Required Secret

- `SLACK_WEBHOOK_URL` - Slack incoming webhook URL

### Triggers

- `pull_request: [opened, synchronize]` (high-risk alerts)
- `schedule: '0 9 * * 1-5'` (daily summary, weekdays 9 AM UTC)

---

## Reusable Analysis

**File:** [`examples/github-actions/reusable-analysis.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/reusable-analysis.yml)

Standardized analysis workflow for organization-wide use.

### Usage

In your org's `.github` repo, place the workflow, then call from any repo:

```yaml
name: PR Analysis
on: [pull_request]

jobs:
  analyze:
    uses: your-org/.github/.github/workflows/reusable-analysis.yml@main
    with:
      risk_threshold: 'high'
      enable_complexity: true
      enable_ownership: true
      max_cyclomatic: 20
    secrets:
      token: ${{ secrets.GITHUB_TOKEN }}
```

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `risk_threshold` | string | `critical` | Risk level to fail on |
| `enable_complexity` | boolean | `true` | Enable complexity checking |
| `enable_ownership` | boolean | `true` | Enable ownership drift detection |
| `enable_reviewers` | boolean | `true` | Auto-request reviewers |
| `max_cyclomatic` | number | `15` | Maximum cyclomatic complexity |
| `max_cognitive` | number | `20` | Maximum cognitive complexity |
| `ckb_version` | string | `latest` | CKB version to install |

### Outputs

| Output | Description |
|--------|-------------|
| `risk_level` | Detected risk level |
| `files_changed` | Number of files changed |
| `complexity_violations` | Number of complexity violations |

---

## Eval Suite

**File:** [`examples/github-actions/eval-suite.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/eval-suite.yml)

Regression testing for CKB search quality. Ensures code intelligence accuracy doesn't degrade over time.

### What It Does

1. Loads test fixtures from `.ckb/fixtures/` directory
2. Runs queries against each fixture and compares to expected results
3. Calculates pass rate and identifies failed tests
4. Posts detailed report as PR comment
5. Fails CI if pass rate drops below threshold (default 90%)

### Example PR Comment

```markdown
## Eval Suite Results

### ✅ Pass Rate: 94% (47/50)

### Failed Tests

| Test | Expected | Actual | Reason |
|------|----------|--------|--------|
| `find-auth-handler` | `internal/auth/handler.go` | `internal/api/auth.go` | Wrong file matched |
| `reference-count` | 12 | 8 | Missing references |

<details>
<summary>Test Categories</summary>

- **navigation**: 15/15
- **references**: 18/20
- **search**: 14/15

</details>

---
*Generated by CKB eval suite*
```

### Fixture Format

Create JSON files in `.ckb/fixtures/`:

```json
{
  "id": "find-user-service",
  "category": "navigation",
  "query": "definition UserService",
  "expected": {
    "file": "internal/user/service.go",
    "symbol": "UserService"
  }
}
```

### Triggers

- `pull_request` (on code and fixture changes)
- `schedule: '0 4 * * 0'` (weekly on Sundays)
- `workflow_dispatch` (manual with threshold option)

---

## Coupling Analysis

**File:** [`examples/github-actions/coupling-analysis.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/coupling-analysis.yml)

Detects files that frequently change together. Catches incomplete changes and identifies refactoring opportunities.

### What It Does

**On Pull Requests:**
1. Analyzes files changed in the PR
2. Checks git history for co-change patterns
3. Warns if coupled files are missing from the PR
4. Posts comment with potentially missing files

**On Schedule:**
1. Analyzes all file coupling across the codebase
2. Identifies highly correlated file pairs
3. Finds "hub files" that couple with many others
4. Creates issue for refactoring candidates

### Example PR Comment

```markdown
## Coupling Analysis

### ⚠️ Potentially Missing Changes

These files frequently change together with files in this PR but were not included:

| Missing File | Usually Changed With | Correlation | Co-changes |
|--------------|---------------------|-------------|------------|
| `internal/user/repository.go` | `internal/user/service.go` | 85% | 12 |
| `internal/user/types.go` | `internal/user/service.go` | 78% | 8 |

### What This Means

Files with high coupling often need to change together. Consider:
- Are any changes missing from this PR?
- Should these files be refactored to reduce coupling?
- Is this an intentional partial change?
```

### Weekly Report

```markdown
# Weekly Coupling Report

## Highly Coupled File Pairs

| File A | File B | Correlation | Co-changes |
|--------|--------|-------------|------------|
| `internal/api/handler.go` | `internal/api/types.go` | 92% | 45 |
| `internal/auth/login.go` | `internal/auth/session.go` | 88% | 32 |

## Hub Files (appear in multiple couplings)

- `internal/api/handler.go` (8 couplings)
- `internal/core/engine.go` (6 couplings)
```

### Configuration

| Input | Default | Description |
|-------|---------|-------------|
| `min_correlation` | `0.7` | Minimum correlation threshold |
| `min_cochanges` | `5` | Minimum co-change count |

### Triggers

- `pull_request: [opened, synchronize, reopened]`
- `schedule: '0 5 * * 1'` (weekly on Mondays)
- `workflow_dispatch`

---

## Language Quality

**File:** [`examples/github-actions/language-quality.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/language-quality.yml)

Monitors indexer quality per language and alerts on degradation.

### What It Does

1. Runs `ckb doctor` to check indexer availability
2. Queries language quality metrics from CKB server
3. Tracks quality over time with baseline comparison
4. Detects degradation between runs
5. Creates alert issue for low quality languages

### Example Dashboard

```markdown
# Language Quality Dashboard

## Summary

**Overall Quality Score:** 85%

### Indexer Coverage

| Tier | Count | Description |
|------|-------|-------------|
| Tier 1 (SCIP) | 3 | Full semantic analysis |
| Tier 2 (LSP) | 2 | Go-to-definition, references |
| Tier 3 (Tree-sitter) | 4 | Syntax-based navigation |

### Environment Status

| Status | Count |
|--------|-------|
| ✅ Ready | 7 |
| ⚠️ Partial | 1 |
| ❌ Missing | 1 |

### Language Details

| Language | Quality | Tier | Status | Issues |
|----------|---------|------|--------|--------|
| Go | 95% | scip | ready | — |
| TypeScript | 92% | scip | ready | — |
| Python | 78% | lsp | ready | slow startup |
| Rust | 85% | scip | partial | missing rust-analyzer |

### ⚠️ Low Quality Languages

These languages have quality below 70%:
- **Shell**: 45% quality

### Recommendations

**Install missing indexers:**
- Rust: `rustup component add rust-analyzer`
```

### Quality Tiers

| Tier | Backend | Capabilities |
|------|---------|--------------|
| Tier 1 | SCIP | Full semantic: definitions, references, implementations, type hierarchy |
| Tier 2 | LSP | Go-to-definition, find references |
| Tier 3 | Tree-sitter | Syntax navigation, symbol extraction |

### Triggers

- `schedule: '0 6 * * *'` (daily at 6 AM UTC)
- `push: branches: [main]` (on dependency file changes)
- `workflow_dispatch`

---

## Telemetry Dead Code

**File:** [`examples/github-actions/telemetry-dead-code.yml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/github-actions/telemetry-dead-code.yml)

Combines static analysis with production telemetry for high-confidence dead code detection.

### What It Does

1. Runs static dead code analysis (finds unused symbols)
2. Queries production telemetry for runtime call data
3. Cross-references both sources for highest confidence
4. Generates combined report with recommendations
5. Creates issue for confirmed dead code

### Why Telemetry Matters

| Source | Confidence | Catches |
|--------|------------|---------|
| Static only | Medium | Unused in code |
| Telemetry only | High | Never called in production |
| Both sources | Very High | Unused AND never called |

### Example Report

```markdown
# Dead Code Analysis Report

## Summary

| Source | Candidates | High Confidence (>95%) |
|--------|------------|------------------------|
| Static Analysis | 45 | 12 |
| Production Telemetry | 23 | 18 |
| **Confirmed by Both** | 8 | — |

**Telemetry Coverage:** 1,234 / 1,567 symbols (79%)

## 🔴 Confirmed Dead Code (Both Sources)

These symbols are unused in both static analysis AND production:

| Symbol | File | Static Conf. | Last Called |
|--------|------|--------------|-------------|
| `HandleLegacyAuth` | `internal/auth/legacy.go` | 98% | Never |
| `ParseOldFormat` | `internal/parser/v1.go` | 96% | Never |
| `DeprecatedHandler` | `internal/api/old.go` | 95% | Never |

## 🟠 Static Analysis Only (>95% confidence)

| Symbol | File | Type | Confidence |
|--------|------|------|------------|
| `unusedHelper` | `internal/utils/helpers.go` | function | 97% |
| `OldConfig` | `internal/config/legacy.go` | struct | 96% |

## 🟡 Telemetry Dead Code (No production calls)

| Symbol | File | Last Called | Days Since |
|--------|------|-------------|------------|
| `RareFeature` | `internal/features/rare.go` | 2024-06-15 | 180 |

## Recommendations

1. **Immediate cleanup:** Remove 8 symbol(s) confirmed dead by both sources
```

### Prerequisites

- Telemetry collection enabled (see [[Telemetry]])
- Telemetry data available at configured endpoint

### Configuration

| Input | Default | Description |
|-------|---------|-------------|
| `static_threshold` | `0.9` | Static analysis confidence threshold |
| `telemetry_days` | `30` | Days of telemetry data to analyze |
| `include_static` | `true` | Include static-only analysis |

### Triggers

- `schedule: '0 4 * * 1'` (weekly on Mondays)
- `workflow_dispatch`

---

## GitLab CI

**Directory:** [`examples/gitlab-ci/`](https://github.com/SimplyLiz/CodeMCP/tree/master/examples/gitlab-ci)

Complete GitLab CI/CD configuration.

### Installation

```bash
cp examples/gitlab-ci/.gitlab-ci.yml .gitlab-ci.yml
```

Or include in existing config:

```yaml
include:
  - local: 'ci/ckb.gitlab-ci.yml'
```

### Jobs

| Job | Stage | Trigger | Description |
|-----|-------|---------|-------------|
| `index` | setup | All | Index repository |
| `impact-analysis` | analyze | MR | Analyze change impact |
| `complexity-check` | analyze | MR | Check complexity thresholds |
| `suggest-reviewers` | analyze | MR | Get suggested reviewers |
| `hotspot-check` | analyze | MR | Warn about hotspot changes |
| `post-mr-notes` | report | MR | Post combined report as MR note |
| `architecture-refresh` | analyze | Schedule | Full architecture refresh |

### Required Variables

| Variable | Description |
|----------|-------------|
| `GITLAB_TOKEN` | GitLab API token with `api` scope (for MR notes) |

---

## Git Hooks

**Directory:** [`examples/hooks/`](https://github.com/SimplyLiz/CodeMCP/tree/master/examples/hooks)

Local development hooks for pre-commit and pre-push validation.

### Installation

```bash
cp examples/hooks/pre-commit .git/hooks/pre-commit
cp examples/hooks/pre-push .git/hooks/pre-push
chmod +x .git/hooks/pre-commit .git/hooks/pre-push
```

### pre-commit

Blocks commits with:
- Complexity violations (cyclomatic > 15, cognitive > 20)
- Critical risk level changes
- Warnings for hotspot modifications

### pre-push

Validates branch before pushing:
- Analyzes full diff against base branch
- Blocks critical-risk pushes
- Optional dead code detection

### Example Output

```
Running CKB pre-commit checks...

Checking complexity...
ERROR: internal/query/engine.go has cyclomatic complexity 23 (max: 15)

Checking change impact...
Risk level: medium

Checking hotspots...
Warning: Modifying high-risk hotspot: internal/query/engine.go (score: 0.89)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Pre-commit check FAILED
  Errors: 1
  Warnings: 2

Fix the errors above or use 'git commit --no-verify' to bypass.
```

### Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `CKB_MAX_CYCLOMATIC` | `15` | Maximum cyclomatic complexity |
| `CKB_MAX_COGNITIVE` | `20` | Maximum cognitive complexity |
| `CKB_BLOCK_CRITICAL` | `true` | Block critical risk commits |
| `CKB_WARN_HIGH` | `true` | Warn on high risk commits |

---

## Pre-commit Framework

**File:** [`examples/hooks/.pre-commit-config.yaml`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/hooks/.pre-commit-config.yaml)

Integration with [pre-commit.com](https://pre-commit.com/).

### Installation

```bash
pip install pre-commit
cp examples/hooks/.pre-commit-config.yaml .pre-commit-config.yaml
pre-commit install
```

### Hooks Included

- `ckb-complexity` - Check complexity thresholds
- `ckb-impact` - Warn on high-risk changes
- `ckb-hotspot-warn` - Warn when modifying hotspots

---

## Husky + lint-staged

**Files:** [`examples/hooks/husky-pre-commit`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/hooks/husky-pre-commit), [`examples/hooks/ckb-check.js`](https://github.com/SimplyLiz/CodeMCP/blob/master/examples/hooks/ckb-check.js)

Integration for Node.js projects using Husky and lint-staged.

### Installation

```bash
npm install -D husky lint-staged
npx husky init
cp examples/hooks/husky-pre-commit .husky/pre-commit
cp examples/hooks/ckb-check.js scripts/ckb-check.js
chmod +x .husky/pre-commit scripts/ckb-check.js
```

### package.json Configuration

```json
{
  "scripts": {
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": [
      "eslint --fix",
      "prettier --write",
      "node scripts/ckb-check.js"
    ]
  }
}
```

---

## Best Practices

### Security Hardening

**Pin actions to commit SHAs** instead of tags for supply chain security:

```yaml
# Recommended - pinned to SHA
- uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
- uses: actions/cache@6849a6489940f00c2f30c0fb92c6274307ccb58a # v4.1.2

# Less secure - tag can be moved
- uses: actions/checkout@v4
```

**Use minimal permissions** with explicit scopes:

```yaml
permissions:
  contents: read       # Read repo contents
  pull-requests: write # Post PR comments
  # All other permissions default to 'none'
```

**Disable all permissions** for jobs that don't need them:

```yaml
jobs:
  analyze:
    permissions: {}  # No GitHub API access needed
```

**Use OIDC** for cloud authentication instead of long-lived secrets:

```yaml
permissions:
  id-token: write  # Required for OIDC
  contents: read

steps:
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789:role/github-actions
      aws-region: us-east-1
```

### Caching Strategy

**Use restore-keys for fallback** when exact cache miss:

```yaml
- uses: actions/cache@v4
  with:
    path: .ckb/
    key: ckb-${{ runner.os }}-${{ hashFiles('**/*.go') }}-${{ github.sha }}
    restore-keys: |
      ckb-${{ runner.os }}-${{ hashFiles('**/*.go') }}-
      ckb-${{ runner.os }}-
```

**Separate restore and save** for conditional caching:

```yaml
- uses: actions/cache/restore@v4
  id: cache
  with:
    path: .ckb/
    key: ckb-${{ runner.os }}-${{ hashFiles('go.sum') }}

- name: Index (only if cache miss)
  if: steps.cache.outputs.cache-hit != 'true'
  run: ckb index

- uses: actions/cache/save@v4
  if: always()
  with:
    path: .ckb/
    key: ckb-${{ runner.os }}-${{ hashFiles('go.sum') }}
```

### Job Outputs vs Artifacts

**Use job outputs** for small data (<1MB) between jobs:

```yaml
jobs:
  analyze:
    outputs:
      risk: ${{ steps.impact.outputs.risk }}
      affected: ${{ steps.impact.outputs.affected }}
    steps:
      - id: impact
        run: |
          echo "risk=high" >> $GITHUB_OUTPUT
          echo "affected=42" >> $GITHUB_OUTPUT

  gate:
    needs: analyze
    if: needs.analyze.outputs.risk == 'critical'
    steps:
      - run: echo "Blocking critical risk PR"
```

**Use artifacts** for larger files or cross-workflow sharing:

```yaml
- uses: actions/upload-artifact@v4
  with:
    name: ckb-analysis
    path: '*.json'
    retention-days: 7
```

### Reusable Workflows

**Pass secrets with `inherit`** for same-org workflows:

```yaml
jobs:
  analyze:
    uses: your-org/.github/.github/workflows/ckb-analysis.yml@main
    secrets: inherit  # Pass all secrets from caller
```

**Define workflow outputs** for caller consumption:

```yaml
# In reusable workflow
on:
  workflow_call:
    outputs:
      risk_level:
        description: "Detected risk level"
        value: ${{ jobs.analyze.outputs.risk }}

jobs:
  analyze:
    outputs:
      risk: ${{ steps.impact.outputs.risk }}
```

**Call from another workflow:**

```yaml
jobs:
  ckb:
    uses: your-org/.github/.github/workflows/ckb-analysis.yml@main

  gate:
    needs: ckb
    if: needs.ckb.outputs.risk_level == 'critical'
    runs-on: ubuntu-latest
    steps:
      - run: exit 1
```

### Composite Actions

Create a **local composite action** for repeated CKB steps:

```yaml
# .github/actions/ckb-setup/action.yml
name: 'CKB Setup'
description: 'Install and initialize CKB'
inputs:
  cache-key:
    description: 'Cache key suffix'
    default: ''
outputs:
  cache-hit:
    description: 'Whether cache was restored'
    value: ${{ steps.cache.outputs.cache-hit }}

runs:
  using: composite
  steps:
    - uses: actions/setup-node@v4
      with:
        node-version: '20'

    - run: npm install -g @tastehub/ckb
      shell: bash

    - uses: actions/cache@v4
      id: cache
      with:
        path: .ckb/
        key: ckb-${{ runner.os }}-${{ inputs.cache-key }}
        restore-keys: ckb-${{ runner.os }}-

    - run: ckb init && ckb index --if-stale=24h
      shell: bash
```

**Use in workflows:**

```yaml
steps:
  - uses: actions/checkout@v4
    with:
      fetch-depth: 0

  - uses: ./.github/actions/ckb-setup
    with:
      cache-key: ${{ hashFiles('go.sum') }}

  - run: ckb pr-summary --format=json
```

### Performance Tips

| Tip | Impact | Implementation |
|-----|--------|----------------|
| Use `--if-stale=24h` | Skip indexing if recent | `ckb index --if-stale=24h` |
| Limit analyzed files | Faster on large PRs | `head -20` in file loops |
| Use incremental indexing | O(changed) vs O(total) | Default for PRs |
| Cache `.ckb/` directory | Reuse index across runs | `actions/cache@v4` |
| Run gates in parallel | Faster total time | Separate jobs with `needs` |

---

## See Also

- [[CI-CD-Integration]] - Full integration guide with concepts and API reference
- [[Quality Gates]] - Complexity, risk, coupling, and coverage gate configuration
- [[Impact-Analysis]] - Understanding change impact
- [[Configuration]] - CKB configuration options
- [[Quick-Start]] - Getting started with CKB
