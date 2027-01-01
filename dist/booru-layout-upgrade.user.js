// ==UserScript==
// @name         Booru Layout Upgrade — Gelbooru & Rule34
// @namespace    https://github.com/dummefil/gelbooru-layout-upgrade
// @version      2.0.10
// @updateURL    https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js
// @downloadURL  https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js
// @description  Focus view, cosmetic ad filtering and a slideshow for Gelbooru and Rule34 search results.
// @author       dummefil
// @match        https://gelbooru.com/*
// @match        https://www.gelbooru.com/*
// @match        https://rule34.xxx/*
// @match        https://www.rule34.xxx/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(() => {
  // css/common.css
  var common_default = '/* First paint: size the stage even before the observer identifies the player. */\nhtml[data-blu-site], html[data-blu-site] body { background-color: #1f1f1f !important; }\nhtml[data-blu-focus] {\n    --stage: calc(100dvh - var(--blu-height, 56px));\n}\n[data-blu-focus] body { margin: 0; padding: 0; }\n@media (min-width: 851px) {\n    html[data-blu-focus] body { padding-top: var(--blu-height, 56px); }\n}\n\n[data-blu-site] :is(ins[data-zoneid], [data-cl-spot], iframe[src*="/aff_ad?"], a[rel~="sponsored"]) { display: none !important; }\n\nbody .blu-dock {\n    position: relative;\n    top: auto;\n    z-index: 3000;\n    --accent: #9dcaff;\n    box-sizing: border-box;\n    display: flex;\n    align-items: center;\n    justify-content: flex-end;\n    flex-wrap: wrap;\n    gap: 8px 16px;\n    padding: 10px 12px;\n    margin: 0;\n    min-height: 56px;\n    height: auto !important;\n    max-width: 100%;\n    background: #1f1f1f;\n    color: #f5f6f7;\n    font: 13px/1.2 system-ui, sans-serif;\n}\n#blu-toolbar, #blu-toolbar label, #blu-toolbar .blu-transport {\n    display: flex;\n    align-items: center;\n    gap: 5px;\n}\n#blu-toolbar {\n    flex-wrap: wrap;\n    justify-content: center;\n    gap: 8px 14px;\n    color: inherit;\n    font: inherit;\n}\n#blu-toolbar label, #blu-toolbar input, #blu-toolbar button {\n    box-sizing: border-box;\n    margin: 0;\n    padding: 0;\n    color: inherit;\n    font: inherit;\n    white-space: nowrap;\n}\n#blu-toolbar label, #blu-toolbar input { cursor: pointer; }\n#blu-toolbar button, #blu-toolbar input[type="number"] {\n    border: 1px solid #525457;\n    border-radius: 5px;\n    height: 32px;\n    background: #303234;\n    padding: 0 9px;\n}\n#blu-toolbar button { display: inline-flex; align-items: center; justify-content: center; }\n#blu-toolbar button:enabled { cursor: pointer !important; }\n#blu-toolbar button svg, #blu-toolbar button svg * { pointer-events: none; }\n#blu-toolbar button:disabled { opacity: .43; cursor: default; }\n#blu-toolbar button:enabled:hover { border-color: var(--accent); }\n#blu-toolbar :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n#blu-toolbar button[aria-pressed] { min-width: 92px; gap: 7px; }\n#blu-toolbar button[aria-pressed="true"] { color: #1f1f1f; background: var(--accent); }\n#blu-toolbar input[type="number"] {\n    width: 76px;\n    padding: 0 4px;\n    font-variant-numeric: tabular-nums;\n    cursor: text;\n}\n#blu-toolbar input[type="checkbox"] { width: 14px; height: 14px; accent-color: var(--accent); }\n#blu-toolbar .blu-skip { display: grid; gap: 4px; font-size: 12px; }\n#blu-toolbar output:not(:empty) {\n    position: absolute;\n    z-index: 1;\n    top: 100%;\n    right: 0;\n    padding: 6px 12px;\n    background: #1f1f1f;\n    color: var(--accent);\n}\n\n[data-blu-page="list"] #blu-toolbar button:not([aria-pressed]) { display: none; }\n\n[data-blu-focus][data-blu-page="post"] :is(#image, video#gelcomVideoPlayer, [data-blu-media]) {\n    display: block;\n    margin: 0 auto;\n    width: 100% !important;\n    height: var(--stage) !important;\n    max-width: 100% !important;\n    max-height: var(--stage) !important;\n    object-fit: contain;\n    background: #1f1f1f;\n}\n[data-blu-focus] :fullscreen { --stage: 100dvh; }\n@media (min-width: 851px) {\n    [data-blu-focus] body .blu-dock {\n        position: fixed;\n        inset: 0 0 auto auto;\n        border-bottom-left-radius: 4px;\n    }\n    [data-blu-focus][data-blu-page="post"] :is(#container > .aside, #post-view > .sidebar) {\n        position: sticky;\n        top: var(--blu-height, 56px);\n        align-self: start;\n        max-height: var(--stage);\n        box-sizing: border-box;\n        overflow-y: auto;\n    }\n}\n@media (max-width: 850px) {\n    body .blu-dock { justify-content: center; }\n    [data-blu-focus][data-blu-page="post"] img:is(#image, [data-blu-media]) { height: auto !important; }\n}\n';

  // css/gelbooru.css
  var gelbooru_default = '/* The first two anonymous slots above the media are ads, not the player or its children. */\n:is(.headerAd, .footerAd, .footerAd2),\nmain > div[style*="padding: 20px"]:has(> a[rel~="nofollow"][target="_blank"]),\n.mainBodyPadding > :is(iframe:first-child, center:last-child, a:first-child),\n.mainBodyPadding > div:is(:first-child, :nth-child(2)):not([id], [class]):not(:has(img#image, video, picture, form, .image-container)) {\n    display: none !important;\n}\n\n/* The placeholder and native search use the same grid row and wrap at the same width. */\nhtml[data-blu-pending] .searchArea:not(.blu-dock) { display: none !important; }\nhtml[data-blu-pending] .searchArea form:not(:has([type="submit"])) { visibility: hidden; }\n#container > .blu-dock { grid-column: 1 / -1; grid-row: 3; max-width: min(100%, 100vw); }\n#container > main { min-width: 0; }\n.image-container:has(img.fit-width) { max-width: 100%; }\n/* The native save-search icon is visible outside Focus. */\nhtml:not([data-blu-focus]) .blu-dock { --blu-bookmark: 52px; }\nbody .blu-dock:not(:has(> div))::before { content: ""; }\nbody .blu-dock::before, body .blu-dock > div {\n    width: calc(min(400px, 35vw) + 105px + 8px + var(--blu-bookmark, 0px));\n    min-width: 0;\n    min-height: 32px;\n}\n.searchArea #blu-toolbar { order: 1; }\nbody .blu-dock form {\n    margin: 0;\n    display: flex;\n    align-items: center;\n    gap: 8px;\n}\nbody .blu-dock #tags-search {\n    flex: 1;\n    width: 100% !important;\n    min-width: 0;\n    box-sizing: border-box;\n    height: 32px;\n}\nbody .blu-dock form [type="submit"] {\n    box-sizing: border-box;\n    width: 105px;\n    height: 32px;\n}\n[data-blu-focus] :is(#long-notice, .navSubmenu, .topnav, #resize-link, #scrollebox),\n[data-blu-focus] #container > header,\n[data-blu-focus] div.searchArea a,\n[data-blu-focus] .mainBodyPadding > br {\n    display: none !important;\n}\n[data-blu-focus] #container > main { margin: 0; }\n[data-blu-focus] .mainBodyPadding {\n    padding: 0;\n    display: flex;\n    flex-direction: column;\n}\n[data-blu-focus] .image-container,\n[data-blu-focus] .image-container picture { display: flex; width: 100%; }\n[data-blu-focus] #container > .aside {\n    border: none;\n    padding-right: 20px;\n}\n@media (min-width: 851px) {\n    [data-blu-focus] #container {\n        grid-template-columns: 240px minmax(0, 1fr);\n        min-height: var(--stage);\n    }\n}\n@media (max-width: 850px) {\n    body .blu-dock::before, body .blu-dock > div { width: 100%; }\n}\n';

  // css/rule34.css
  var rule34_default = '/* Keep the sidebar copy out of the first frame until its form moves into the dock. */\nhtml[data-blu-pending] .sidebar .tag-search { display: none !important; }\n\n.blu-pool-notice,\n#status-notices > .blu-pool-notice + br,\n#status-notices > br:has(+ .blu-pool-notice:last-child),\n:is(.sidebarRight, .postViewSidebarRight, .postListSidebarRight, #pv_leaderboard,\n    .nutaku-mobile, [class^="exo-native-"], a[href^="https://track.afcpatrk.com/"]),\n:is(#content, #post-view, #post-list) [data-nosnippet]:not(:has(#image, video, #navlinksContainer, form)) {\n    display: none !important;\n}\n\nbody .blu-dock { --accent: #b6dca5; }\n#blu-search {\n    width: 513px;\n    max-width: 100%;\n    min-width: 0;\n}\n#blu-search .tag-search, #blu-search form {\n    width: 100%;\n    margin: 0;\n    padding: 0;\n}\n#blu-search .tag-search > :not(form), #blu-search form > br { display: none; }\n#blu-search form {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) 105px;\n    gap: 8px;\n}\n#blu-search .awesomplete { width: 100%; min-width: 0; }\n#blu-search :is(input[name="tags"], [type="submit"]) {\n    box-sizing: border-box;\n    width: 100%;\n    height: 32px;\n    margin: 0;\n    padding: 0 7px;\n    border: 1px solid #555;\n    border-radius: 0;\n    background: #333;\n    color: #f5f5f5;\n    font: 13px Arial, sans-serif;\n}\n#blu-search form [type="submit"] { font-weight: bold; cursor: pointer !important; }\n#blu-search [type="submit"]:hover { background: #444; }\n#blu-search :focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }\n[data-blu-focus] :is(#header, #long-notice, #navlinksContainer, #resized_notice) {\n    display: none !important;\n}\n[data-blu-focus] #right-col,\n[data-blu-focus] #fit-to-screen .flexi > div:first-child {\n    min-width: 0;\n    margin: 0;\n}\n[data-blu-focus] :is(#gelcomVideoContainer, #fluid_video_wrapper_gelcomVideoPlayer):not(:fullscreen) {\n    width: 100% !important;\n    height: var(--stage) !important;\n    max-width: 100% !important;\n}\n[data-blu-focus] body { color: #f5f6f7; }\n[data-blu-focus] #content { margin: 0; padding: 0; width: 100%; }\n[data-blu-focus] #content :where(h1,h2,h3,h4,h5,h6,p,label,.tag-type-general a) {\n    color: #f5f6f7;\n}\n[data-blu-focus] #content .tag-count { color: #aaa; }\n[data-blu-focus] #content a:not([class], .tag a) { color: #b6dca5; }\n[data-blu-focus] #post-view .sidebar { box-sizing: border-box; padding: 8px; }\n[data-blu-focus] #tag-sidebar { display: flex; flex-direction: column; gap: 4px; }\n[data-blu-focus] :is(#right-col, #fit-to-screen, .fit-to-screen, #fit-to-screen > .flexi > div:first-child) {\n    width: 100%;\n}\n@media (max-width: 850px) {\n    [data-blu-focus] #post-view { display: flex; flex-direction: column; }\n    [data-blu-focus] #post-view .sidebar { order: 1; max-width: 100%; width: 100%; }\n}\n';

  // script.js
  function main() {
    const params = new URLSearchParams(location.search);
    const isPost = params.get("s") === "view";
    const isGel = location.hostname.replace(/^www\./, "") === "gelbooru.com";
    if (params.get("page") !== "post" || !isPost && params.get("s") !== "list") return;
    if (document.querySelector("#blu-styles, #blu-toolbar, .captcha-box")) return;
    const root = document.documentElement;
    root.dataset.bluSite = isGel ? "gel" : "rule";
    root.dataset.bluPage = isPost ? "post" : "list";
    root.setAttribute("data-blu-pending", "");
    const style = document.createElement("style");
    style.id = "blu-styles";
    style.textContent = common_default + "\n" + (isGel ? gelbooru_default : rule34_default);
    (document.head || root).append(style);
    const revealTimer = setTimeout(revealSearch, 2e3);
    document.addEventListener("DOMContentLoaded", revealSearch, { once: true });
    function revealSearch() {
      clearTimeout(revealTimer);
      document.removeEventListener("DOMContentLoaded", revealSearch);
      root.removeAttribute("data-blu-pending");
    }
    const storageKey = "booru-layout-upgrade.settings";
    const defaults = { focus: true, sliderEnabled: false, sliderTime: 2e3, skipImage: false, skipVideo: false };
    function readSettings() {
      const settings2 = { ...defaults };
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        for (const key of Object.keys(defaults)) {
          const value = saved ? saved[key] : isGel && key !== "focus" ? localStorage.getItem(key) : null;
          if (value == null) continue;
          if (key === "sliderTime") {
            const ms = Number(value);
            if (Number.isInteger(ms) && ms >= 100 && ms <= 36e5) settings2[key] = ms;
          } else {
            settings2[key] = value === true || value === "true";
          }
        }
      } catch {
      }
      if (settings2.skipImage && settings2.skipVideo) settings2.skipVideo = false;
      return settings2;
    }
    let settings = readSettings();
    function save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(settings));
      } catch {
      }
    }
    root.toggleAttribute("data-blu-focus", settings.focus);
    let video, image, dock;
    const toolbar = document.createElement("nav");
    toolbar.id = "blu-toolbar";
    toolbar.setAttribute("aria-label", "Post slideshow");
    toolbar.innerHTML = `
        <div class="blu-transport">
            <button type="button" data-action="prev" title="Previous post" aria-label="Previous post">
                <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true"><path d="M9 2 3 8l6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            </button>
            <button type="button" data-action="play" aria-pressed="false"></button>
            <button type="button" data-action="next" title="Next post" aria-label="Next post">
                <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true"><path d="m3 2 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            </button>
        </div>
        <label title="Time per image"><input type="number" name="sliderTime" min="100" max="3600000" step="100" aria-label="Time per image in milliseconds"> ms</label>
        <div class="blu-skip">
            <label><input type="checkbox" name="skipImage">Skip images</label>
            <label><input type="checkbox" name="skipVideo">Skip videos</label>
        </div>
        <label title="Hide site menus and fit media to the window"><input type="checkbox" name="focus">Focus</label>
        <output role="status"></output>`;
    const play = toolbar.querySelector('[data-action="play"]');
    const status = toolbar.querySelector("output");
    const delay = toolbar.querySelector('[name="sliderTime"]');
    const checks = toolbar.querySelectorAll('input[type="checkbox"]');
    const resize = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize[0].blockSize;
      if (height) root.style.setProperty("--blu-height", height + "px");
    });
    function render() {
      root.toggleAttribute("data-blu-focus", settings.focus);
      for (const input of checks) input.checked = settings[input.name];
      delay.value = settings.sliderTime;
      play.setAttribute("aria-pressed", settings.sliderEnabled);
      play.textContent = settings.sliderEnabled ? "\u2161  Pause" : "\u25B6  Slideshow";
      play.title = isPost ? "Toggle automatic advance" : "Start automatically when opening a post";
    }
    function searchLink(direction) {
      const selector = isGel ? `a[onclick*="navigate${direction === "next" ? "Next" : "Prev"}"]` : `#${direction}_search_link`;
      const link = document.querySelector(selector);
      return link && !link.hidden && link.style.display !== "none" && link.getAttribute("aria-disabled") !== "true" ? link : null;
    }
    function canMove(direction) {
      return isGel && params.has("tags") || !!searchLink(direction);
    }
    function updateNavigation() {
      if (!isPost) return;
      for (const direction of ["prev", "next"]) {
        toolbar.querySelector(`[data-action="${direction}"]`).disabled = !canMove(direction);
      }
      play.disabled = !settings.sliderEnabled && !canMove("next");
      play.title = play.disabled ? "Open a post from search results to start a slideshow" : "Toggle automatic advance";
    }
    function followPost(href) {
      if (!href) return false;
      const target = new URL(href, location.href);
      const query = target.searchParams;
      if (target.origin !== location.origin || target.pathname !== "/index.php" || query.get("page") !== "post" || query.get("s") !== "view" || !/^\d+$/.test(query.get("id")) || query.get("id") === params.get("id")) return false;
      if (!query.has("tags") && params.has("tags")) query.set("tags", params.get("tags"));
      location.assign(target);
      return true;
    }
    async function move(direction, signal) {
      const link = searchLink(direction);
      const href = link?.getAttribute("href");
      if (href && !href.startsWith("#") && !/^javascript:/i.test(href)) return followPost(href);
      if (isGel && params.has("tags")) {
        const query = new URLSearchParams({
          id: params.get("id"),
          tags: location.search.match(/[?&]tags=([^&]*)/)?.[1] ?? "",
          nextPrev: direction === "next" ? "prev" : "next"
        });
        const response = await fetch("/apiTest.php?" + query, { signal });
        if (!response.ok) throw new Error("Search failed");
        const url = (await response.text()).trim();
        return !signal.aborted && followPost(url);
      }
      if (!link) return false;
      link.click();
      return true;
    }
    let current;
    function cancel() {
      current?.abort();
      current = null;
    }
    function stop(message) {
      cancel();
      settings.sliderEnabled = false;
      save();
      render();
      updateNavigation();
      status.textContent = message;
    }
    async function navigate(direction) {
      cancel();
      current = new AbortController();
      const { signal } = current;
      status.textContent = "";
      try {
        const moved = await move(direction, signal);
        if (!signal.aborted && !moved) stop("No more posts in this direction.");
      } catch {
        if (!signal.aborted) stop("Could not load the post. Try again.");
      }
    }
    function startSlider() {
      cancel();
      status.textContent = "";
      if (!isPost || !(video || image) || !settings.sliderEnabled || !canMove("next")) return;
      current = new AbortController();
      const { signal } = current;
      const next = () => navigate("next");
      function after(ms) {
        const timer = setTimeout(next, ms);
        signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
      }
      if (video ? settings.skipVideo : settings.skipImage) {
        after(500);
      } else if (video) {
        const previousLoop = video.loop;
        video.loop = false;
        signal.addEventListener("abort", () => {
          video.loop = previousLoop;
        }, { once: true });
        video.addEventListener("ended", next, { signal, once: true });
        video.addEventListener("error", () => after(settings.sliderTime), { signal, once: true });
        if (video.error) return after(settings.sliderTime);
        video.play()?.catch(() => {
          if (!signal.aborted && video.paused) status.textContent = "Press play on the video to continue.";
        });
        video.addEventListener("playing", () => {
          status.textContent = "";
        }, { signal });
      } else if (image.complete) {
        after(settings.sliderTime);
      } else {
        const ready = () => after(settings.sliderTime);
        image.addEventListener("load", ready, { signal, once: true });
        image.addEventListener("error", ready, { signal, once: true });
      }
    }
    toolbar.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (!action) return;
      if (action !== "play") return navigate(action);
      settings.sliderEnabled = !settings.sliderEnabled;
      save();
      render();
      startSlider();
    });
    toolbar.addEventListener("change", ({ target }) => {
      if (target === delay) {
        if (delay.value && delay.validity.valid) settings.sliderTime = delay.valueAsNumber;
      } else {
        settings[target.name] = target.checked;
        if (target.checked && target.name === "skipImage") settings.skipVideo = false;
        if (target.checked && target.name === "skipVideo") settings.skipImage = false;
      }
      save();
      render();
      if (target.name !== "focus") startSlider();
    });
    const navigation = new MutationObserver(syncNavigation);
    let links;
    function syncNavigation() {
      if (!isPost) return;
      const container = document.getElementById("navlinksContainer");
      if (container && container !== links) {
        navigation.disconnect();
        navigation.observe(container.parentNode, { childList: true });
        navigation.observe(container, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["style", "hidden", "aria-disabled", "href"]
        });
      }
      links = container;
      updateNavigation();
      if (!settings.sliderEnabled) return;
      if (current && !canMove("next")) {
        if (!isGel && !document.getElementById("next_search_link")) cancel();
        else stop("End of search results.");
      } else if (!current && (video || image) && canMove("next")) {
        startSlider();
      }
    }
    function markPoolNotice() {
      const notices = document.querySelectorAll("#status-notices > div:not(:has(.status-notice)), #post-view .status-notice:not(#navlinksContainer)");
      for (const notice of notices) {
        const text = notice.textContent.trim().replace(/\s+/g, " ");
        notice.classList.toggle("blu-pool-notice", /^This post belongs to one or more pools\b/i.test(text));
      }
    }
    function mountRuleSearch() {
      const search = document.createElement("div");
      search.id = "blu-search";
      dock.prepend(search);
      search.innerHTML = `
            <form action="/index.php" method="get" role="search">
                <input type="hidden" name="page" value="post">
                <input type="hidden" name="s" value="list">
                <input type="text" name="tags" aria-label="Search tags" placeholder="Search tags">
                <input type="submit" value="Search">
            </form>`;
      const field = search.querySelector('[name="tags"]');
      field.value = params.get("tags")?.trim() ?? "";
      const observer = new MutationObserver(adoptSearch);
      function adoptSearch() {
        const native = document.querySelector(".sidebar .tag-search");
        const input = native?.querySelector('form input[name="tags"]');
        if (!input?.form?.querySelector('[type="submit"]')) return;
        observer.disconnect();
        const focused = document.activeElement === field;
        if (focused || field.value || params.has("tags")) input.value = field.value;
        if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", "Search tags");
        search.replaceChildren(native);
        revealSearch();
        if (focused) input.focus({ preventScroll: true });
      }
      if (document.readyState === "loading") {
        observer.observe(document.body, { childList: true, subtree: true });
        document.addEventListener("DOMContentLoaded", () => observer.disconnect(), { once: true });
      }
      adoptSearch();
    }
    const startup = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length)) connect();
    });
    let noticeObserver;
    function connect() {
      if (!document.body) return;
      if (document.querySelector(".captcha-box")) {
        revealSearch();
        startup.disconnect();
        navigation.disconnect();
        noticeObserver?.disconnect();
        resize.disconnect();
        cancel();
        toolbar.remove();
        if (dock?.matches(".searchArea")) dock.classList.remove("blu-dock");
        else dock?.remove();
        style.remove();
        delete root.dataset.bluSite;
        delete root.dataset.bluPage;
        root.removeAttribute("data-blu-focus");
        root.style.removeProperty("--blu-height");
        return;
      }
      if (isPost && !isGel && !noticeObserver) {
        const notices = document.getElementById("status-notices");
        if (notices) {
          noticeObserver = new MutationObserver(markPoolNotice);
          noticeObserver.observe(notices, { childList: true, subtree: true, characterData: true });
        }
        markPoolNotice();
      }
      if (isPost && !video && !image) {
        video = document.querySelector("video#gelcomVideoPlayer, #gelcomVideoContainer video, #fit-to-screen video:not([data-nosnippet] video), .image-container video");
        image = document.querySelector("img#image, .image-container picture img");
        (video || image)?.setAttribute("data-blu-media", "");
      }
      const search = isGel && document.querySelector("div.searchArea");
      if (!dock || search && search !== dock) {
        const shell = document.getElementById(isGel ? "container" : "header");
        const host = isPost ? "#post-view, #navlinksContainer, #next_search_link, #prev_search_link" : ".thumbnail-container, .image-list, #post-list";
        if (!shell && !search && !video && !image && !document.querySelector(host)) return;
        if (dock) {
          resize.unobserve(dock);
          if (!dock.matches(".searchArea")) dock.remove();
        }
        dock = search || document.createElement("div");
        dock.classList.add("blu-dock");
        if (!dock.isConnected) (isGel && shell ? shell : document.body).prepend(dock);
        if (!isGel) mountRuleSearch();
        render();
        dock.append(toolbar);
        resize.observe(dock, { box: "border-box" });
      }
      if (search && root.hasAttribute("data-blu-pending") && search.querySelector('form [type="submit"]')) {
        revealSearch();
      }
      if (!isPost) {
        if (!isGel || search) startup.disconnect();
        return;
      }
      syncNavigation();
      if (!video && !image) return;
      if (isGel && !search) return;
      if (links || canMove("next") && canMove("prev")) startup.disconnect();
    }
    startup.observe(root, { childList: true, subtree: true });
    connect();
    if (document.readyState !== "loading") revealSearch();
    window.addEventListener("pagehide", cancel);
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      settings = readSettings();
      render();
      syncNavigation();
    });
  }
  if (document.documentElement) {
    main();
  } else {
    const parser = new MutationObserver(() => {
      if (!document.documentElement) return;
      parser.disconnect();
      main();
    });
    parser.observe(document, { childList: true });
  }
})();
