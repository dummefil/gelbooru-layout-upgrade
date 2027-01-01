# Booru Layout Upgrade

One Tampermonkey userscript for **Gelbooru** and **Rule34.xxx**. It includes the CSS; no Stylus, jQuery dependency or local server is needed to run it.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/). Disable the previous Gelbooru script and its Stylus styles to avoid duplicate controls and conflicting rules.
2. [Install the latest userscript](https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js) and confirm in Tampermonkey. If the browser downloads the file instead, copy its contents into **Tampermonkey → Create a new script**, replacing the template, and save.
3. Refresh a post or search results page. For previous/next navigation, open a post **from a search**.

## Controls

- **Focus** hides the site menus, fits the post to the viewport and gives the tags a separate scroll area on desktop. Turn it off to access the original layout. Ad slots stay hidden in either mode. This is cosmetic filtering, not network blocking.
- **‹ / ›** navigate the current search. A post without search context may have no neighbours.
- **Slideshow** advances after the selected delay in milliseconds (default: 2000) for images, or at the end of a video. If autoplay is blocked, start the video manually. On a gallery this button only sets the preference for posts.
- **Skip images / Skip videos** are mutually exclusive. Settings are saved separately on each site.

## GitHub Actions

Each successful new commit on `main` publishes the tested userscript to [GitHub Releases](https://github.com/dummefil/gelbooru-layout-upgrade/releases). The builder increments the patch number from the latest reachable release tag (e.g. `v2.0.0` → `v2.0.1`). The tag and the bundled `@version` match. Rebuilding the same released commit keeps its version. Pull requests never publish releases.

The version in [userscript.meta](./userscript.meta) sets the major/minor series and minimum patch. Change it only to start a new series or set a higher minimum. Run `git fetch --tags` before local builds; without Git history the builder uses the metadata version. Tampermonkey checks the latest release for updates.

[Build userscript](https://github.com/dummefil/gelbooru-layout-upgrade/actions/workflows/build.yml) runs on pushes, pull requests and manual dispatch. Open a successful run and download **booru-layout-upgrade.user.js** under **Artifacts**. The file is stored without a ZIP wrapper for 90 days. GitHub requires sign-in to download workflow artifacts.

## Development

Edit [script.js](./script.js) for the shared behaviour and [userscript.meta](./userscript.meta) for the Tampermonkey header. The [builder](./build.mjs) embeds [common.css](./css/common.css), [gelbooru.css](./css/gelbooru.css) and [rule34.css](./css/rule34.css) as text. Only the common CSS and the matching site's CSS are injected.

```sh
npm ci
npm run build
```

The only installable output is [dist/booru-layout-upgrade.user.js](./dist/booru-layout-upgrade.user.js). Rebuild it after source changes; do not edit the bundle by hand.

- `npm run dev` serves the userscript on [localhost:6868](http://127.0.0.1:6868/booru-layout-upgrade.user.js) and rebuilds on request.
- `npx playwright install chromium` once, then `npm test` rebuilds and runs the [offline browser tests](./test/userscript.test.js) against mocked pages.
