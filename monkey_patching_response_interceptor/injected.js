
console.log('Fetch Interceptor - Injected script starting...');

(() => {
  // Store original fetch function
  const originalFetch = window.fetch;

  // if (!originalFetch) {
  //   console.error('Fetch API not available in this environment');
  //   return;
  // }
  console.log('originalFetch', originalFetch)
  // Override the fetch function
  window.fetch = function (...args) {
    const [resource, options = {}] = args;

    // Extract URL and method
    const url = typeof resource === 'string' ? resource : resource.url;
    const method = options.method || 'GET';

    console.log(`Intercepting fetch: ${method} ${url}`);

    // Call original fetch
    return originalFetch.apply(this, args)
      .then(async response => {
        try {

          // console.log('shouldInterceptFetch(url, method, response)', shouldInterceptFetch(url, method, response), "url", url)
          // Check if we should intercept this request
          if (shouldInterceptFetch(url, method, response)) {
            console.log(`Processing intercepted fetch: ${method} ${url}`);

            // Clone response to avoid consuming the original
            const clonedResponse = response.clone();

            // Read response body
            let responseBody = '';
            let responseHeaders = {};

            try {
              responseBody = await clonedResponse.text();
            } catch (error) {
              console.warn('Could not read response body:', error);
              responseBody = '[Could not read response body]';
            }

            console.log('responseBody___________________', responseBody)

            // Convert headers to object
            if (response.headers) {
              for (const [key, value] of response.headers.entries()) {
                responseHeaders[key] = value;
              }
            }

            // Prepare data to send
            const interceptedData = {
              url: url,
              method: method,
              status: response.status,
              statusText: response.statusText,
              headers: responseHeaders,
              responseBody: responseBody,
              timestamp: Date.now(),
              requestOptions: {
                headers: options.headers || {},
                body: options.body || null
              }
            };

            // Send to content script
            window.postMessage({
              type: "FETCH_INTERCEPTED",
              payload: interceptedData
            }, "*");

            console.log('Fetch data sent to content script');
          }
        } catch (error) {
          console.error('Error processing fetch response:', error);
        }

        // Always return the original response
        return response;
      })
      .catch(error => {
        console.error('Fetch request failed:', error);

        // Still try to log the failed request
        if (shouldInterceptFetch(url, method, null)) {
          postMessageDataObj = {
            type: "FETCH_INTERCEPTED",
            payload: {
              url: url,
              method: method,
              status: 0,
              statusText: 'Network Error',
              headers: {},
              responseBody: `Error: ${error.message}`,
              timestamp: Date.now(),
              requestOptions: {
                headers: options.headers || {},
                body: options.body || null
              },
              error: true
            }
          }
          console.log('background_______________________zzzzzz')
          window.postMessage(postMessageDataObj, "*");
        }

        // Re-throw the error
        throw error;
      });
  };

  // Function to determine which requests to intercept
  function shouldInterceptFetch(url, method, response) {
    if (!url) return false;

    // You can also filter by method
    const methodsToIntercept = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

    return url.includes("https://search.max360.us/api/v1/properties") &&
      methodsToIntercept.includes(method.toUpperCase())
  }

  console.log('Fetch interceptor successfully installed');

  // Optional: Log that the interceptor is active
  window.postMessage({
    type: "FETCH_INTERCEPTED",
    payload: {
      url: 'INTERCEPTOR_READY',
      method: 'SYSTEM',
      status: 200,
      statusText: 'OK',
      headers: {},
      responseBody: 'Fetch interceptor is active and ready',
      timestamp: Date.now(),
      requestOptions: {},
      system: true
    }
  }, "*");

})();
