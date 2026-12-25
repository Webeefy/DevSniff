# Releasing DevSniff

Add user-facing changes to `Unreleased` in [CHANGELOG.md](../CHANGELOG.md) as they land. Mention new detectors, detection fixes, and changes people will notice in the extension.

## Prepare and publish a release

1. Set the release version in `package.json` and `package-lock.json`. To update both without creating a commit or tag, run `npm version <version> --no-git-tag-version`.
2. Move the relevant entries from `Unreleased` in `CHANGELOG.md` into a section headed `## <version>`, for example `## 1.1.0`. Keep the `Unreleased` heading for future entries and merge the version and notes into `main` together.
3. In GitHub Actions, open **Draft extension release**, choose **Run workflow**, and select `main`. The workflow builds both browser ZIPs and creates a draft based on the commit it built. It uses the matching changelog section for the draft’s description.
4. Open the draft under **Releases**. Verify that both `crx-devsniff-<version>.zip` and `firefox-devsniff-<version>.zip` are attached, and review the release notes. Keep substantive edits in `CHANGELOG.md` as well. Choose **Publish release** when the draft is ready.

For the first release, the `1.0.0` version and announcement are already prepared. Start by running the workflow once it is on `main`.

If the workflow reports an existing tag or release, check the existing release before retrying. If an asset upload failed after GitHub created the draft, review the draft and complete its uploads before publishing.

## Release notes example

```markdown
## 1.1.0

- Added detection for a new CMS.
- Fixed a false WordPress match on pages that only reference WordPress assets.
- Made the popup easier to read when the page URL is long.
```
