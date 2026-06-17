// Each toggle id maps 1:1 to a chrome.storage key read by the content scripts.
// Features default ON; defaults are written to storage on first run so the
// content scripts (which read `if (data.enableX)`) see them on the next page load.
const TOGGLES = [
    'enableFeatures',
    'enableTableSort',
    'enablePoppinFont',
    'enableTotalBox',
    'enableAlert',
    'enableOldLogo',
    'enableCustomStatus'
];

document.addEventListener('DOMContentLoaded', function () {
    chrome.storage.sync.get(TOGGLES, function (data) {
        const missingDefaults = {};

        TOGGLES.forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;

            el.checked = data[id] !== undefined ? data[id] : true;
            if (data[id] === undefined) missingDefaults[id] = true;

            el.addEventListener('change', function () {
                chrome.storage.sync.set({ [id]: el.checked });
            });
        });

        // Persist defaults for any setting not yet in storage.
        if (Object.keys(missingDefaults).length) {
            chrome.storage.sync.set(missingDefaults);
        }
    });

    initTheme();
});

// Theme panel: accent color, font, and a per-account color for the active NetSuite tab.
// Stored as a single `theme` object (see theme.js / SUITEMATE_THEME_DEFAULTS).
function initTheme() {
    chrome.storage.sync.get('theme', function (data) {
        const theme = Object.assign({}, SUITEMATE_THEME_DEFAULTS, data.theme || {});
        theme.roles = Object.assign({}, theme.roles); // own copy — never mutate the shared defaults

        // Debounce writes: <input type=color> fires 'input' on every drag step, and
        // chrome.storage.sync is rate-limited (MAX_WRITE_OPERATIONS_PER_MINUTE). Collapse a
        // drag-storm into one write, and flush any pending write if the popup closes.
        let saveTimer = null;
        const flush = () => { clearTimeout(saveTimer); saveTimer = null; chrome.storage.sync.set({ theme }); };
        const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400); };
        window.addEventListener('pagehide', () => { if (saveTimer) flush(); });

        const enableEl = document.getElementById('enableTheme');
        const accentEl = document.getElementById('themeAccent');
        const fontEl = document.getElementById('themeFont');
        const controls = document.getElementById('themeControls');

        enableEl.checked = !!theme.enabled;
        accentEl.value = theme.accent || SUITEMATE_THEME_DEFAULTS.accent;
        fontEl.value = theme.font || 'Poppins';
        controls.style.display = theme.enabled ? '' : 'none';
        applyAccentToPopup(theme.accent);

        enableEl.addEventListener('change', function () {
            theme.enabled = enableEl.checked;
            controls.style.display = theme.enabled ? '' : 'none';
            save();
        });
        accentEl.addEventListener('input', function () {
            theme.accent = accentEl.value;
            applyAccentToPopup(theme.accent);
            save();
        });
        accentEl.addEventListener('change', flush);
        fontEl.addEventListener('change', function () {
            theme.font = fontEl.value;
            save();
        });

        // Per-account color from the active NetSuite tab (popup can't read NetSuite's DOM,
        // so the key is account:env — role-specific keys come from the content script).
        const roleField = document.getElementById('themeRoleField');
        const roleLabel = document.getElementById('themeRoleLabel');
        const roleColor = document.getElementById('themeRoleColor');
        const roleHint = document.getElementById('themeRoleHint');

        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            let host = '';
            try { host = new URL(tabs && tabs[0] && tabs[0].url).hostname; } catch (e) { /* not a readable tab */ }
            const ctx = detectContext(host, null);

            if (ctx.account) {
                roleField.style.display = '';
                roleLabel.textContent = 'Override: account ' + ctx.account + ' (' + ctx.env + ')';
                roleHint.textContent = 'Optional — overrides the accent above for just this account.';
                roleColor.value = theme.roles[ctx.key] || theme.accent || SUITEMATE_THEME_DEFAULTS.accent;
                roleColor.addEventListener('input', function () {
                    theme.roles[ctx.key] = roleColor.value;
                    save();
                });
                roleColor.addEventListener('change', flush);
            } else {
                roleField.style.display = 'none';
                roleHint.textContent = 'Open a NetSuite tab to set a per-account color.';
            }
        });
    });
}

function applyAccentToPopup(color) {
    if (color) document.documentElement.style.setProperty('--accent', color);
}
