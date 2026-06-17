chrome.storage.sync.get('enableOldLogo', function (data) {
    if (data.enableOldLogo) {
        (function() {
            'use strict';

            
            const newFaviconURL = 'https://6998262.app.netsuite.com/core/media/media.nl?id=146556&c=6998262&h=8xVl1IgzbFruQR307bcuPYnWZezNZ1cEoVye2TcIzTQU0Jfi&_xt=.ico';

            function changeFavicon() {
                let link = document.querySelector("link[rel*='shortcut icon']");
                if (!link) {
                    link = document.createElement('link');
                    link.rel = "shortcut icon";
                    document.getElementsByTagName('head')[0].appendChild(link);
                }
                link.type = 'image/x-icon';
                link.href = newFaviconURL;
            }

          
            window.addEventListener('load', changeFavicon);

          
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.addedNodes.length || mutation.removedNodes.length) {
                        changeFavicon(); 
                    }
                });
            });

            
            const headElement = document.querySelector('head');
            if (headElement) {
                observer.observe(headElement, {
                    childList: true,
                    subtree: true
                });
            }
        })();
    }
});