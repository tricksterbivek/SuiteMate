// themeSeed.js — runs first at document_start. Synchronously reads the same-origin
// localStorage mirror and applies the accent (class + --suitemate-accent on <html>) BEFORE
// first paint, so the declaratively-injected theme.css renders themed immediately — no flash.
// chrome.storage (async, the source of truth) is reconciled afterwards by themeApply.js.
// No mirror yet (first-ever visit) → page paints native until themeApply fills it in.
(function () {
    try {
        var raw = localStorage.getItem('suitemate.theme');
        if (raw) applyTheme(JSON.parse(raw));
    } catch (e) { /* storage blocked or bad JSON — fall back to native until reconcile */ }
})();
