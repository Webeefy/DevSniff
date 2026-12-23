# DevSniff privacy policy

DevSniff uses page and network information to identify the technologies behind the page you are viewing. Detection runs in your browser.

## Information DevSniff uses

- When a top-level HTTP or HTTPS page loads or navigates, DevSniff uses its URL and page signals to update the toolbar icon. It reads the main document’s response headers and connection IP, when available, for the Server & Hosting section.
- When you open the popup, DevSniff reads the current page’s URL, technology-related signals in the page, referenced resources, and analytics tag configuration visible to the page. It uses those signals to display detected technologies and available versions.
- DevSniff may request a same-origin React asset or WordPress RSS feed from the current site to check a version. The site receives the usual information associated with that request. DevSniff reads the resource as data.

## Storage and sharing

DevSniff keeps server and hosting results and React version lookups in browser session storage for the associated tab and document. Closing the tab removes those entries. Browser session storage is cleared when the browser session ends.

DevSniff has no developer-operated server, telemetry, or advertising. It does not send detection results, browsing history, page content, response headers, or the reported connection IP to the developer or to external lookup services. DevSniff does not sell user data or use it for advertising or credit decisions. Its use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including the Limited Use requirements.

For privacy questions, [contact the maintainer through the project repository](https://github.com/LekcRg/devSniff/issues/new).
