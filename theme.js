// theme.js — SuiteMate theming core: NetSuite context detection + accent resolution.
// Loaded first on NetSuite pages (and reused by the popup). Pure helpers so they can be
// unit-tested without a browser; a node self-check (demo) lives at the bottom.

const SUITEMATE_THEME_DEFAULTS = { accent: "#607799", font: "Poppins", roles: {} };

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

// --- node self-check (does not run inside the extension) ---
function demo() {
    const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); };

    assert(detectContext("6998262.app.netsuite.com", null).account === "6998262", "account parsed");
    assert(detectContext("6998262.app.netsuite.com", null).env === "production", "prod env");
    assert(detectContext("6998262-sb1.app.netsuite.com", null).env === "sandbox", "sandbox env");
    assert(detectContext("1234567-rp.app.netsuite.com", null).env === "releasepreview", "rp env");
    assert(detectContext("6998262.app.netsuite.com", null).key === "6998262:production", "key = account:env");

    const theme = { accent: "#111111", roles: { "6998262:production": "#ff0000" } };
    assert(resolveAccent(theme, detectContext("6998262.app.netsuite.com", null)) === "#ff0000", "per-env color wins");
    assert(resolveAccent(theme, detectContext("9999999.app.netsuite.com", null)) === "#111111", "fallback to global accent");
    assert(resolveAccent({ accent: "#222222" }, null) === "#222222", "null ctx -> global accent");
    assert(resolveAccent(null, null) === "#607799", "no theme -> default accent");

    console.log("theme.js self-check passed");
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) demo();
