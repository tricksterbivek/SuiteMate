// theme.js — SuiteMate theming core: NetSuite context detection, accent resolution, and the
// CSS apply function. Pure/side-effect-free so the popup can reuse the helpers and the logic
// is node-testable. The content-script bootstrap lives in themeApply.js.

const SUITEMATE_THEME_DEFAULTS = { enabled: false, accent: "#607799", font: "Poppins", roles: {} };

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

// The accent stylesheet. Conservative, high-visibility NetSuite surfaces only, covering both
// the classic UI and the newer Redwood (.n-w-*) UI. Everything is driven by --suitemate-accent
// so it's easy to tune. Selectors verified against NetSuite's markup; add coverage as needed.
function themeCss() {
    return [
        ":root{--suitemate-accent-dark:color-mix(in srgb,var(--suitemate-accent),#000 12%);--suitemate-accent-fg:#fff;}",
        // selected primary navigation / form tab (classic + Redwood)
        ".formtabon,",
        ".n-w-tab[data-hierarchy=primary].n-w-tab--selected,",
        "[data-widget=Tab][data-hierarchy=primary].n-w-tab--selected{",
        "background:var(--suitemate-accent)!important;color:var(--suitemate-accent-fg)!important;}",
        // Redwood header accent strip
        ".n-w-header__top-strip,.hts{background:var(--suitemate-accent)!important;}",
        // primary action buttons
        ".uir-button.uir-button-primary,.ns-button-primary{",
        "background:var(--suitemate-accent)!important;border-color:var(--suitemate-accent-dark)!important;color:var(--suitemate-accent-fg)!important;}",
        // accent-colored links / record type
        "a.dottedlink,.uir-record-type a{color:var(--suitemate-accent)!important;}"
    ].join("");
}

// Apply (or remove) the theme to a document. Pure w.r.t. globals: pass doc/loc for testing.
// Idempotent — reuses a single <style id="suitemate-theme"> node (no accumulation).
function applyTheme(theme, doc, loc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    if (!doc) return;
    const hostname = loc ? loc.hostname : (typeof location !== "undefined" ? location.hostname : "");
    const root = doc.documentElement;
    let style = doc.getElementById("suitemate-theme");

    if (!theme || !theme.enabled) {
        if (style) style.remove();
        if (root) root.style.removeProperty("--suitemate-accent");
        return;
    }

    const accent = resolveAccent(theme, detectContext(hostname, doc));
    if (!style) {
        style = doc.createElement("style");
        style.id = "suitemate-theme";
        (doc.head || root).appendChild(style);
    }
    if (root) root.style.setProperty("--suitemate-accent", accent);
    style.textContent = themeCss();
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
    assert(themeCss().indexOf("--suitemate-accent") !== -1, "css references accent var");

    console.log("theme.js self-check passed");
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) demo();
