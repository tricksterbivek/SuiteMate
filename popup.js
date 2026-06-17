document.addEventListener('DOMContentLoaded', function () {
    const enableFeaturesCheckbox = document.getElementById('enableFeatures');
    const enableTableSortCheckbox = document.getElementById('enableTableSort');
    const enablePoppinFontCheckbox = document.getElementById('enablePoppinFont');
    const enableTotalBoxCheckbox = document.getElementById('enableTotalBox');
    const enableAlertCheckbox = document.getElementById('enableAlert');
    const enableOldLogoCheckbox = document.getElementById('enableOldLogo');

    // Set default values for each setting
    const defaultSettings = {
        enableFeatures: true,
        enableTableSort: true,
        enablePoppinFont: true,
        enableTotalBox: true,
        enableAlert: true,
        enableOldLogo: true
    };

    // Load saved settings or apply default values
    chrome.storage.sync.get(['enableFeatures', 'enableTableSort', 'enablePoppinFont', 'enableTotalBox', 'enableAlert', 'enableOldLogo'], function (data) {
        enableFeaturesCheckbox.checked = data.enableFeatures !== undefined ? data.enableFeatures : defaultSettings.enableFeatures;
        enableTableSortCheckbox.checked = data.enableTableSort !== undefined ? data.enableTableSort : defaultSettings.enableTableSort;
        enablePoppinFontCheckbox.checked = data.enablePoppinFont !== undefined ? data.enablePoppinFont : defaultSettings.enablePoppinFont;
        enableTotalBoxCheckbox.checked = data.enableTotalBox !== undefined ? data.enableTotalBox : defaultSettings.enableTotalBox;
        enableAlertCheckbox.checked = data.enableAlert !== undefined ? data.enableAlert : defaultSettings.enableAlert;
        enableOldLogoCheckbox.checked = data.enableOldLogo !== undefined ? data.enableOldLogo : defaultSettings.enableOldLogo;
        
        // If settings do not exist in storage, initialize them
        if (data.enableFeatures === undefined) {
            chrome.storage.sync.set(defaultSettings);
        }
    });

    // Save each setting
    enableFeaturesCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enableFeatures: enableFeaturesCheckbox.checked });
    });
    enableTableSortCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enableTableSort: enableTableSortCheckbox.checked });
    });
    enablePoppinFontCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enablePoppinFont: enablePoppinFontCheckbox.checked });
    });
    enableTotalBoxCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enableTotalBox: enableTotalBoxCheckbox.checked });
    });
    enableAlertCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enableAlert: enableAlertCheckbox.checked });
    });
    enableOldLogoCheckbox.addEventListener('change', function () {
        chrome.storage.sync.set({ enableOldLogo: enableOldLogoCheckbox.checked });
    });
});