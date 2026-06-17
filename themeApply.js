// themeApply.js — content-script bootstrap for the accent theme. Reads the saved `theme`,
// applies it on the current NetSuite page, and re-applies live when settings change.
// Helpers (applyTheme, detectContext, resolveAccent) come from theme.js, loaded just before.
(function () {
    chrome.storage.sync.get('theme', function (data) {
        applyTheme(data.theme || SUITEMATE_THEME_DEFAULTS);
    });

    chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'sync' && changes.theme) {
            applyTheme(changes.theme.newValue || SUITEMATE_THEME_DEFAULTS);
        }
    });
})();
