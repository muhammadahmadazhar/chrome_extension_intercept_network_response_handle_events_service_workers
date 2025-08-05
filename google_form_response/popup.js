document.getElementById('saveBtn').addEventListener('click', async () => {
    const field1 = document.getElementById('field1').value;
    const field2 = document.getElementById('field2').value;
    const resultDiv = document.getElementById('result');

    // Get the active tab (Google Form page)
    const [formTab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Step 1: Fill and submit the Google Form
    await chrome.scripting.executeScript({
        target: { tabId: formTab.id },
        function: fillGoogleFormAndSubmit,
        args: [field1, field2]
    });

    resultDiv.textContent = "Form submitted. Loading user account...";

    // Step 2: Wait a few seconds for form submission
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 3: Open Max360 profile page in the same tab
    // await chrome.tabs.update(formTab.id, {
    //     url: "https://search.max360.us"
    // });

    // Step 4: Wait for page load
    await waitForTabToFinishLoading(formTab.id);

    // Step 5: Inject script to fetch the API data
    // const [{ result }] = await chrome.scripting.executeScript({
    //     target: { tabId: formTab.id },
    //     function: fetchResponseDataXHR,
    // });

    // console.log("bbbbbbbbbbbbb____", result)

    if (result?.user_account) {
        resultDiv.textContent = "User Account: " + result.user_account;
    } else {
        resultDiv.textContent = "Failed to fetch user account.";
    }
});

// Fills and submits the Google Form
function fillGoogleFormAndSubmit(value1, value2) {
    const inputs = document.querySelectorAll('input[type="text"], textarea');

    if (inputs.length >= 2) {
        inputs[0].value = value1;
        inputs[1].value = value2;

        inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
        inputs[1].dispatchEvent(new Event('input', { bubbles: true }));

        const submitBtn = document.querySelector('div[role="button"][aria-label*="Submit"]');
        if (submitBtn) submitBtn.click();
        else alert("Submit button not found.");
    } else {
        alert("Unable to find form fields.");
    }
}

// Wait for page load before injecting scripts
function waitForTabToFinishLoading(tabId) {
    return new Promise((resolve) => {
        const check = () => {
            chrome.tabs.get(tabId, (tab) => {
                if (tab.status === "complete") {
                    resolve();
                } else {
                    setTimeout(check, 500);
                }
            });
        };
        check();
    });
}

