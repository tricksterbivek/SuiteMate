// themeApply.js — content-script bootstrap for the accent theme. Reads the saved `theme`,
// applies it on the current NetSuite page, re-applies on settings changes, and re-asserts
// against NetSuite's dynamic DOM (which rebuilds the head/nav on navigation). Helpers
// (applyTheme, SUITEMATE_THEME_DEFAULTS) come from theme.js, loaded just before this file.
(function () {
    let current = SUITEMATE_THEME_DEFAULTS;
    const apply = function () { applyTheme(current); };

    chrome.storage.sync.get('theme', function (data) {
        current = data.theme || SUITEMATE_THEME_DEFAULTS;
        apply();
        // At document_start <head> may not exist yet; re-apply once the DOM is ready.
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', apply);
        }
    });

    chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'sync' && changes.theme) {
            current = changes.theme.newValue || SUITEMATE_THEME_DEFAULTS;
            apply();
        }
    });

    // If NetSuite removes our <style> or the <html> class (e.g. on in-app navigation),
    // put it back. Cheap guard so it only re-applies when actually missing.
    const observer = new MutationObserver(function () {
        if (!current || !current.enabled) return;
        if (!document.getElementById('suitemate-theme') ||
            !document.documentElement.classList.contains('suitemate-themed')) {
            apply();
        }
    });
    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    }
})();
