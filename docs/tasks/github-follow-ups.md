# GitHub follow-ups

## Release workflow

- [x] Add `docs/RELEASING.md`. Explain how to prepare a version bump, run the workflow, review both ZIPs, edit the release notes, and publish the draft. Include a release notes example covering new detectors, detection fixes, and user-facing changes.
- [x] Add a GitHub Actions workflow that runs only on manual dispatch and rejects runs outside `main`. Read the version from `package.json` and use `v<version>` as the release tag. Stop if that tag or a release for that version already exists.
- [x] Build the Chromium and Firefox ZIPs using the existing npm scripts. After both builds succeed, create a draft GitHub Release targeting the commit that was built and attach both ZIPs. Publication happens manually after review.

## Social preview

- [x] Create a [social preview](../../site/public/social-preview.png) with the DevSniff logo, the popup screenshot, and the homepage tagline “See what websites run on.” Check the project name and popup at link preview size. Use the same image on the homepage.
- [ ] Upload the social preview once the repository is public. GitHub only allows a first upload on a public repository.

## Backlog

- [ ] Once the repository is public, restore the [GitHub](https://github.com/Webeefy/devSniff) link in the extension settings footer and the website header. Verify both links while signed out.
- [ ] Add GitHub issue templates for detection bugs and new detector requests. For bugs, ask for a page URL, browser and extension versions, and expected and actual results. For detector requests, ask for the technology and a public example page.
