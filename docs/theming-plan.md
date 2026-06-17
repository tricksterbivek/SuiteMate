# Implementation Plan: SuiteMate Theming

## Overview
Add a clean, original theming system to SuiteMate: a **custom accent color** applied to
NetSuite's UI, **per-role / per-environment colors** (so Production vs Sandbox are visually
distinct), a **locally-bundled font**, and a **polished popup** that uses the same accent.
All re-implemented as original code — no SuiteAdvanced CSS is copied. NetSuite selectors are
facts (fair to target); the styling expression is ours.

## Architecture Decisions
- **No copied CSS.** We recreate the *capability*, not the bytes.
- **Storage schema** (`chrome.storage.sync`, single `theme` key):
  ```js
  theme = {
    accent: "#607799",                       // global default accent
    font: "Poppins",                         // bundled font name (or "System")
    roles: { "<accountKey>": "#hex", ... }   // per env/role override
  }
  ```
- **Env/role detection** (no NetSuite private APIs): account id + sandbox/RP flag from the
  hostname (`6998262.app.netsuite.com`, `…-sb1…`, `…-rp…`); role name scraped from the header
  role menu when present. Key = `account[:role]`; graceful fallback to global `accent`.
- **Accent application:** one injected `<style id="suitemate-theme">` sets `--suitemate-accent`
  plus a small, high-impact rule set recoloring NetSuite's header bar, primary buttons, links,
  and active tabs. Live-updates via `chrome.storage.onChanged`. Conservative scope first.
- **Color picker = native `<input type="color">`** — no custom HSV widget.
- **Font:** bundle Poppins `.woff2` (400/500/600) under `/fonts`, expose via
  `web_accessible_resources`, inject `@font-face` — replacing the Google-Fonts CDN link
  (CSP-safe + offline). Folds into the existing Poppins feature.
- **Gating:** reuses SuiteMate's existing `chrome.storage.sync` + popup-toggle + leak-safe
  one-time `<style>` injection patterns.

## Task List

### Phase 1: Foundation
- **Task 1 — Theme storage model + env/role detection util** (`theme.js`, new). Defines schema/
  defaults, `detectContext()` → `{account, env, role, key}`, `resolveAccent(theme, ctx)`. Pure
  functions ship an assert-based self-check. Deps: none. Scope: S.
- **Task 2 — Bundle font locally** (`poppinsFont.js`, `manifest.json`, `/fonts`). Add Poppins
  woff2, declare `web_accessible_resources`, inject local `@font-face`, drop the CDN `<link>`.
  Deps: none. Scope: S.

### Checkpoint A
- [ ] `node --check` passes · loads unpacked with no manifest errors · font self-serves.

### Phase 2: NetSuite page theming (core)
- **Task 3 — Accent theming content script** (`theme.js` apply layer + `manifest.json`). Inject
  one `#suitemate-theme` style; recolor header/nav/primary buttons/links from the resolved
  accent; re-apply on `storage.onChanged`; inject once. Deps: T1. Scope: M.
- **Task 4 — Per-role / per-environment resolution** (`theme.js`). Wire `theme.roles[key]` with
  env detection (prod/sandbox/RP); global `accent` fallback. Deps: T1, T3. Scope: S.

### Checkpoint B
- [ ] Accent applies live · per-env colors resolve · no style-node leak · survives in-app nav.

### Phase 3: Popup UI
- **Task 5 — "Theme" section in popup** (`popup.html`, `popup.js`). Global accent color input,
  font `<select>`, per-role list (active account row + its color). Persist to `theme`; reuse the
  array-driven settings pattern. Deps: T1, T3. Scope: M.
- **Task 6 — Restyle popup with the accent** (`popup.css`). Drive popup colors from `--accent`.
  Deps: T5. Scope: S.

### Checkpoint C (Complete)
- [ ] All acceptance criteria met · loads clean · accent + per-env + font work end-to-end in
  Chrome · popup looks polished.

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| NetSuite Redwood vs classic header selectors differ | Med | Conservative shared set first; detect `isRedwood`; extra coverage is follow-up |
| Role detection unreliable via DOM | Med | Key by account+env (hostname, reliable) first; role name best-effort |
| Can't test without a NetSuite login | Med | User verifies in Chrome at each checkpoint; pure logic ships self-checks |
| Accent recolor looks off on some pages | Low | Start header/nav/buttons only; everything behind `--suitemate-accent` for easy tuning |

## Decisions
- **Font:** Poppins (continuity with current feature).
- **Per-role granularity:** key by account + environment (prod/sandbox/RP); role-name is a
  best-effort enhancement.
- **Branch base:** built on `main` after merging the safe-cleanup PR (#1).
