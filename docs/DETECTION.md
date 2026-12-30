# How DevSniff detects technologies

Detection runs in your browser. DevSniff has no telemetry, ads, or external lookup service.

- **As you browse**, DevSniff checks the top-level HTTP or HTTPS page to update the toolbar icon. It reads the main document’s response headers and connection IP when available and keeps the results in browser session storage.
- **When you open the popup**, DevSniff inspects runtime objects, HTML metadata, and asset references. It rescans for up to 1.2 seconds to catch late initialization. Analytics results depend on which tags load with your consent and browser settings.
- **If a version is missing**, DevSniff may request a referenced React or Next.js script or a WordPress RSS feed from the current site. On GitHub it may also request a public React script from GitHub’s asset CDN without credentials. It reads these responses as text and never executes the downloaded code.

Changes to the URL fragment keep popup results and version lookups active. The toolbar rescans after the fragment stops changing. Browsers restrict extension access to internal pages and some protected sites.

See the [privacy policy](../PRIVACY.md) for details about requests and storage.

## Reading the results

- **Toolbar.** If the page uses several supported technologies, the icon prioritizes Angular, then Vue, React, and WordPress. Open the popup to see all matches.
- **Versions.** Exact versions appear in green. A dash (—) means DevSniff detected the technology but couldn’t determine its version. Hover over the dash to see “Version unknown”.
- **Server & Hosting.** Each match lists the response headers behind it, such as `X-Powered-By` for Express or `CF-Ray` for Cloudflare. If you installed DevSniff with the page already open, reload it to capture the response.
- **Connection IP.** When available, this is the remote address reported by the browser. It may belong to a CDN or reverse proxy. A local VPN proxy can appear as `127.0.0.1` or `::1`.

## Browser permissions

| Permission                                  | Purpose                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `activeTab`                                 | Grant temporary access to the active page when you click the extension icon.                                             |
| `scripting`                                 | Run the bundled toolbar and popup detectors and check React and WordPress versions.                                      |
| HTTP and HTTPS site access, `webNavigation` | Inspect pages after navigation, update the toolbar icon, and associate response headers with the loaded document.        |
| `webRequest`                                | Read the main-document response headers and remote IP for Server & Hosting.                                              |
| `storage`                                   | Save preferences locally and cache toolbar marks, React version lookups and Server & Hosting results in session storage. |
