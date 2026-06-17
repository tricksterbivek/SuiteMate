// theme.js — SuiteMate theming core: NetSuite context detection + accent resolution + a tiny
// apply function that only sets the `suitemate-themed` class and the --suitemate-accent value
// on <html>. The actual CSS rules live in the declaratively-injected theme.css (applied by the
// browser before first paint). Pure/synchronous so themeSeed.js can run it at document_start
// before paint, the popup can reuse the helpers, and the logic stays node-testable.

const SUITEMATE_THEME_DEFAULTS = { enabled: false, accent: "#607799", font: "Poppins", roles: {} };
// Expose for the separate content-script files (themeSeed.js / themeApply.js): function
// declarations are already global; a top-level const needs explicit exposure to be safe.
if (typeof globalThis !== "undefined") globalThis.SUITEMATE_THEME_DEFAULTS = SUITEMATE_THEME_DEFAULTS;

// Detect the NetSuite account + environment (+ best-effort role) from a hostname/document.
// Hostnames look like: 6998262.app.netsuite.com, 6998262-sb1.app.netsuite.com,
// 6998262-rp.app.netsuite.com. Returns a stable `key` used to look up per-role colors.
function detectContext(hostname, doc) {
    hostname = hostname || (typeof location !== "undefined" ? location.hostname : "");
    doc = doc !== undefined ? doc : (typeof document !== "undefined" ? document : null);

    const m = hostname.match(/^(\d+)(?:-([a-z]+\d*))?\./i);
    const account = m ? m[1] : "";
    const suffix = m && m[2] ? m[2].toLowerCase() : "";

    let env = "production";
    if (/^sb\d*$/.test(suffix)) env = "sandbox";
    else if (/^rp\d*$/.test(suffix)) env = "releasepreview";
    else if (suffix) env = suffix; // unknown qualifier — keep it distinct rather than guess

    const role = detectRole(doc);
    const key = account ? account + ":" + (role || env) : "";
    return { account, env, role, key, host: hostname };
}

// Best-effort role name from the NetSuite header. Returns "" if not found.
function detectRole(doc) {
    if (!doc || !doc.querySelector) return "";
    const el = doc.querySelector("#ns_role_menu, .ns-role-name, [data-name='role']");
    return el && el.textContent ? el.textContent.trim() : "";
}

// Resolve which accent color applies for a context: role/env-specific override if stored,
// else the account+env entry, else the global accent.
function resolveAccent(theme, ctx) {
    theme = theme || SUITEMATE_THEME_DEFAULTS;
    const roles = theme.roles || {};
    if (ctx && ctx.key && roles[ctx.key]) return roles[ctx.key];
    if (ctx && ctx.account && roles[ctx.account + ":" + ctx.env]) {
        return roles[ctx.account + ":" + ctx.env];
    }
    return theme.accent || SUITEMATE_THEME_DEFAULTS.accent;
}

// Apply (or clear) the theme on a document — just the class + accent var; theme.css does the
// rest. Synchronous and idempotent, so it's safe to call at document_start before paint.
function applyTheme(theme, doc, loc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    const root = doc && doc.documentElement;
    if (!root) return;

    if (!theme || !theme.enabled) {
        root.classList.remove("suitemate-themed");
        root.style.removeProperty("--suitemate-accent");
        return;
    }

    const hostname = loc ? loc.hostname : (typeof location !== "undefined" ? location.hostname : "");
    const accent = resolveAccent(theme, detectContext(hostname, doc));
    root.style.setProperty("--suitemate-accent", accent);
    root.classList.add("suitemate-themed");
}

// --- node self-check (does not run inside the extension) ---
function demo() {
    const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); };

    assert(detectContext("6998262.app.netsuite.com", null).account === "6998262", "account parsed");
    assert(detectContext("6998262.app.netsuite.com", null).env === "production", "prod env");
    assert(detectContext("6998262-sb1.app.netsuite.com", null).env === "sandbox", "sandbox env");
    assert(detectContext("1234567-rp.app.netsuite.com", null).env === "releasepreview", "rp env");
    assert(detectContext("6998262.app.netsuite.com", null).key === "6998262:production", "key = account:env");

    const theme = { enabled: true, accent: "#111111", roles: { "6998262:production": "#ff0000" } };
    assert(resolveAccent(theme, detectContext("6998262.app.netsuite.com", null)) === "#ff0000", "per-env color wins");
    assert(resolveAccent(theme, detectContext("9999999.app.netsuite.com", null)) === "#111111", "fallback to global accent");
    assert(resolveAccent({ accent: "#222222" }, null) === "#222222", "null ctx -> global accent");
    assert(resolveAccent(null, null) === "#607799", "no theme -> default accent");

    // applyTheme against a fake document (no browser needed)
    const classes = {}, props = {};
    const fakeRoot = {
        classList: { add: c => classes[c] = true, remove: c => delete classes[c], contains: c => !!classes[c] },
        style: { setProperty: (k, v) => props[k] = v, removeProperty: k => delete props[k], getPropertyValue: k => props[k] || "" }
    };
    const fakeDoc = { documentElement: fakeRoot, querySelector: () => null };
    applyTheme({ enabled: true, accent: "#abcdef", roles: {} }, fakeDoc, { hostname: "6998262.app.netsuite.com" });
    assert(classes["suitemate-themed"] === true, "applyTheme adds themed class");
    assert(props["--suitemate-accent"] === "#abcdef", "applyTheme sets accent var");
    applyTheme({ enabled: false }, fakeDoc, { hostname: "6998262.app.netsuite.com" });
    assert(!classes["suitemate-themed"] && !props["--suitemate-accent"], "disabled clears class + var");

    console.log("theme.js self-check passed");
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) demo();
