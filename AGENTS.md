<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Quality Gate: aislop

Every code edit must pass the aislop quality gate before the turn ends. Run these steps automatically after writing or modifying code:

1. Run `npx aislop scan --changes --json` to see what you touched
2. Run `npx aislop fix` to auto-resolve mechanical findings
3. For remaining findings, read each cited file, verify the issue is real, then fix it in-session
4. Re-scan until no errors, no unaddressed fixable warnings

## Patterns to avoid (aislop rules)

- Narrative JSDoc preambles, decorative separators, cross-reference commentary
- `as any` / `@ts-ignore`, swallowed catches, `console.log` leftovers, `TODO` stubs
- Oversized files (>400 lines, JSX/TSX >800), oversized functions (>80 lines)
- Unused imports, unused exports, unused declarations, dead code
- Template-string SQL, `eval`, `innerHTML`, hardcoded secrets, vulnerable deps

## Score bar

- `npx aislop scan` returns 0–100
- Healthy: 75–100, Needs Work: 50–74, Critical: <50
- CI blocks merge when score < `failBelow` (configure in `.aislop/config.yml`)

## Install hook (one-time per machine)

Run once to wire aislop into every agent edit:

```bash
npx skills add scanaislop/skills
```

Or per-agent:

```bash
npx aislop hook install --opencode
```

## Quick commands

```bash
npx aislop scan              # Full scan
npx aislop scan --changes    # Changed files only
npx aislop fix               # Auto-fix mechanical issues
npx aislop fix --opencode    # Hand off to opencode
npx aislop rules             # List rules with descriptions
```
