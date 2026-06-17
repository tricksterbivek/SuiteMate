chrome.storage.sync.get('enableFeatures', function (data) {
    if (data.enableFeatures) {
        (function ($) {
            $(function () {
                const windowHeight = $(window).height();
                const excludedPages = [
                    "itemship.nl",   // Item Fulfillment
                    "itemrcpt.nl"  // Item Receipt
                ];

                // Check if the current page URL matches any of the excluded patterns
                const isExcludedPage = () => {
                    const url = window.location.href;
                    return excludedPages.some(pattern => url.includes(pattern));
                };

                const isViewMode = () => {
                    return !$('.uir-machine-table-container input, .uir-machine-table-container select').length;
                };
            const applyStyles = () => {
                if (!isExcludedPage() && !isViewMode()) return;


                // Inject CSS styles for sticky headers and frozen columns
                $('<style>')
                .prop('type', 'text/css')
                .html(`
                    .uir-machine-table-container {
                        position: relative;
                    }
                    /* Header font size specifically for th elements */
                    .uir-machine-table-container .uir-machine-headerrow th,
                    .uir-machine-table-container .uir-list-headerrow th {
                        font-size: 11px !important;
                        white-space: nowrap !important;
                        overflow: hidden !important;
                        text-overflow: ellipsis !important;
                        padding: 8px 12px;
                    }
                    /* Row data font size specifically for td elements */
                    .uir-machine-table-container .uir-machine-row td {
                        font-size: 14px !important;
                    }
                    .uir-machine-headerrow,
                    .uir-list-headerrow {
                        position: sticky !important;
                        top: 0;
                        background: #fff;
                        z-index: 1000;
                        white-space: nowrap !important;
                        overflow: hidden !important;
                        text-overflow: ellipsis !important;
                        min-height: 35px;
                        line-height: 1.2;
                    }
                    .uir-machine-table-container td:first-child,
                    .uir-machine-table-container th:first-child {
                        position: sticky !important;
                        left: 0;
                        background: #fff;
                        z-index: 999;
                        box-shadow: 0.5px 0 0 0 #ccc;
                        width: 150px;
                    }
                    .uir-machine-table-container th:first-child {
                        font-size: 14px !important;
                    }
                    /* Button row styles */
                    .machineButtonRow {
                        background: #fff !important;
                        display: flex !important;
                        align-items: center !important;
                    }
                    .uir-machine-button-row {
                        position: sticky !important;
                        bottom: 0;
                        background: #fff;
                        z-index: 1001 !important;
                    }
                    /* Simplified button styles */
                    .nlinlineeditbutton {
                        min-width: fit-content !important;
                        width: auto !important;
                    }
                    .machBnt td.bntBg {
                        min-width: fit-content !important;
                        width: auto !important;
                    }
                    /* Header hover effect */
                    .uir-machine-headerrow th:hover,
                    .uir-list-headerrow th:hover {
                        position: relative;
                    }
                    .uir-machine-headerrow th:hover::after,
                    .uir-list-headerrow th:hover::after {
                        content: attr(data-column-name);
                        position: absolute;
                        background: #333;
                        color: #fff;
                        padding: 5px;
                        border-radius: 3px;
                        font-size: 12px;
                        bottom: 100%;
                        left: 50%;
                        transform: translateX(-50%);
                        white-space: nowrap;
                        z-index: 1001;
                    }
                `)
                .appendTo('head');

            // Set max height for containers that are taller than the window height
            $('.uir-machine-table-container')
                .filter((index, elem) => $(elem).height() > windowHeight)
                .css('max-height', '67vh')
                .css('overflow', 'auto');

            // Set fixed width for the first column in all rows except buttons
            $('.uir-machine-table-container tr:not(.uir-machine-button-row)').find('td:first-child, th:first-child').css('width', '150px');
        };

        // Initialize styles
        applyStyles();

        // Observer to apply styles on DOM changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length || mutation.attributeName === 'class') {
                    applyStyles();
                }
            });
        });
        observer.observe(document.body, {
            childList: true,
            attributes: true,
            subtree: true,
            attributeOldValue: true,
            characterDataOldValue: true
        });
    });
    })(jQuery);
}
});