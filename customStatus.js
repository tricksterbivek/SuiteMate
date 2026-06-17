chrome.storage.sync.get('enableCustomStatus', function (data) {
    if (data.enableCustomStatus) {
        window.onload = () => {
            const recordStatus = document.querySelector('.uir-record-status');

            if (recordStatus) {
                Object.assign(recordStatus.style, {
                    padding: "2px 20px",
                    borderRadius: "10px",
                    backgroundColor: "#D5E0EC",
                    color: "#303030",
                    fontSize: "16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    margin: "0px 0px 0px 20px",
                    width: "fit-content"
                });
            }
        };
    }
});
