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
});
