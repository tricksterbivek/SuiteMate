// themeApply.js — reconciler for the theme. chrome.storage.sync is the source of truth; we
// harvest the account's NetSuite theme colors, apply, mirror everything into the page-origin
// localStorage (so the next load's themeSeed.js is seamless), update live, and re-assert.
// Helpers (applyTheme, harvestAccountColors, SUITEMATE_THEME_DEFAULTS) come from theme.js.
(function () {
    var current = SUITEMATE_THEME_DEFAULTS;

    function withHarvest(theme) {
        var h = harvestAccountColors(document);
        return (h.main || h.secondary) ? Object.assign({}, theme, { harvested: h }) : theme;
    }
    function mirror(theme) {
        try {
            if (theme && theme.enabled) localStorage.setItem('suitemate.theme', JSON.stringify(theme));
            else localStorage.removeItem('suitemate.theme');
        } catch (e) { /* ignore */ }
    }
    function apply() { current = withHarvest(current); applyTheme(current); mirror(current); }

    chrome.storage.sync.get('theme', function (data) {
        current = data.theme || SUITEMATE_THEME_DEFAULTS;
        apply();
        // The pagestyles <link> may attach after document_start — re-harvest when DOM is ready.
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
        window.addEventListener('load', apply);
    });

    chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'sync' && changes.theme) {
            current = changes.theme.newValue || SUITEMATE_THEME_DEFAULTS;
            apply();
        }
    });

    // Re-assert if NetSuite rewrites <html>'s class/style on in-app navigation.
    var root = document.documentElement;
    if (root) {
        new MutationObserver(function () {
            if (!current || !current.enabled) return;
            if (!root.classList.contains('suitemate-themed') ||
                !root.style.getPropertyValue('--sm-custom-theme-main')) {
                applyTheme(current);
            }
        }).observe(root, { attributes: true, attributeFilter: ['class', 'style'] });
    }
})();
