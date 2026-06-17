// themeApply.js — reconciler for the accent theme. chrome.storage.sync is the source of
// truth (set from the popup, synced across devices). On every NetSuite page we: apply it,
// mirror it into the page-origin localStorage so the NEXT load's themeSeed.js is seamless,
// update live on changes, and re-assert if NetSuite clobbers the <html> class/var.
// Helpers (applyTheme, SUITEMATE_THEME_DEFAULTS) come from theme.js, loaded earlier.
(function () {
    var current = SUITEMATE_THEME_DEFAULTS;

    // Keep the synchronous, same-origin cache that themeSeed.js reads next load. The popup
    // can't write here (different origin), so the content script does the write-through.
    function mirror(theme) {
        try {
            if (theme && theme.enabled) localStorage.setItem('suitemate.theme', JSON.stringify(theme));
            else localStorage.removeItem('suitemate.theme');
        } catch (e) { /* ignore */ }
    }

    function apply() { applyTheme(current); mirror(current); }

    chrome.storage.sync.get('theme', function (data) {
        current = data.theme || SUITEMATE_THEME_DEFAULTS;
        apply();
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
                !root.style.getPropertyValue('--suitemate-accent')) {
                applyTheme(current);
            }
        }).observe(root, { attributes: true, attributeFilter: ['class', 'style'] });
    }
})();
