# Chrome Web Store submission

## Uploads

| Field              | File or value                                                           |
| ------------------ | ----------------------------------------------------------------------- |
| Extension package  | Run `npm run build` and upload `release/crx-devsniff-<version>.zip`.    |
| Store icon         | [logo-128.png](../../public/logo-128.png)                               |
| Screenshots        | [DevSniff in use](screenshot.png), [Know before you click](toolbar.png) |
| Small promo tile   | [DevSniff promo tile](small-promo-tile.png)                             |
| Category           | Developer Tools                                                         |
| Language           | English                                                                 |
| Homepage           | https://devsniff.webeefy.com/                                           |
| Support URL        | Leave blank while the repository is private.                            |
| Privacy policy URL | https://devsniff.webeefy.com/privacy/                                   |

Enable the built-in Support hub under **Account → Item support → Visibility** in the Chrome Web Store Developer Dashboard. Once the repository is public, you can use [GitHub Issues](https://github.com/Webeefy/devSniff/issues) as the Support URL. [Chrome Web Store support settings](https://developer.chrome.com/docs/webstore/support-users/)

See [website deployment](../../AGENTS.md#website-deployment) for the workflow that publishes the homepage and privacy policy.

## Short description

Identify frameworks, CMSs, libraries, analytics tags, and hosting technologies on the page you’re viewing.

## Detailed description

DevSniff shows you which technologies a website uses. Click its toolbar icon to see detected frameworks, CMSs, libraries, analytics tags, and server or hosting technologies in one popup.

- See available versions for technologies such as React, Vue, Angular, and WordPress.
- See which response header identified a server or hosting technology and the connection IP when the browser provides it.
- Identify Angular, Vue, React, and WordPress at a glance from the toolbar icon.

DevSniff inspects HTTP and HTTPS pages. It reads page signals, resource references, and main-document response headers. Technology detection and session caching take place in the browser. Version checks may request a React asset or RSS feed from the site you are viewing. DevSniff has no telemetry or external lookup service.

## Single purpose

Identify and display the technologies used by the current web page, including its client-side stack and server or hosting signals.

## Permission justifications

| Dashboard field  | Text to paste                                                                                                                                                                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activeTab`      | Lets DevSniff inspect the active page after the user clicks its toolbar icon, including when persistent access to that site has been withheld and Chrome grants temporary access on click.                                                     |
| `scripting`      | Runs the packaged detector in the top-level page and runs packaged version checks when React or WordPress is detected without an exact version.                                                                                                |
| `storage`        | Stores detected server and hosting results, connection IP, and React version results in local browser session storage so the popup can show them for the correct tab and document.                                                             |
| `webNavigation`  | Updates the technology icon when a top-level page loads or navigates and associates response metadata and version results with the correct document.                                                                                           |
| `webRequest`     | Reads response headers and the browser-reported connection IP for top-level HTTP and HTTPS pages so the popup can display Server & Hosting results.                                                                                            |
| Host permissions | HTTP and HTTPS access lets DevSniff update its technology icon as users navigate and read main-document response headers before the popup opens. The request listener is scoped to main documents, and the extension scans the top-level page. |

## Privacy practices

- **Remote code** — Select **No, I am not using remote code**. All executed detection code is bundled. React assets and WordPress feeds are read as data for version checks.
- **Data usage** — Review the dashboard definitions for **Web history** (page URLs), **Website content** (technology signals), and **User activity** (top-level navigation and response events). Check how the dashboard classifies the connection IP, which is the browser-reported endpoint for the loaded document and can be a proxy. Detection results stay in the browser. Version checks may request a same-origin React asset or WordPress RSS feed from the site being inspected. [Chrome Web Store user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- **Limited Use certification** — Data is used only for the disclosed detection feature. DevSniff does not sell or transfer user data for unrelated purposes or use it for lending decisions.
