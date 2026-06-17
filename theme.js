// theme.js — SuiteMate theming core: NetSuite context detection, accent resolution, and the
// CSS apply function. Pure/side-effect-free helpers so the popup can reuse them and the logic
// is node-testable. The content-script bootstrap (storage + observer) lives in themeApply.js.

const SUITEMATE_THEME_DEFAULTS = { enabled: false, accent: "#607799", font: "Poppins", roles: {} };
// Expose for the separate themeApply.js content-script file (belt-and-suspenders: function
// declarations are already global; a top-level const needs explicit exposure to be safe).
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

// The accent stylesheet. Targets the real, high-visibility CLASSIC NetSuite surfaces — above
// all the global header/nav bar, which is present on every page. Selectors are scoped under
// `html.suitemate-themed` to win the !important cascade against NetSuite's own rules, and
// `background-image:none` clears NetSuite's gradient/sprite backgrounds so the accent shows.
// `--suitemate-accent` is set inline on <html>; light/dark shades are derived here.
function themeCss() {
    return [
        ":root{",
        "--suitemate-accent-light:color-mix(in srgb,var(--suitemate-accent),#fff 22%);",
        "--suitemate-accent-dark:color-mix(in srgb,var(--suitemate-accent),#000 12%);}",

        // global header / top navigation bar (site-wide — the biggest, always-present surface)
        "html.suitemate-themed [data-header-section=navigation],",
        "html.suitemate-themed [data-visual-style=themed]{",
        "background-color:var(--suitemate-accent)!important;background-image:none!important;}",

        // nav menu items: base / hover / selected-open
        "html.suitemate-themed [data-header-section=navigation] [data-widget=MenuBar] [data-widget=MenuGroup]>[data-widget=MenuItem]{",
        "background-color:var(--suitemate-accent)!important;background-image:none!important;}",
        "html.suitemate-themed [data-header-section=navigation] [data-widget=MenuBar] [data-widget=MenuGroup]>[data-widget=MenuItem][data-highlighted=true]{",
        "background-color:var(--suitemate-accent-light)!important;}",
        "html.suitemate-themed [data-header-section=navigation] [data-widget=MenuBar] [data-widget=MenuGroup]>[data-widget=MenuItem]:is([aria-selected=true],[aria-expanded=true]){",
        "background-color:var(--suitemate-accent-dark)!important;}",

        // legacy classic selected center-tab
        "html.suitemate-themed :is(.bgon,.tabur){",
        "background-color:var(--suitemate-accent)!important;background-image:none!important;}",

        // record/transaction subtab bar (classic only): the whole container + its right-side
        // ::after extension + the inner table, so the entire bar takes the accent (not just
        // the tab cells). Unselected tabs match the bar; the selected tab is the lighter shade.
        "html.suitemate-themed:not(.isRedwood) .uir-tab-list-tabs,",
        "html.suitemate-themed:not(.isRedwood) .uir-tab-list-tabs::after,",
        "html.suitemate-themed:not(.isRedwood) .bgtabbar,",
        "html.suitemate-themed:not(.isRedwood) .formtaboff,",
        "html.suitemate-themed:not(.isRedwood) .formtabsep,",
        "html.suitemate-themed:not(.isRedwood) .uir-unroll-tabs-button{",
        "background-color:var(--suitemate-accent)!important;background-image:none!important;}",
        "html.suitemate-themed:not(.isRedwood) .formtabon{",
        "background-color:var(--suitemate-accent-light)!important;background-image:none!important;}",

        // popup / dialog title bars
        "html.suitemate-themed .uir-popup-header,",
        "html.suitemate-themed .ui-dialog-titlebar{",
        "background-color:var(--suitemate-accent)!important;background-image:none!important;}",

        // Redwood header strip (no-op on classic, harmless)
        "html.suitemate-themed .n-w-header__top-strip{background:var(--suitemate-accent)!important;}"
    ].join("");
}

// Apply (or remove) the theme to a document. Idempotent — reuses one <style id=suitemate-theme>
// node and a `suitemate-themed` class on <html>. Pass doc/loc for testing.
function applyTheme(theme, doc, loc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    if (!doc) return;
    const hostname = loc ? loc.hostname : (typeof location !== "undefined" ? location.hostname : "");
    const root = doc.documentElement;
    let style = doc.getElementById("suitemate-theme");

    if (!theme || !theme.enabled) {
        if (style) style.remove();
        if (root) {
            root.classList.remove("suitemate-themed");
            root.style.removeProperty("--suitemate-accent");
        }
        return;
    }

    const accent = resolveAccent(theme, detectContext(hostname, doc));
    if (!style) {
        style = doc.createElement("style");
        style.id = "suitemate-theme";
    }
    style.textContent = themeCss();
    const parent = doc.head || root; // prefer <head>; falls back to <html> until head exists
    if (style.parentNode !== parent) parent.appendChild(style);
    if (root) {
        root.classList.add("suitemate-themed");
        root.style.setProperty("--suitemate-accent", accent);
    }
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
    assert(themeCss().indexOf("[data-header-section=navigation]") !== -1, "css targets the global nav header");
    assert(themeCss().indexOf("html.suitemate-themed") !== -1, "css is scoped for specificity");

    console.log("theme.js self-check passed");
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) demo();
