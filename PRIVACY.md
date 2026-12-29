# DevSniff privacy policy

The DevSniff browser extension uses page and network information to identify the technologies behind the page you are viewing. Detection runs in your browser.

## Information the extension uses

- When a top-level HTTP or HTTPS page loads or navigates, DevSniff uses its URL and page signals to update the toolbar icon. It reads the main document’s response headers and connection IP, when available, for the Server & Hosting section.
- When you open the popup, DevSniff reads the current page’s URL, technology-related signals in the page, referenced resources, and analytics tag configuration visible to the page. It uses those signals to display detected technologies and available versions.

## Version checks

If you open the popup and the page does not expose an exact React or WordPress version, DevSniff may make additional requests.

- For React, DevSniff may request scripts from the same origin as the page. These requests can include cookies for that site. On GitHub, it may also request a public React script referenced by the page on GitHub’s asset CDN. The CDN request omits credentials. React version checks reject redirects.
- For WordPress, DevSniff may request an RSS feed from the same origin without credentials.

The site or CDN receives the request, including the network address it comes from. DevSniff reads the response as text to find a version and does not execute downloaded code.

## Storage and sharing

DevSniff saves your popup palette, color scheme and technology icon preference in local extension storage on this device.

DevSniff uses browser session storage to keep the toolbar mark, server and hosting matches, and connection IP for each tab. The connection IP identifies the remote endpoint reported by the browser, which may be a proxy or CDN. DevSniff does not save the full response headers.

To reuse a React version check on the same page, DevSniff stores the result, tab and document identifiers, and the page URL in session storage. The URL includes any query string and excludes the fragment after `#`. Closing the tab removes its entries. Browser session storage is cleared when the browser session ends.

The extension has no telemetry or advertising. It does not send detection results, browsing history, page content, response headers, or the reported connection IP to the developer or to external lookup services. DevSniff does not sell user data or use it for advertising or credit decisions. Its use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Website theme

The DevSniff website stores your selected theme in your browser’s local storage.

## Privacy contact

For questions about this policy, email [DevSniff@webeefy.com](mailto:DevSniff@webeefy.com).
