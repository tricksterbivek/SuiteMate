// totalBox.js

chrome.storage.sync.get('enableTotalBox', function (data) {
    if (data.enableTotalBox) {
(function() {
    'use strict';

    // Inject custom CSS for a more aesthetic look
    const style = document.createElement('style');
    style.textContent = `

        .bgmd {
            border-radius: 20px;
        }

        .totallingtable {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            width: 100%; /* Full width to utilize space */
            border-collapse: collapse;
            box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
            border-radius: 20px;
            overflow: hidden; /* Ensures the border-radius is respected */
        }

        .totallingtable caption {
            background-color: #4a69bd; /* A pleasant blue */
            color: #ffffff;
            font-size: 18px;
            padding: 5px 15px;
            text-align: center;
            border-bottom: 1px solid #dddddd;
            border-radius: 8px;
        }

        .totallingtable td {
            background-color: #ffffff;
            border: none; /* Removing internal borders for a cleaner look */
            color: #333;
            font-size: 16px;
        }

        .totallingtable tr:not(:last-child) td {
            border-bottom: 2px solid #f8f9fa; /* Light gray for subtle separation */
        }

        .totallingtable .uir-field-wrapper-cell {
            background-color: #ffffff; /* Avoiding unnecessary background fills */
        }

        .totallingtable caption {
            background-color: #D83232; /* Red background for the caption */
        }

        .totallingtable .uir-totallingtable-seperator div {
            display: none; /* Remove old style separators */
        }

        .totallingtable .totallingtable_total .uir-field-wrapper {
            background-color: #dff9fb; /* Light blue for the total row for emphasis */
            border-radius: 7px;
        }

        .totallingtable .uir-label {
            font-weight: 600; /* Slightly bolder labels for better legibility */
            margin-bottom: 4px; /* Space between label and value */
        }

        .totallingtable .uir-field {
            color: #444; /* Darker text for better readability */
            font-weight: 400; /* Normal weight for values */
        }
    `;
    document.head.appendChild(style);
})();
    } 
})