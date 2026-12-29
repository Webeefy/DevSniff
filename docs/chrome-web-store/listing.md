# DevSniff for the Chrome Web Store

## Uploads

| Field              | File or value                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Extension package  | Run `npm run build` after the version bump. Upload `release/crx-devsniff-<version>.zip`. |
| Store icon         | [DevSniff](../../public/logo-128.png) (128 × 128)                                        |
| Small promo tile   | [Website technology detector](small-promo-tile.png) (440 × 280)                          |
| Marquee promo tile | [See what websites run on](marquee.png) (1400 × 560)                                     |
| Category           | Developer Tools                                                                          |
| Language           | English                                                                                  |
| Homepage           | https://devsniff.webeefy.com/                                                            |
| Support URL        | https://github.com/Webeefy/DevSniff/issues                                               |
| Privacy policy URL | https://devsniff.webeefy.com/privacy/                                                    |

Enable the built-in [Support hub](https://developer.chrome.com/docs/webstore/support-users/) under **Account → Item support → Visibility**.

### Screenshot order

Upload these five 1280 × 800 PNGs in order. The examples use sample results from the [design preview](../design-preview.html).

1. [Identify website technologies](screenshots/01-overview.png)
2. [Know before you click](screenshots/02-toolbar.png)
3. [Find exact versions](screenshots/03-versions.png)
4. [Inspect server details](screenshots/04-server-hosting.png)
5. [Light or dark?](screenshots/05-themes.png)

The [Chrome Web Store image guide](https://developer.chrome.com/docs/webstore/images) allows up to five screenshots. To refresh the images, run `npm run dev:design`, keep the default DevSniff palette, icons and Mixed backgrounds, and capture each artwork at 100% without the preview controls.

## Short description

Identify frameworks, CMSs, libraries, analytics tags, and hosting technologies on the page you’re viewing.

## Detailed description

Curious what a website runs on? Pin DevSniff to spot Angular, Vue, React or WordPress in your toolbar as you browse. Click the icon to see what else the page uses.

- Check frameworks and libraries such as Next.js, VitePress, React Router and jQuery. Exact versions appear in green when available. A dash means the version is unknown.
- Identify CMSs such as WordPress and MediaWiki, plus WordPress features like Gutenberg.
- Spot analytics tags such as Google Analytics 4 and Fathom Analytics. Results depend on which tags load with your consent and browser settings.
- See which response headers point to servers and hosting providers such as nginx and Cloudflare. Check the connection IP when your browser reports it.
- Choose the DevSniff or Minimal palette, show or hide technology icons, and use light mode, dark mode or your system setting.

On HTTP and HTTPS pages, DevSniff uses the page URL and technology signals to update the toolbar icon. It reads the main document’s response headers and connection IP for the popup. Opening the popup runs a more detailed scan in your browser.

DevSniff saves appearance settings on this device and keeps per-tab results in browser session storage. To check a version, it may request a React script or WordPress RSS feed from the current site. On GitHub it may also request a public React script from GitHub’s asset CDN without credentials. DevSniff has no telemetry, ads or external lookup service.

DevSniff is free and open source. You can inspect the code, report issues, and contribute new detectors on GitHub.

https://github.com/Webeefy/DevSniff

## Single purpose

Identify and display the technologies used by the current web page, including its client-side stack and server or hosting signals.

## Permission justifications

| Dashboard field  | Text to paste                                                                                                                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `activeTab`      | Lets DevSniff inspect the active page when the user clicks the toolbar icon, including when Chrome grants temporary access to a site where ongoing access was withheld.                                                                                                                           |
| `scripting`      | Runs bundled detectors in the top-level page to update the toolbar icon and populate the popup. Runs bundled version checks when React or WordPress is detected without an exact version.                                                                                                         |
| `storage`        | Saves the palette, color scheme and icon preference locally. Session storage keeps the toolbar mark, server and hosting matches, connection IP and React lookup result, including the page URL without its fragment, for the relevant tab and document.                                           |
| `webNavigation`  | Updates the toolbar icon on top-level navigation and associates response metadata and version lookups with the correct document so results from an earlier page are discarded.                                                                                                                    |
| `webRequest`     | Reads main-document response headers and the browser-reported connection IP to identify server and hosting technologies and show the source of each match.                                                                                                                                        |
| Host permissions | Access to HTTP and HTTPS sites lets DevSniff check the top-level page for toolbar marks and read the main document’s response headers as the user browses, before the popup opens. Version checks can read same-origin resources and a public React script referenced by GitHub on its asset CDN. |

## Privacy practices

- **Remote code** — Select **No, I am not using remote code**. All executable extension code ships in the package. The version checks read scripts and RSS feeds as text and never execute the fetched content.
- **Data usage** — The [published listing](https://chromewebstore.google.com/detail/devsniff/dhghjdpahpjfiemgilpkcincldkcihij) discloses the three categories below. Review them against the [dashboard definitions](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) before submitting.
- **Limited Use** — DevSniff uses this information only for technology detection and display. It does not sell user data, transfer it for unrelated purposes or use it for credit or lending decisions.

| Category        | What DevSniff handles                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web history     | The current URL identifies the page. A React lookup caches the URL without its fragment, including any query string, for that tab and document.   |
| User activity   | Top-level navigation and response events trigger toolbar and server updates. DevSniff does not track clicks, keystrokes or scrolling on websites. |
| Website content | Page markers, resource references, analytics configuration, version signals and main-document response headers identify technologies.             |

The connection IP is the remote endpoint reported by the browser. It may belong to a proxy or CDN. DevSniff does not use it to locate the user.

Before submitting, verify that the [live policy](https://devsniff.webeefy.com/privacy/) matches [PRIVACY.md](../../PRIVACY.md), including appearance settings, session storage and version requests. The [website workflow](../../AGENTS.md#website-deployment) deploys policy changes from `main`. See the [Chrome Web Store user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).
