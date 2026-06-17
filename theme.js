// theme.js — SuiteMate theming core: NetSuite context detection, accent resolution, account
// color harvest, and the apply function that sets the `suitemate-themed` class + the
// --sm-custom-theme-* values on <html>. The CSS rules live in the declaratively-injected
// modules (tokens/base/chrome/forms/tabs/dialogs.css), applied by the browser before paint.
// Pure/synchronous so themeSeed.js can run it at document_start before first paint.

const SUITEMATE_THEME_DEFAULTS = { enabled: false, accent: "", font: "Poppins", roles: {} };
if (typeof globalThis !== "undefined") globalThis.SUITEMATE_THEME_DEFAULTS = SUITEMATE_THEME_DEFAULTS;

// Detect the NetSuite account + environment (+ best-effort role) from a hostname/document.
function detectContext(hostname, doc) {
    hostname = hostname || (typeof location !== "undefined" ? location.hostname : "");
    doc = doc !== undefined ? doc : (typeof document !== "undefined" ? document : null);

    const m = hostname.match(/^(\d+)(?:-([a-z]+\d*))?\./i);
    const account = m ? m[1] : "";
    const suffix = m && m[2] ? m[2].toLowerCase() : "";

    let env = "production";
    if (/^sb\d*$/.test(suffix)) env = "sandbox";
    else if (/^rp\d*$/.test(suffix)) env = "releasepreview";
    else if (suffix) env = suffix;

    const role = detectRole(doc);
    const key = account ? account + ":" + (role || env) : "";
    return { account, env, role, key, host: hostname };
}

function detectRole(doc) {
    if (!doc || !doc.querySelector) return "";
    const el = doc.querySelector("#ns_role_menu, .ns-role-name, [data-name='role']");
    return el && el.textContent ? el.textContent.trim() : "";
}

// User-chosen accent for a context, or "" if the user hasn't set one (then we auto-harvest).
function resolveAccent(theme, ctx) {
    theme = theme || SUITEMATE_THEME_DEFAULTS;
    const roles = theme.roles || {};
    if (ctx && ctx.key && roles[ctx.key]) return roles[ctx.key];
    if (ctx && ctx.account && roles[ctx.account + ":" + ctx.env]) return roles[ctx.account + ":" + ctx.env];
    return theme.accent || "";
}

// Lighten (t>0, toward #fff) or darken (t<0, toward #000) a #rrggbb hex by factor |t|.
function shadeHex(hex, t) {
    const m = /^#?([0-9a-fA-F]{6})$/.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (c) {
        const v = t >= 0 ? c + (255 - c) * t : c * (1 + t);
        return Math.max(0, Math.min(255, Math.round(v)));
    });
    return "#" + ch.map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
}

// Harvest the account's own NetSuite theme colors from the page stylesheet link
// (bgoff = main nav color, bgmd = secondary). Returns {} until the link exists. This is what
// makes the accent auto-match the account (same source SuiteAdvanced uses).
function harvestAccountColors(doc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    if (!doc || !doc.querySelector) return {};
    const link = doc.querySelector('link[href*="pagestyles.nl"]');
    if (!link || !link.href) return {};
    const out = {};
    try {
        const u = new URL(link.href, "https://netsuite.com");
        const main = u.searchParams.get("bgoff");
        const sec = u.searchParams.get("bgmd");
        if (main && /^#?[0-9a-fA-F]{6}$/.test(main)) out.main = "#" + main.replace(/^#/, "");
        if (sec && /^#?[0-9a-fA-F]{6}$/.test(sec)) out.secondary = "#" + sec.replace(/^#/, "");
    } catch (e) { /* ignore */ }
    return out;
}

const SM_CUSTOM_PROPS = [
    "--sm-custom-theme-main", "--sm-custom-theme-main-light",
    "--sm-custom-theme-secondary", "--sm-custom-theme-secondary-light"
];

// Apply (or clear) the theme: set the class + the --sm-custom-theme-* values. CSS modules do
// the rest. Accent precedence: user pick > harvested account color > slate-blue default.
function applyTheme(theme, doc, loc) {
    doc = doc || (typeof document !== "undefined" ? document : null);
    const root = doc && doc.documentElement;
    if (!root) return;

    if (!theme || !theme.enabled) {
        root.classList.remove("suitemate-themed");
        SM_CUSTOM_PROPS.forEach(function (p) { root.style.removeProperty(p); });
        return;
    }

    const picked = resolveAccent(theme, detectContext(loc ? loc.hostname : (typeof location !== "undefined" ? location.hostname : ""), doc));
    const harvested = theme.harvested || harvestAccountColors(doc);
    const main = picked || (harvested && harvested.main) || "#607799";
    const secondary = (harvested && harvested.secondary) || picked || "";

    root.style.setProperty("--sm-custom-theme-main", main);
    root.style.setProperty("--sm-custom-theme-main-light", shadeHex(main, 0.28));
    if (secondary) {
        root.style.setProperty("--sm-custom-theme-secondary", secondary);
        root.style.setProperty("--sm-custom-theme-secondary-light", secondary);
    }
    root.classList.add("suitemate-themed");
}

// --- node self-check (does not run inside the extension) ---
function demo() {
    const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); };

    assert(detectContext("6998262.app.netsuite.com", null).account === "6998262", "account parsed");
    assert(detectContext("6998262-sb1.app.netsuite.com", null).env === "sandbox", "sandbox env");
    assert(detectContext("6998262.app.netsuite.com", null).key === "6998262:production", "key = account:env");

    const theme = { enabled: true, accent: "#111111", roles: { "6998262:production": "#ff0000" } };
    assert(resolveAccent(theme, detectContext("6998262.app.netsuite.com", null)) === "#ff0000", "per-env color wins");
    assert(resolveAccent(theme, detectContext("9999999.app.netsuite.com", null)) === "#111111", "fallback to theme.accent");
    assert(resolveAccent({ accent: "" }, null) === "", "no pick -> empty (auto-harvest)");

    assert(shadeHex("#000000", 0.5) === "#808080", "lighten black 50% -> grey");
    assert(shadeHex("#ffffff", -0.5) === "#808080", "darken white 50% -> grey");
    assert(shadeHex("#607799", 0.28).length === 7, "shade returns hex");

    // applyTheme against a fake document, no harvest, no user pick -> default accent
    const classes = {}, props = {};
    const fakeRoot = {
        classList: { add: c => classes[c] = true, remove: c => delete classes[c], contains: c => !!classes[c] },
        style: { setProperty: (k, v) => props[k] = v, removeProperty: k => delete props[k], getPropertyValue: k => props[k] || "" }
    };
    const fakeDoc = { documentElement: fakeRoot, querySelector: () => null };
    applyTheme({ enabled: true, accent: "", roles: {} }, fakeDoc, { hostname: "6998262.app.netsuite.com" });
    assert(classes["suitemate-themed"] === true, "applyTheme adds themed class");
    assert(props["--sm-custom-theme-main"] === "#607799", "applyTheme falls back to default accent");
    applyTheme({ enabled: true, accent: "#ff0000", roles: {} }, fakeDoc, { hostname: "6998262.app.netsuite.com" });
    assert(props["--sm-custom-theme-main"] === "#ff0000", "user pick wins");
    applyTheme({ enabled: false }, fakeDoc, { hostname: "6998262.app.netsuite.com" });
    assert(!classes["suitemate-themed"] && !props["--sm-custom-theme-main"], "disabled clears class + vars");

    console.log("theme.js self-check passed");
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) demo();
