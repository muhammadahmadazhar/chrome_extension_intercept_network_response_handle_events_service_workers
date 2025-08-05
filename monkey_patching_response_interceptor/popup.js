console.log("popup.js_______")

document.addEventListener("DOMContentLoaded", () => {
    console.log("popup dom loaded")
    chrome.runtime.sendMessage({ action: "get_response" }, (response) => {
        const el = document.getElementById("response");
        console.log("el", el, "res", response.responses)
        if (response && response.responses) {
            el.innerText = response.responses[0].responseBody;
        } else {
            el.innerText = "No response captured yet.";
        }
    });
});


console.log("end_popup.js_______")