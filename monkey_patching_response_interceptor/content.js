console.log("content.js_______")

// Inject the file into the page
chrome.runtime.sendMessage({ action: "inject_injected_js" });

// Listen for postMessage from the page
// Listen for fetch interceptions from injected script
window.addEventListener("message", (event) => {
    // Only accept messages from the same window and our interceptor
    if (event.source !== window || event.data?.type !== "FETCH_INTERCEPTED") {
        return;
    }

    console.log("Content script received fetch data:", event.data);

    // Send to background script
    chrome.runtime.sendMessage({
        action: "save_response",
        data: event.data.payload
    }).catch(error => {
        console.error("Error forwarding fetch data to background:", error);
    });
});


console.log("end_content.js_______")
