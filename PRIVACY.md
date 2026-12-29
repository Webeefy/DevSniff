# DevSniff privacy policy

The DevSniff browser extension uses page and network information to identify the technologies behind the page you are viewing. Detection runs in your browser.

## Information the extension uses

- When a top-level HTTP or HTTPS page loads or navigates, DevSniff uses its URL and page signals to update the toolbar icon. It reads the main document’s response headers and connection IP, when available, for the Server & Hosting section.
- When you open the popup, DevSniff reads the current page’s URL, technology-related signals in the page, referenced resources, and analytics tag configuration visible to the page. It uses those signals to display detected technologies and available versions.
- DevSniff may request a same-origin React asset or WordPress RSS feed from the current site to check a version. On GitHub, DevSniff may also request the public React script that the page references on GitHub’s asset CDN. The CDN request omits credentials and rejects redirects. The destination receives the usual information associated with that request. DevSniff reads the resource as data.

## Storage and sharing

DevSniff saves your popup palette, color scheme and technology icon preference in local extension storage on this device.

DevSniff keeps the selected toolbar mark, server and hosting results and React version lookups in browser session storage for the associated tab and document. Closing the tab removes those entries. Browser session storage is cleared when the browser session ends.

The extension has no telemetry or advertising. It does not send detection results, browsing history, page content, response headers, or the reported connection IP to the developer or to external lookup services. DevSniff does not sell user data or use it for advertising or credit decisions. Its use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Website theme

The DevSniff website stores your selected theme in your browser’s local storage.

## Privacy contact

For questions about this policy, email [DevSniff@webeefy.com](mailto:DevSniff@webeefy.com).
