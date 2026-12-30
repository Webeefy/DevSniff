# Manual detection checks

[Build and load DevSniff](INSTALLATION.md), then open the popup on each test page. Record the date, browser, and observed results when testing a new detector.

| Scenario                                                                                 | Expected result                                                                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Angular app with an `ng-version` host attribute                                          | Angular with the version from the attribute                                                       |
| Angular Material app or an Angular app with a PrimeNG button                             | Angular                                                                                           |
| Static page without Angular                                                              | No Angular result                                                                                 |
| Astro page with generator metadata                                                       | Astro with an exact version                                                                       |
| Astro page with interactive islands, no generator metadata, and a preloaded React module | Astro with a dash for the unknown version and React with the version from the module              |
| Next.js app                                                                              | React and Next.js, with their versions when available. No Astro result.                           |
| WordPress page exposing core assets and platform signals                                 | WordPress, with a version if the page exposes it                                                  |
| WordPress page exposing theme files, core CSS, and an RSS feed                           | WordPress with a version from the feed if the generator includes it                               |
| Main document with `X-Powered-By: Express`, `Server: nginx`, and `CF-Ray`                | Express, nginx, and Cloudflare with their respective header names                                 |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/)                                 | Express from `X-Powered-By` and Cloudflare from `CF-Ray` (observed in Brave on November 26, 2026) |
| Only a redirect response or an iframe exposes one of those headers                       | No header match from the redirect or iframe                                                       |
| Main document served from a public IP                                                    | Connection IP appears when the browser reports it.                                                |
| Main document served on localhost                                                        | Connection IP can be a loopback address.                                                          |
| A page changes its URL fragment continuously with `location.replace()`                   | The popup shows the current URL and completes detection and version lookups                       |

Check the toolbar on Angular, Vue, React, and WordPress pages and on a page where none of them is present. If WordPress and one of these frameworks coexist, the popup should show both and the toolbar should use the framework icon. To verify the React version cache, reopen the popup after the lookup finishes, then reload or navigate to trigger a fresh lookup.
