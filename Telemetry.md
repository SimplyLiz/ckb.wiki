# Runtime Telemetry (v6.4)

CKB integrates with OpenTelemetry to answer the question static analysis can't: **"Is this code actually used in production?"**

By ingesting runtime metrics, CKB can:
- Detect dead code with high confidence
- Show actual call counts for any symbol
- Enrich impact analysis with observed callers
- Distinguish between "no static references" and "truly unused"

---

## Quick Start

### 1. Enable Telemetry

Add to `.ckb/config.json`:

```json
{
  "telemetry": {
    "enabled": true,
    "serviceMap": {
      "my-api-service": "my-repo"
    }
  }
}
```

### 2. Configure Your OpenTelemetry Collector

Point your collector's exporter at CKB:

```yaml
# otel-collector-config.yaml
exporters:
  otlphttp:
    endpoint: "http://localhost:9120/v1/metrics"

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlphttp]
```

### 3. Verify It's Working

```bash
ckb telemetry status
```

You should see:
```
Telemetry Status
  Enabled: true
  Last Sync: 2 minutes ago

Coverage:
  Symbol: 78% (23,456 of 30,123 symbols have telemetry)
  Service: 100% (3 of 3 repos mapped)

Coverage Level: HIGH
```

---

## Coverage Levels

CKB requires sufficient telemetry coverage to enable certain features:

| Coverage | Symbol % | What's Available |
|----------|----------|------------------|
| **High** | ≥ 70% | Full dead code detection, high-confidence verdicts |
| **Medium** | 40-69% | Dead code detection with caveats, observed usage |
| **Low** | 10-39% | Basic observed usage only |
| **Insufficient** | < 10% | Telemetry features disabled |

Check your coverage:
```bash
ckb telemetry status
```

---

## Finding Dead Code

With telemetry enabled, you can find code that's never called in production:

```bash
# Find dead code candidates (requires medium+ coverage)
ckb dead-code --min-confidence 0.7

# Scope to a specific module
ckb dead-code --scope internal/legacy

# Include low-confidence results
ckb dead-code --min-confidence 0.5
```

### Understanding Confidence

Dead code confidence combines:
- **Static analysis** — No references found in code
- **Telemetry** — Zero calls observed over the period
- **Match quality** — How well telemetry maps to symbols

| Confidence | Meaning |
|------------|---------|
| 0.9+ | High confidence dead code — safe to remove |
| 0.7-0.9 | Likely dead — verify before removing |
| 0.5-0.7 | Possibly dead — investigate further |
| < 0.5 | Uncertain — may have dynamic callers |

---

## Checking Symbol Usage

Get observed usage for any symbol:

```bash
ckb telemetry usage --symbol "internal/api/handler.go:HandleRequest"
```

Output:
```
Symbol: HandleRequest
Period: Last 90 days

Observed Usage:
  Total Calls: 1,247,832
  Daily Average: 13,864
  Trend: stable

Match Quality: exact
Last Seen: 2 hours ago
```

### Match Quality Levels

| Quality | Meaning |
|---------|---------|
| **exact** | Symbol name matches telemetry span exactly |
| **strong** | High-confidence fuzzy match |
| **weak** | Low-confidence match — verify manually |

---

## Service Mapping

CKB needs to know which telemetry service corresponds to which repository.

### Explicit Mapping (Recommended)

```json
{
  "telemetry": {
    "serviceMap": {
      "api-gateway": "api-repo",
      "user-service": "users-repo",
      "payment-worker": "payments-repo"
    }
  }
}
```

### Resolution Order

1. Explicit `serviceMap` entry
2. `ckb_repo_id` attribute in telemetry payload
3. Service name matches repo name exactly

### Debugging Unmapped Services

```bash
# See which services aren't mapped
ckb telemetry unmapped

# Test if a service name would map
ckb telemetry test-map "my-service-name"
```

---

## Telemetry-Enhanced Impact Analysis

When telemetry is enabled, `analyzeImpact` includes observed callers:

```bash
# Via CLI
ckb impact <symbol-id> --include-telemetry

# Via MCP
analyzeImpact({ symbolId: "...", includeTelemetry: true })
```

The response includes:
- `observedCallers` — Services that call this symbol at runtime
- `blendedConfidence` — Combines static + observed confidence
- `observedOnly` — Callers found only via telemetry (not in code)

This catches cases where static analysis misses dynamic dispatch or reflection.

---

## Configuration Reference

Full configuration options:

```json
{
  "telemetry": {
    "enabled": true,

    "serviceMap": {
      "service-name": "repo-id"
    },

    "storage": {
      "retention_days": 365,
      "aggregation_interval": "1h",
      "max_symbols_per_service": 100000
    },

    "privacy": {
      "hash_service_names": false,
      "redact_symbol_names": false
    }
  }
}
```

| Setting | Default | Description |
|---------|---------|-------------|
| `enabled` | false | Enable telemetry features |
| `serviceMap` | {} | Maps service names to repo IDs |
| `storage.retention_days` | 365 | Days to retain telemetry data |
| `storage.aggregation_interval` | "1h" | How often to aggregate metrics |
| `privacy.hash_service_names` | false | Hash service names for privacy |

---

## CLI Commands

```bash
# Check status and coverage
ckb telemetry status

# Get usage for a symbol
ckb telemetry usage --symbol "pkg/handler.go:HandleRequest"

# List unmapped services
ckb telemetry unmapped

# Test service name mapping
ckb telemetry test-map "my-service"

# Find dead code
ckb dead-code [--min-confidence 0.7] [--scope module]
```

---

## MCP Tools

| Tool | Purpose |
|------|---------|
| `getTelemetryStatus` | Coverage metrics and sync status |
| `getObservedUsage` | Runtime usage for a symbol |
| `findDeadCodeCandidates` | Symbols with zero runtime calls |

Enhanced tools:
- `analyzeImpact` — Add `includeTelemetry: true` for observed callers
- `getHotspots` — Includes `observedUsage` when telemetry enabled

---

## HTTP API

```bash
# Get status
curl http://localhost:8080/telemetry/status

# Get symbol usage
curl "http://localhost:8080/telemetry/usage/SYMBOL_ID?period=30d"

# Find dead code
curl "http://localhost:8080/telemetry/dead-code?minConfidence=0.7"

# List unmapped services
curl http://localhost:8080/telemetry/unmapped

# OTLP ingest endpoint (for collectors)
POST http://localhost:9120/v1/metrics
```

---

## Troubleshooting

### "Telemetry not enabled"

Add to `.ckb/config.json`:
```json
{ "telemetry": { "enabled": true } }
```

### "Coverage insufficient"

Your instrumentation may not cover enough symbols. Check:
- Are all services sending telemetry?
- Is `serviceMap` configured correctly?
- Run `ckb telemetry unmapped` to find gaps

### "No data for symbol"

Possible causes:
- Symbol isn't called at runtime (it may actually be dead)
- Service mapping is wrong
- Telemetry span names don't match symbol names

Debug with:
```bash
ckb telemetry test-map "your-service-name"
```

### High latency on telemetry queries

Reduce retention or aggregation interval:
```json
{
  "telemetry": {
    "storage": {
      "retention_days": 90,
      "aggregation_interval": "1d"
    }
  }
}
```

---

## Best Practices

1. **Start with explicit serviceMap** — Don't rely on auto-detection
2. **Check coverage before trusting dead-code** — Medium+ coverage required
3. **Use 90-day periods** — Catches infrequent code paths (monthly jobs, etc.)
4. **Verify before deleting** — Even high-confidence dead code should be reviewed
5. **Monitor unmapped services** — New services need to be added to serviceMap

---

## Related Pages

- [[Configuration]] — Full config reference including telemetry
- [[MCP-Integration]] — MCP tool details
- [[API-Reference]] — HTTP endpoint details
- [[Prompt-Cookbook]] — Example prompts for dead code detection
