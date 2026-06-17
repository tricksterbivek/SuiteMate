// Applies the bundled Poppins font across NetSuite (no external CDN — fonts ship with the
// extension and are loaded via web_accessible_resources, so it works offline and CSP-safe).
chrome.storage.sync.get('enablePoppinFont', function (data) {
    if (!data.enablePoppinFont) return;
    if (document.getElementById('suitemate-poppins-style')) return;

    const fontUrl = (weight) => chrome.runtime.getURL('fonts/poppins-' + weight + '.woff2');
    const face = (weight) =>
        `@font-face{font-family:'Poppins';font-style:normal;font-weight:${weight};` +
        `font-display:swap;src:url('${fontUrl(weight)}') format('woff2');}`;

    const style = document.createElement('style');
    style.id = 'suitemate-poppins-style';
    style.textContent =
        face(400) + face(500) + face(600) +
        `* { font-family: 'Poppins', sans-serif !important; }`;

    (document.head || document.documentElement).appendChild(style);
});
