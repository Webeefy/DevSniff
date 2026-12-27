# React version lookup and Lit detection

## Scope

Improve exact React version detection on modern Next.js builds and on GitHub. Add Lit detection for sites that expose the LitElement runtime. Keep the existing document checks and session cache. Record findings from the wider audit for later work.

## Audit on 2026-12-27

| Page                                                  | DevSniff result                              | Independent observation                                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [Next.js](https://nextjs.org/)                        | React, Next.js 16.6.0-canary.24, Vercel      | A Turbopack chunk exposed React 19.3.0-canary-a1612768-20261130.                                                                               |
| [OpenAI](https://openai.com/)                         | React, Next.js 16.5.1, Cloudflare, Vercel    | A Turbopack chunk exposed React 19.3.0-canary-89d7b2b4-20261123. A separate Cloudflare Web Analytics beacon was present.                       |
| [GitHub](https://github.com/react/react)              | React, version unknown                       | The page referenced a standalone React 19.3.1 asset on `github.githubassets.com`. It also registered a Turbo Frame and exposed lit-html 1.4.1. |
| [Reddit](https://www.reddit.com/)                     | Connection IP only                           | The signed-in page exposed LitElement 3.3.1 through `litElementVersions`. Several of its registered components had Lit lifecycle methods.      |
| [ChatGPT](https://chatgpt.com/)                       | React, Express, Cloudflare                   | React Router Framework Mode signals were present. The React version was unverified.                                                            |
| [Wikipedia](https://en.wikipedia.org/wiki/Main_Page)  | jQuery 3.7.1                                 | The generator reported MediaWiki 1.48.0-wmf.9. [ArchWiki](https://wiki.archlinux.org/title/MediaWiki) also uses MediaWiki.                     |
| [Mozilla](https://www.mozilla.org/en-US/)             | Connection IP only                           | The document response identified Fastly cache nodes in `X-Served-By` and Granian in `Server`.                                                  |
| [Svelte](https://svelte.dev/)                         | SvelteKit, Vercel                            | `globalThis.__svelte.v` reported Svelte major version 5.                                                                                       |
| [Stack Overflow](https://stackoverflow.com/questions) | jQuery 3.7.1, Google Analytics 4, Cloudflare | Svelte assets appeared on one load. The signed-in browser check showed no Svelte signal for that page load.                                    |

## Acceptance criteria

- Recover the React package version from the supported Turbopack and GitHub assets. Preserve existing framework chunk and module preload lookup.
- Inspect only script assets the document already references or has loaded. Bound the total time, requests, and bytes. Use credential-free requests for the explicitly supported GitHub asset.
- Keep the version unknown when the evidence is missing or conflicting. Preserve document-aware lookup and caching.
- Show Lit when LitElement exposes valid versions. Show a version only when a single LitElement version is present. A standalone lit-html signal is insufficient.
- Verify positive matches, coexistence with other technologies, and unrelated signals in Brave. Record results with the date.

## Follow-ups

- Svelte can report its major version even when SvelteKit is absent. Preserve the distinction between an exact version and a major version.
- Consider MediaWiki under CMS using the generator tag and Fastly under Server & Hosting using provider-specific response headers.
- Evaluate Cloudflare Web Analytics and React Router separately. Keep Hotwire Turbo, Granian, and standalone lit-html in the backlog.

## Verification on 2026-12-27

- The updated Brave popup showed React 19.3.1 on GitHub, React 19.3.0-canary-a1612768-20261130 on nextjs.org, and React 19.3.0-canary-89d7b2b4-20261123 on openai.com.
- The updated popup showed LitElement 3.3.1 in a signed-in Reddit session. A local fixture showed LitElement 3.3.1 alongside jQuery 3.7.1. A fixture with two distinct LitElement versions showed Version unknown. A lit-html-only fixture with an invalid LitElement version produced no LitElement result.
- Isolated lookup checks covered the older webpack and module preload formats, GitHub CDN origin and credentials, conflicting React versions, navigation, request and byte limits, and the timeout.
