# SuiteMate

A Chrome extension that enhances the [NetSuite](https://www.netsuite.com/) UI with a set of
quality-of-life improvements you can toggle on and off from the toolbar popup.

> Crafted with ❤️ by [Trickster (Bivek Shah)](https://www.linkedin.com/in/bivekshah/) · v1.1

## Features

Each feature can be enabled/disabled individually from the **SuiteMate Settings** popup:

| Feature          | What it does                                          |
| ---------------- | ----------------------------------------------------- |
| **Freeze Pane**  | Fixes the header and item column so they stay visible while scrolling lists/sublists. |
| **Table Sorting**| Adds enhanced, click-to-sort controls to tables.      |
| **Poppins Font** | Applies the modern Poppins typeface across the UI.    |
| **Total Box**    | Improves visibility of totals.                        |
| **Alerts**       | Custom on-page notifications.                          |
| **Old Logo**     | Swaps in the classic NetSuite logo.                   |
| **Custom Status**| Custom status styling/labels.                         |

## Installation (unpacked)

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the project folder.
5. Pin **SuiteMate** to your toolbar, open any NetSuite page, and click the icon to toggle features.

## How it works

- **Manifest V3** Chrome extension.
- Content scripts are injected on `*://*.netsuite.com/*` at `document_start`:
  `content.js`, `customLogo.js`, `tableSort.js`, `poppinsFont.js`, `totalBox.js`,
  `alert.js`, `customStatus.js` (with bundled `jquery.min.js`).
- Feature toggles are persisted using the `storage` permission and read by the content
  scripts on each page load.
- The popup UI lives in `popup.html` / `popup.css` / `popup.js`.

## Project structure

```
manifest.json        # MV3 manifest (permissions, content scripts, action popup)
popup.html/.css/.js  # toolbar popup + settings UI
content.js           # core content-script entry
customLogo.js        # "Old Logo" feature
tableSort.js         # "Table Sorting" feature
poppinsFont.js       # "Poppins Font" feature
totalBox.js          # "Total Box" feature
alert.js             # "Alerts" feature
customStatus.js      # "Custom Status" feature
jquery.min.js        # bundled dependency
images/              # 16/48/128 icons
```

## License

[MIT](./LICENSE) © 2025 Bivek Shah
