console.log("Background script loaded");

let interceptedResponses = [];
const MAX_RESPONSES = 50; // Limit stored responses

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("Background received message:", message);

    if (message.action === "save_response") {
        // Store the intercepted response with timestamp
        console.log('Processing save_response action...');
        try {
            const responseData = {
                ...message.data,
                timestamp: new Date().toISOString(),
                tabId: sender.tab?.id,
                url: sender.tab?.url
            };

            console.log('responseData______save_response', responseData)

            interceptedResponses.unshift(responseData);

            console.log('interceptedResponses____abc', interceptedResponses)

            // Keep only the latest responses
            if (interceptedResponses.length > MAX_RESPONSES) {
                interceptedResponses = interceptedResponses.slice(0, MAX_RESPONSES);
            }

            console.log("Saved response, total count:", interceptedResponses.length);
            // Send response back to content script
            sendResponse({ success: true, count: interceptedResponses.length });

        } catch (error) {
            console.error("Error processing save_response:", error);
            sendResponse({ success: false, error: error.message });
        }
        return true; // Keep message channel open
    }

    if (message.action === "get_response") {
        console.log("get_response action received, count:", interceptedResponses.length);
        sendResponse({ responses: interceptedResponses });
        return true;
    }

    if (message.action === "inject_injected_js" && sender.tab?.id) {
        console.log("Injecting script into tab:", sender.tab.id);

        chrome.scripting.executeScript({
            target: { tabId: sender.tab.id },
            files: ["injected.js"],
            world: "MAIN"
        }).then(() => {
            console.log("Script injection successful");
            sendResponse({ success: true });
        }).catch(error => {
            console.error("Script injection failed:", error);
            sendResponse({ success: false, error: error.message });
        });

        return true; // Keep message channel open for async response
    }

    if (message.action === "clear_responses") {
        console.log("Clearing responses...");
        interceptedResponses = [];
        sendResponse({ success: true });
        return true;
    }

    console.warn("Unknown action:", message.action);
    sendResponse({ success: false, error: "Unknown action" });
    return true;

});