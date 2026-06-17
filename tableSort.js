chrome.storage.sync.get('enableTableSort', function (data) {
    if (data.enableTableSort) {
(function($) {
    function main() {
        if (window.location.href.indexOf('e=T') === -1 && window.location.href.indexOf('ispop=T') === -1) {
            function sortTable($table, columnIndex, ascending) {
                var $rows = $table.find('tr.uir-machine-row').toArray();
                $rows.sort(function(a, b) {
                    var A = $(a).find('td').eq(columnIndex).text().replace(/,/g, '').trim();
                    var B = $(b).find('td').eq(columnIndex).text().replace(/,/g, '').trim();
                    var numA = parseFloat(A);
                    var numB = parseFloat(B);
                    if (!isNaN(numA) && !isNaN(numB)) {
                        return ascending ? numA - numB : numB - numA;
                    } else {
                        A = A.toLowerCase();
                        B = B.toLowerCase();
                        return ascending ? A.localeCompare(B) : B.localeCompare(A);
                    }
                });
                $.each($rows, function(index, row) {
                    $table.children('tbody').append(row);
                });
            }

            $(document).on('click', '.uir-machine-headerrow td', function() {
                var $headerCell = $(this);
                var $table = $headerCell.closest('table');
                var columnIndex = $headerCell.index();
                var isAscending = $headerCell.hasClass('sort-asc');
                $table.find('td').removeClass('sort-asc sort-desc');
                $headerCell.addClass(isAscending ? 'sort-desc' : 'sort-asc');
                sortTable($table, columnIndex, !isAscending);
            });

            $('<style>').prop('type', 'text/css').html(`
            .uir-machine-headerrow td {
                cursor: pointer;
                user-select: none;
                padding: 8px 10px;
                font-weight: bold;
                text-shadow: none;
                box-shadow: none;
                background-color: #f0f0f0;
                border-bottom: 2px solid #ccc;
                border-top: 1px solid #ddd;
                white-space: nowrap;
            }
            td.sort-asc::after, td.sort-desc::after {
                font-size: 10px;
                margin-left: 5px;
                color: #333;
                content: '';
                display: inline-block;
            }
            td.sort-asc::after {
                content: '\\25B2';
            }
            td.sort-desc::after {
                content: '\\25BC';
            }
            `).appendTo('head');
        }
    }

            main();
        })(jQuery);
    }
});