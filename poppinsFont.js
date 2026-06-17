
chrome.storage.sync.get('enablePoppinFont', function (data) {
    if (data.enablePoppinFont) {
(function ($) {
    $(function () {
        // Load Poppins font from Google Fonts
        $('head').append('<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet" type="text/css">');

        // Apply Poppins font with a slightly smaller font size to all text elements
        $('<style>')
            .prop('type', 'text/css')
            .html(`
                * {
                    font-family: 'Poppins', sans-serif !important;
                }
            `)
            .appendTo('head');
    });
})(window.jQuery);
    }
})