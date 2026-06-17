// alert.js

chrome.storage.sync.get('enableAlert', function(data) {
    if (data.enableAlert) {  // Only run if the 'enableAlert' setting is true
        (function() {
            'use strict';

            // Function to initialize the MutationObserver
            function initObserver() {
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        mutation.addedNodes.forEach((node) => {
                            if (node.nodeType === Node.ELEMENT_NODE) { // Check if it's an element node
                                if (node.id === 'div__alert') {
                                    styleAlertBox(node);
                                } else if (node.id === 'dadRecordDropZoneBackground' || node.id === 'dadRecordDropZone') {
                                    adjustMargins(node);
                                }
                            }
                        });
                    });
                });

                observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });
            }

            // Wait until the DOM is fully loaded if needed
            if (document.body) {
                initObserver();
            } else {
                // If the body isn't available yet, listen for when it becomes available
                document.addEventListener('DOMContentLoaded', initObserver);
            }

            function styleAlertBox(alertBox) {
                // Remove existing styles
                alertBox.removeAttribute('style');

                // Apply new styles
                Object.assign(alertBox.style, {
                    position: 'fixed',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: '999',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    padding: '12px 20px',
                    maxWidth: '600px',
                    width: '90%',
                    fontFamily: 'Arial, sans-serif',
                    fontSize: '14px',
                    lineHeight: '1.4',
                    border: '1px solid #e0e0e0',
                    color: '#333333'
                });

                // Style the content
                const content = alertBox.querySelector('.alertContent');
                if (content) {
                    content.style.paddingRight = '20px'; // Space for close button
                }

                // Create and append the close button
                const closeButton = document.createElement('button');
                closeButton.innerHTML = '&times;';
                Object.assign(closeButton.style, {
                    position: 'absolute',
                    top: '0px',
                    right: '0px',
                    background: 'none',
                    border: 'none',
                    fontSize: '20px',
                    cursor: 'pointer',
                    color: '#999999',
                    padding: '0 5px'
                });
                closeButton.onmouseover = () => closeButton.style.color = '#333333';
                closeButton.onmouseout = () => closeButton.style.color = '#999999';
                closeButton.onclick = () => alertBox.style.display = 'none';
                alertBox.appendChild(closeButton);

                // Animate the alert box
                alertBox.style.opacity = '0';
                alertBox.style.transition = 'opacity 0.3s ease';
                setTimeout(() => alertBox.style.opacity = '1', 100);
            }

            function adjustMargins(element) {
                if (element.id === 'dadRecordDropZoneBackground' || element.id === 'dadRecordDropZone') {
                    element.style.marginTop = '-70px';
                }
            }
        })();
    }
});