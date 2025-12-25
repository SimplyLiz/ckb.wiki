# Git Hooks Integration

**Priority:** 4 (Low)
**Status:** Proposed
**User Demand:** Low
**Effort:** Low

## Problem Statement

Index can become stale after git operations that change the working tree:
- `git pull` / `git fetch && git merge`
- `git checkout <branch>`
- `git rebase`
- `git stash pop`

## Key Insight from Research

> **Zero explicit user requests found** for "I wish my code index would refresh when I run git pull."

Neither Cursor nor Windsurf implement this because it's not a significant pain point. Users care more about file-save-level refresh.

## Recommendation

Ship as a **low-effort polish feature**, but don't prioritize over higher-impact items.

## Proposed Implementation

### Git Hooks

```bash
# .git/hooks/post-merge
#!/bin/sh
ckb index refresh --incremental

# .git/hooks/post-checkout
#!/bin/sh
ckb index refresh --incremental

# .git/hooks/post-rewrite
#!/bin/sh
ckb index refresh --incremental
```

### Installation Command

```bash
ckb hooks install
# Installs hooks to .git/hooks/ with appropriate permissions
```

### Configuration

```yaml
# .ckb/config.yaml
git_hooks:
  enabled: true
  events:
    - post-merge
    - post-checkout
    - post-rewrite
```

## Technical Notes

- Hooks should be fast (async trigger, don't block git)
- Consider using daemon socket for instant trigger
- Respect user's existing hooks (append, don't replace)
- Provide `ckb hooks uninstall` for cleanup

## Why Low Priority

| Aspect | Assessment |
|--------|------------|
| User demand | Low — no explicit requests found |
| Technical merit | Sound, clean implementation |
| Competitive advantage | Neither Cursor nor Windsurf do this |
| Effort vs. return | Low effort but low impact |

## Action Items

1. [ ] Implement hook installation command
2. [ ] Add async trigger mechanism
3. [ ] Test with various git workflows
4. [ ] Document in user guide
