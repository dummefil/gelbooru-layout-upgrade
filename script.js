import commonCss from './css/common.css';
import gelbooruCss from './css/gelbooru.css';
import rule34Css from './css/rule34.css';

function main() {
    const params = new URLSearchParams(location.search);
    const isPost = params.get('s') === 'view';
    const isGel = location.hostname.replace(/^www\./, '') === 'gelbooru.com';
    if (params.get('page') !== 'post' || (!isPost && params.get('s') !== 'list')) return;
    if (document.querySelector('#blu-styles, #blu-toolbar, .captcha-box')) return;

    // The CSS is bundled. Install it before storage reads or looking for page controls.
    const root = document.documentElement;
    root.dataset.bluSite = isGel ? 'gel' : 'rule';
    root.dataset.bluPage = isPost ? 'post' : 'list';
    root.setAttribute('data-blu-pending', '');
    const style = document.createElement('style');
    style.id = 'blu-styles';
    style.textContent = commonCss + '\n' + (isGel ? gelbooruCss : rule34Css);
    (document.head || root).append(style);

    // Never strand a site's search form if the markup changes or startup fails.
    const revealTimer = setTimeout(revealSearch, 2000);
    document.addEventListener('DOMContentLoaded', revealSearch, { once: true });
    function revealSearch() {
        clearTimeout(revealTimer);
        document.removeEventListener('DOMContentLoaded', revealSearch);
        root.removeAttribute('data-blu-pending');
    }

    const storageKey = 'booru-layout-upgrade.settings';
    const defaults = { focus: true, sliderEnabled: false, sliderTime: 2000, skipImage: false, skipVideo: false };

    function readSettings() {
        const settings = { ...defaults };
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            for (const key of Object.keys(defaults)) {
                // Older Gelbooru installs stored each setting as a separate string.
                const value = saved ? saved[key] : isGel && key !== 'focus' ? localStorage.getItem(key) : null;
                if (value == null) continue;
                if (key === 'sliderTime') {
                    const ms = Number(value);
                    if (Number.isInteger(ms) && ms >= 100 && ms <= 3600000) settings[key] = ms;
                } else {
                    settings[key] = value === true || value === 'true';
                }
            }
        } catch { /* Storage may be disabled; controls still work on this page. */ }
        if (settings.skipImage && settings.skipVideo) settings.skipVideo = false;
        return settings;
    }

    let settings = readSettings();
    function save() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(settings));
        } catch { /* Keep this tab usable without storage. */ }
    }

    root.toggleAttribute('data-blu-focus', settings.focus);

    let video, image, dock;
    const toolbar = document.createElement('nav');
    toolbar.id = 'blu-toolbar';
    toolbar.setAttribute('aria-label', 'Post slideshow');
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
    const status = toolbar.querySelector('output');
    const delay = toolbar.querySelector('[name="sliderTime"]');
    const checks = toolbar.querySelectorAll('input[type="checkbox"]');

    const resize = new ResizeObserver(([entry]) => {
        const height = entry.borderBoxSize[0].blockSize;
        if (height) root.style.setProperty('--blu-height', height + 'px');
    });

    function render() {
        root.toggleAttribute('data-blu-focus', settings.focus);
        for (const input of checks) input.checked = settings[input.name];
        delay.value = settings.sliderTime;
        play.setAttribute('aria-pressed', settings.sliderEnabled);
        play.textContent = settings.sliderEnabled ? 'Ⅱ  Pause' : '▶  Slideshow';
        play.title = isPost ? 'Toggle automatic advance' : 'Start automatically when opening a post';
    }

    function searchLink(direction) {
        const selector = isGel
            ? `a[onclick*="navigate${direction === 'next' ? 'Next' : 'Prev'}"]`
            : `#${direction}_search_link`;
        const link = document.querySelector(selector);
        return link && !link.hidden && link.style.display !== 'none' && link.getAttribute('aria-disabled') !== 'true'
            ? link : null;
    }

    function canMove(direction) {
        return (isGel && params.has('tags')) || !!searchLink(direction);
    }

    function updateNavigation() {
        if (!isPost) return;
        for (const direction of ['prev', 'next']) {
            toolbar.querySelector(`[data-action="${direction}"]`).disabled = !canMove(direction);
        }
        // Keep Pause available while the site's asynchronous search cache is being populated.
        play.disabled = !settings.sliderEnabled && !canMove('next');
        play.title = play.disabled ? 'Open a post from search results to start a slideshow' : 'Toggle automatic advance';
    }

    // Only accept another post from this site. Never guess a neighbour from its numeric id.
    function followPost(href) {
        if (!href) return false;
        const target = new URL(href, location.href);
        const query = target.searchParams;
        if (target.origin !== location.origin || target.pathname !== '/index.php' ||
            query.get('page') !== 'post' || query.get('s') !== 'view' ||
            !/^\d+$/.test(query.get('id')) || query.get('id') === params.get('id')) return false;
        if (!query.has('tags') && params.has('tags')) query.set('tags', params.get('tags'));
        location.assign(target);
        return true;
    }

    // Gelbooru expects the original, still-encoded tags value and reverses the direction names.
    async function move(direction, signal) {
        const link = searchLink(direction);
        const href = link?.getAttribute('href');
        if (href && !href.startsWith('#') && !/^javascript:/i.test(href)) return followPost(href);
        if (isGel && params.has('tags')) {
            const query = new URLSearchParams({
                id: params.get('id'),
                tags: location.search.match(/[?&]tags=([^&]*)/)?.[1] ?? '',
                nextPrev: direction === 'next' ? 'prev' : 'next',
            });
            const response = await fetch('/apiTest.php?' + query, { signal });
            if (!response.ok) throw new Error('Search failed');
            const url = (await response.text()).trim();
            return !signal.aborted && followPost(url);
        }
        // Rule34 creates href="#" links first and resolves them in the site's own click handler.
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
        status.textContent = '';
        try {
            const moved = await move(direction, signal);
            if (!signal.aborted && !moved) stop('No more posts in this direction.');
        } catch {
            if (!signal.aborted) stop('Could not load the post. Try again.');
        }
    }

    function startSlider() {
        cancel();
        status.textContent = '';
        if (!isPost || !(video || image) || !settings.sliderEnabled || !canMove('next')) return;

        current = new AbortController();
        const { signal } = current;
        const next = () => navigate('next');
        function after(ms) {
            const timer = setTimeout(next, ms);
            signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
        }
        if (video ? settings.skipVideo : settings.skipImage) {
            // A short pause leaves time to stop even during a long run of skipped posts.
            after(500);
        } else if (video) {
            const previousLoop = video.loop;
            video.loop = false;
            signal.addEventListener('abort', () => { video.loop = previousLoop; }, { once: true });
            video.addEventListener('ended', next, { signal, once: true });
            video.addEventListener('error', () => after(settings.sliderTime), { signal, once: true });
            if (video.error) return after(settings.sliderTime);
            video.play()?.catch(() => {
                if (!signal.aborted && video.paused) status.textContent = 'Press play on the video to continue.';
            });
            video.addEventListener('playing', () => { status.textContent = ''; }, { signal });
        } else if (image.complete) {
            after(settings.sliderTime);
        } else {
            const ready = () => after(settings.sliderTime);
            image.addEventListener('load', ready, { signal, once: true });
            image.addEventListener('error', ready, { signal, once: true });
        }
    }

    toolbar.addEventListener('click', event => {
        const action = event.target.closest('button')?.dataset.action;
        if (!action) return;
        if (action !== 'play') return navigate(action);
        settings.sliderEnabled = !settings.sliderEnabled;
        save();
        render();
        startSlider();
    });
    toolbar.addEventListener('change', ({ target }) => {
        if (target === delay) {
            if (delay.value && delay.validity.valid) settings.sliderTime = delay.valueAsNumber;
        } else {
            settings[target.name] = target.checked;
            if (target.checked && target.name === 'skipImage') settings.skipVideo = false;
            if (target.checked && target.name === 'skipVideo') settings.skipImage = false;
        }
        save();
        render();
        if (target.name !== 'focus') startSlider();
    });

    const navigation = new MutationObserver(syncNavigation);
    let links;
    function syncNavigation() {
        if (!isPost) return;
        const container = document.getElementById('navlinksContainer');
        if (container && container !== links) {
            navigation.disconnect();
            // Rule34 can replace the whole container, not just the links inside it.
            navigation.observe(container.parentNode, { childList: true });
            navigation.observe(container, {
                childList: true, subtree: true, attributes: true,
                attributeFilter: ['style', 'hidden', 'aria-disabled', 'href'],
            });
        }
        links = container;
        updateNavigation();
        if (!settings.sliderEnabled) return;
        if (current && !canMove('next')) {
            // A missing link can be temporary. Only an explicitly disabled link signals the end.
            if (!isGel && !document.getElementById('next_search_link')) cancel();
            else stop('End of search results.');
        } else if (!current && (video || image) && canMove('next')) {
            startSlider();
        }
    }

    // Rule34 uses the same notice class for pool, parent and navigation messages.
    function markPoolNotice() {
        const notices = document.querySelectorAll('#status-notices > div:not(:has(.status-notice)), #post-view .status-notice:not(#navlinksContainer)');
        for (const notice of notices) {
            const text = notice.textContent.trim().replace(/\s+/g, ' ');
            notice.classList.toggle('blu-pool-notice', /^This post belongs to one or more pools\b/i.test(text));
        }
    }

    function mountRuleSearch() {
        const search = document.createElement('div');
        search.id = 'blu-search';
        dock.prepend(search);

        // The sidebar may not have been parsed yet. The top search works immediately.
        search.innerHTML = `
            <form action="/index.php" method="get" role="search">
                <input type="hidden" name="page" value="post">
                <input type="hidden" name="s" value="list">
                <input type="text" name="tags" aria-label="Search tags" placeholder="Search tags">
                <input type="submit" value="Search">
            </form>`;
        const field = search.querySelector('[name="tags"]');
        field.value = params.get('tags')?.trim() ?? '';

        // Move the original controls, not a clone, to retain autocomplete and site handlers.
        const observer = new MutationObserver(adoptSearch);
        function adoptSearch() {
            const native = document.querySelector('.sidebar .tag-search');
            const input = native?.querySelector('form input[name="tags"]');
            if (!input?.form?.querySelector('[type="submit"]')) return;
            observer.disconnect();
            const focused = document.activeElement === field;
            if (focused || field.value || params.has('tags')) input.value = field.value;
            if (!input.hasAttribute('aria-label')) input.setAttribute('aria-label', 'Search tags');
            search.replaceChildren(native);
            revealSearch();
            if (focused) input.focus({ preventScroll: true });
        }
        if (document.readyState === 'loading') {
            observer.observe(document.body, { childList: true, subtree: true });
            document.addEventListener('DOMContentLoaded', () => observer.disconnect(), { once: true });
        }
        adoptSearch();
    }

    // Media, search and navigation can arrive in any order, even after the initial HTML.
    const startup = new MutationObserver(records => {
        if (records.some(record => record.addedNodes.length)) connect();
    });
    let noticeObserver;
    function connect() {
        if (!document.body) return;
        if (document.querySelector('.captcha-box')) {
            revealSearch();
            startup.disconnect();
            navigation.disconnect();
            noticeObserver?.disconnect();
            resize.disconnect();
            cancel();
            toolbar.remove();
            if (dock?.matches('.searchArea')) dock.classList.remove('blu-dock');
            else dock?.remove();
            style.remove();
            delete root.dataset.bluSite;
            delete root.dataset.bluPage;
            root.removeAttribute('data-blu-focus');
            root.style.removeProperty('--blu-height');
            return;
        }

        if (isPost && !isGel && !noticeObserver) {
            const notices = document.getElementById('status-notices');
            if (notices) {
                noticeObserver = new MutationObserver(markPoolNotice);
                noticeObserver.observe(notices, { childList: true, subtree: true, characterData: true });
            }
            markPoolNotice();
        }
        if (isPost && !video && !image) {
            video = document.querySelector('video#gelcomVideoPlayer, #gelcomVideoContainer video, #fit-to-screen video:not([data-nosnippet] video), .image-container video');
            image = document.querySelector('img#image, .image-container picture img');
            (video || image)?.setAttribute('data-blu-media', '');
        }
        const search = isGel && document.querySelector('div.searchArea');
        if (!dock || (search && search !== dock)) {
            // Mount at the site shell, before the search form, tags or post have loaded.
            const shell = document.getElementById(isGel ? 'container' : 'header');
            const host = isPost ? '#post-view, #navlinksContainer, #next_search_link, #prev_search_link' : '.thumbnail-container, .image-list, #post-list';
            if (!shell && !search && !video && !image && !document.querySelector(host)) return;
            // A late Gelbooru search form replaces the temporary dock, not the controls.
            if (dock) {
                resize.unobserve(dock);
                if (!dock.matches('.searchArea')) dock.remove();
            }
            dock = search || document.createElement('div');
            dock.classList.add('blu-dock');
            if (!dock.isConnected) (isGel && shell ? shell : document.body).prepend(dock);
            if (!isGel) mountRuleSearch();
            render();
            dock.append(toolbar);
            resize.observe(dock, { box: 'border-box' });
        }
        if (search && root.hasAttribute('data-blu-pending') && search.querySelector('form [type="submit"]')) {
            revealSearch();
        }
        if (!isPost) {
            if (!isGel || search) startup.disconnect();
            return;
        }
        syncNavigation();
        if (!video && !image) return;
        if (isGel && !search) return;
        if (links || (canMove('next') && canMove('prev'))) startup.disconnect();
    }

    startup.observe(root, { childList: true, subtree: true });
    connect();
    if (document.readyState !== 'loading') revealSearch();
    window.addEventListener('pagehide', cancel);
    window.addEventListener('pageshow', event => {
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
