const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const script = join(__dirname, '..', 'dist', 'booru-layout-upgrade.user.js');
const rule = 'https://rule34.xxx/index.php?page=post&s=view&id=11&tags=blue_sky+';
const gel = 'https://gelbooru.com/index.php?page=post&s=view&id=42&tags=blue+sky';
const image = `<img id="image" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'/%3E">`;
const searchButtons = `
    <a id="prev_search_link" href="#" onclick="document.title += 'P'; return false">Previous</a>
    <a id="next_search_link" href="#" onclick="document.title += 'N'; return false">Next</a>`;
const links = `<div id="navlinksContainer">${searchButtons}</div>`;
const rulePost = `<div id="content"><div id="post-view">
    <div class="sidebar">Tags</div>
    <div id="right-col" class="content"><div id="fit-to-screen"><div class="flexi"><div>
        <div id="pv_leaderboard" data-nosnippet>Ad</div>${links}${image}
    </div></div></div></div>
    <div class="postViewSidebarRight" data-nosnippet>Ad</div>
</div></div>`;
const gelPost = media => `<div id="container">
    <header>Menu</header><div class="searchArea"><div>
        <form action="index.php?page=search"><input id="tags-search" name="tags"></form>
    </div></div>
    <main><div class="mainBodyPadding">
        <div style="max-width: 350px; overflow: hidden;">Banner</div>
        <div style="padding: 20px;"><a rel="nofollow" target="_blank" href="https://v6.realxxx.com/">Ad</a></div>
        ${media}
        <div class="alert alert-info"><a onclick="navigateNext();">Next</a></div>
    </div></main>
</div>`;

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function newPage(t) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    t.after(async () => {
        await page.close();
        assert.deepEqual(errors, []);
    });
    page.setDefaultTimeout(3000);
    return page;
}

async function open(t, url, html, api) {
    const page = await newPage(t);
    const time = Date.UTC(2026, 0, 1);
    await page.clock.install({ time });
    await page.clock.pauseAt(time + 1000);
    await page.route('**/*', route => {
        const request = route.request();
        if (api && new URL(request.url()).pathname === '/apiTest.php') return api(route);
        if (request.resourceType() !== 'document') return route.abort();
        const body = typeof html === 'function' ? html(request.url()) : html;
        return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' + body });
    });
    await page.addInitScript({ path: script });
    await page.goto(url);
    return page;
}

test('Tampermonkey checks and downloads the latest release, not a pinned version', () => {
    const header = readFileSync(script, 'utf8').split('// ==/UserScript==')[0];
    const latest = 'https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js';
    assert.match(header, /^\/\/ @version\s+\d+\.\d+\.\d+$/m);
    assert.equal(header.match(/^\/\/ @updateURL\s+(\S+)$/m)?.[1], latest);
    assert.equal(header.match(/^\/\/ @downloadURL\s+(\S+)$/m)?.[1], latest);
});

const hold = '<script src="/hold.js"></script>';

async function openWhileParsing(t, url, html, { width = 1280, focus = true } = {}) {
    const page = await newPage(t);
    await page.setViewportSize({ width, height: 844 });
    // Use one init script: Playwright doesn't guarantee the order of multiple init scripts.
    const init = focus ? '' : `localStorage.setItem('booru-layout-upgrade.settings', '{"focus":false}');\n`;
    await page.addInitScript({ content: init + readFileSync(script, 'utf8') });
    const gate = Promise.withResolvers();
    t.after(gate.resolve);
    await page.route('**/*', route => {
        if (route.request().resourceType() === 'document') {
            return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' + html });
        }
        if (route.request().url().endsWith('/hold.js')) {
            return gate.promise.then(() => route.fulfill({ contentType: 'text/javascript', body: '' }));
        }
        return route.abort();
    });
    await page.goto(url, { waitUntil: 'commit' });
    await page.locator('script[src="/hold.js"]').waitFor({ state: 'attached' });
    async function resume() {
        gate.resolve();
        await page.waitForLoadState('load');
    }
    return { page, resume };
}

test('document-start styles and late search buttons work while HTML is still loading', async t => {
    const runAt = readFileSync(script, 'utf8').match(/^\/\/ @run-at\s+(\S+)$/m)?.[1];
    assert.equal(runAt, 'document-start');
    const { page, resume } = await openWhileParsing(t, rule, rulePost.replace(links + image, hold));
    const ad = page.locator('#pv_leaderboard');
    await ad.waitFor({ state: 'attached' });
    assert.equal(await page.locator('#image').count(), 0);
    assert.equal(await page.locator('#blu-styles').count(), 1);
    assert.equal(await page.locator('html[data-blu-focus]').count(), 1);
    assert.equal(await ad.isVisible(), false);
    const bar = page.locator('#blu-toolbar');
    assert.equal(await bar.locator('[data-action=next]').isDisabled(), true);

    await ad.evaluate((el, markup) => el.insertAdjacentHTML('afterend', markup), image);
    const top = await page.locator('#image').evaluate(el => el.getBoundingClientRect().top);
    await ad.evaluate(el => el.insertAdjacentHTML('afterend', '<div id="navlinksContainer"></div>'));
    const container = page.locator('#navlinksContainer');
    await container.evaluate((el, html) => { el.innerHTML = html; }, searchButtons);
    assert.equal(await page.locator('#image').evaluate(el => el.getBoundingClientRect().top), top);
    await bar.locator('[data-action=next]').click();
    await bar.locator('[data-action=prev]').click();
    assert.equal(await page.title(), 'NP');
    assert.equal(await page.evaluate(() => document.readyState), 'loading');

    await resume();
    assert.equal(await bar.count(), 1);
    assert.equal(await page.locator('#blu-styles').count(), 1);
    await bar.locator('[data-action=next]').click();
    assert.equal(await page.title(), 'NPN');
});

test('Rule34 reserves the toolbar before the post and hides the partial sidebar search with Focus off', async t => {
    const html = `<div id="header">Header</div><div class="sidebar"><div class="tag-search">
        <form><input id="native-tags" name="tags">${hold}<input type="submit" value="Search"></form>
        </div></div><div id="post-view">${links}${image}</div>`;
    const { page, resume } = await openWhileParsing(t, rule, html, { focus: false });
    const header = page.locator('#header');
    assert.equal(await page.locator('#post-view').count(), 0);
    assert.equal(await page.locator('#blu-toolbar').isVisible(), true);
    assert.equal(await page.locator('#native-tags').isVisible(), false);
    const before = await header.boundingBox();
    assert.ok(before);
    await resume();
    assert.equal(await page.locator('.blu-dock #native-tags').isVisible(), true);
    assert.equal(await page.locator('input[name=tags]').count(), 1);
    assert.equal((await header.boundingBox()).y, before.y);
});

test('Gelbooru reserves space for the late search form at mobile and narrow desktop widths', async t => {
    for (const [width, focus] of [[390, true], [900, true], [390, false], [900, false]]) {
        const html = `<style>
            body { margin: 0 }
            #container { display: grid; grid-template-columns: auto }
            .searchArea { grid-row: 3 }
            main { grid-row: 4 }
            .image-container { display: inline-block }
            img.fit-width { width: 850px; max-width: 100% }
        </style>
            <div id="container"><main><div id="marker">Post</div>${hold}
            <section class="image-container"><picture>${image.replace('<img ', '<img class="fit-width" ')}</picture></section>
            </main></div>`;
        const { page, resume } = await openWhileParsing(t, gel, html, { width, focus });
        assert.equal(await page.locator('#blu-toolbar').isVisible(), true);
        assert.equal(await page.locator('#image').count(), 0);
        const markerY = () => page.locator('#marker').evaluate(async el => {
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            return el.getBoundingClientRect().y;
        });
        const before = await markerY();
        await page.locator('main').evaluate(el => el.insertAdjacentHTML('beforebegin',
            '<div class="searchArea"><div><form><input id="tags-search" name="tags"></form></div></div>'));
        assert.equal(await page.locator('#tags-search').isVisible(), false);
        assert.equal(await markerY(), before);
        await page.locator('.searchArea form').evaluate(form =>
            form.insertAdjacentHTML('beforeend', '<input type="submit" value="Search">'));
        assert.equal(await markerY(), before, `post moved at ${width}px (focus=${focus})`);
        assert.equal(await page.locator('.searchArea #tags-search').isVisible(), true);
        assert.equal(await page.locator('#blu-toolbar').count(), 1);
        await resume();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
});

test('Rule34 top search submits tags from a post or gallery by Enter and Search', async t => {
    const list = '<div id="content"><div class="image-list"><span class="thumb">Result</span></div></div>';
    for (const [query, html] of [['s=view&id=11', rulePost], ['s=list&pid=42', list]]) {
        const page = await open(t, `https://rule34.xxx/index.php?page=post&${query}&tags=blue_sky+red%2Bgreen+`, html);
        await page.setViewportSize({ width: 390, height: 844 });
        const form = page.locator('.blu-dock form');
        const input = form.locator('input[name=tags]');
        assert.equal(await form.count(), 1);
        assert.equal(await input.inputValue(), 'blue_sky red+green');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await input.fill('blue+green -red');
        if (html === rulePost) await input.press('Enter');
        else await form.locator('[type=submit]').click();
        await page.waitForURL(url => url.searchParams.get('tags') === 'blue+green -red');
        const url = new URL(page.url());
        assert.equal(url.pathname, '/index.php');
        assert.deepEqual(Object.fromEntries(url.searchParams), { page: 'post', s: 'list', tags: 'blue+green -red' });
    }
});

test('Rule34 reuses the native search form with its autocomplete and submit handler', async t => {
    const native = `<div class="tag-search"><form id="native-search">
        <div class="awesomplete"><input name="tags" type="text"><ul></ul></div>
        <input type="submit" value="Search">
    </form></div>
    <script>document.getElementById('native-search').addEventListener('submit', event => {
        event.preventDefault();
        document.title = event.target.elements.tags.value;
    });</script>`;
    const page = await open(t, rule, rulePost.replace('>Tags</div>', '>' + native + '</div>'));
    assert.equal(await page.locator('input[name=tags]').count(), 1);
    await page.locator('.blu-dock .awesomplete input[name=tags]').fill('new_tag');
    await page.locator('.blu-dock [type=submit]').click();
    assert.equal(await page.title(), 'new_tag');
});

test('Rule34 hides the pool banner and its spacer but keeps other notices and navigation', async t => {
    const notices = `<div id="status-notices">
        <div class="status-notice" id="pools"><a>This post belongs to one or more pools</a></div><br>
        <div class="status-notice" id="parent">This post has a parent</div>
    </div>`;
    const page = await open(t, rule, rulePost.replace(links, notices + links));
    assert.equal(await page.locator('#pools').isVisible(), false);
    assert.equal(await page.locator('#status-notices br').isVisible(), false);
    assert.equal(await page.locator('#parent').isVisible(), true);
    await page.locator('#blu-toolbar [name=focus]').uncheck();
    assert.equal(await page.locator('#pools').isVisible(), false);
    await page.locator('#pools').evaluate(el => { el.textContent = 'This post has children'; });
    assert.equal(await page.locator('#pools').isVisible(), true);
    await page.locator('#pools').evaluate(el => { el.textContent = 'This post belongs to one or more pools'; });
    assert.equal(await page.locator('#pools').isVisible(), false);
    assert.equal(await page.locator('#next_search_link').isVisible(), true);
});

test('Rule34 uses native search links even in focus mode; pausing cancels the image timer', async t => {
    const page = await open(t, rule, rulePost);
    const bar = page.locator('#blu-toolbar');
    const play = bar.locator('[data-action=play]');
    assert.equal(await bar.locator('[name=focus]').isChecked(), true);
    assert.equal(await page.locator('.postViewSidebarRight').isVisible(), false);
    assert.equal(await page.locator('#pv_leaderboard').isVisible(), false);
    assert.equal(await page.locator('#image').isVisible(), true);
    assert.doesNotMatch((await page.locator('style').allTextContents()).join(''), /\.mainBodyPadding/);
    await play.click();
    assert.equal(await play.getAttribute('aria-pressed'), 'true');
    await play.click();
    await page.clock.runFor(5000);
    assert.equal(await page.title(), '');
    await bar.locator('[data-action=prev]').click();
    assert.equal(await page.title(), 'P');
});

test('Rule34 reconnects to replaced navigation and resumes a waiting slideshow once', async t => {
    const empty = '<div id="navlinksContainer"></div>';
    const page = await open(t, rule, rulePost.replace(links, empty));
    const controls = page.locator('#navlinksContainer');
    const next = page.locator('#blu-toolbar [data-action=next]');
    const play = page.locator('#blu-toolbar [data-action=play]');
    assert.equal(await next.isDisabled(), true);
    await controls.evaluate((el, html) => { el.outerHTML = html; }, links);
    assert.equal(await next.isEnabled(), true);
    await next.click();
    assert.equal(await page.title(), 'N');

    await play.click();
    await controls.evaluate((el, html) => { el.outerHTML = html; }, empty);
    assert.equal(await next.isDisabled(), true);
    assert.equal(await play.getAttribute('aria-pressed'), 'true');
    await page.clock.runFor(3000);
    assert.equal(await page.title(), 'N');
    await controls.evaluate((el, html) => { el.innerHTML = html; }, searchButtons);
    await page.clock.runFor(3000);
    assert.equal(await page.title(), 'NN');
});

test('Rule34 skips images without waiting for the configured interval', async t => {
    const page = await open(t, rule, rulePost);
    const bar = page.locator('#blu-toolbar');
    await bar.locator('[name=sliderTime]').fill('10000');
    const images = bar.locator('[name=skipImage]');
    const videos = bar.locator('[name=skipVideo]');
    await images.check();
    await videos.check();
    assert.equal(await images.isChecked(), false);
    await images.check();
    assert.equal(await videos.isChecked(), false);
    await bar.locator('[data-action=play]').click();
    await page.clock.runFor(1500);
    assert.equal(await page.title(), 'N');
});

test('Rule34 follows a direct post link and keeps the search context', async t => {
    const target = 'index.php?page=post&s=view&id=12';
    const page = await open(t, rule, rulePost.replace(/href="#" onclick="[^"]+"/g, `href="${target}"`));
    await page.locator('#blu-toolbar [data-action=next]').click();
    await page.waitForURL(url => url.searchParams.get('id') === '12');
    assert.equal(new URL(page.url()).searchParams.get('tags'), 'blue_sky ');
});

const gelImage = gelPost(`<section class="image-container"><picture>${image}</picture></section>`);

test('the page background matches the dock with Focus on or off without recoloring site controls', async t => {
    for (const [url, html] of [[rule, rulePost], [gel, gelImage]]) {
        const page = await open(t, url, html + '<button id="native">Site button</button>');
        await page.addStyleTag({ content: 'html, body { background: white } #native { color: navy; background: ivory }' });
        for (const focus of [true, false]) {
            await page.locator('#blu-toolbar [name=focus]').setChecked(focus);
            const colors = await page.evaluate(() => {
                const style = selector => getComputedStyle(document.querySelector(selector));
                return ['html', 'body', '.blu-dock', '#native'].map(s => style(s).backgroundColor)
                    .concat(style('#native').color);
            });
            const dark = 'rgb(31, 31, 31)';
            assert.deepEqual(colors, [dark, dark, dark, 'rgb(255, 255, 240)', 'rgb(0, 0, 128)']);
        }
    }
});

test('both arrows keep the pointer over the icon and the button padding', async t => {
    for (const [url, html] of [[rule, rulePost], [gel, gelImage]]) {
        const page = await open(t, url, html);
        await page.addStyleTag({ content: 'button:hover, svg, path { cursor: default !important; }' });
        for (const direction of ['prev', 'next']) {
            const button = page.locator(`#blu-toolbar [data-action="${direction}"]`);
            const { x, y, width, height } = await button.boundingBox();
            for (const offset of [width / 2, 4]) {
                const point = [x + offset, y + height / 2];
                await page.mouse.move(...point);
                const cursor = await page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, point);
                assert.equal(cursor, 'pointer', `${url}: ${direction} at x=${offset}`);
            }
        }
    }
});

test('Gelbooru hides both ads, keeps the image and search, and restores the header outside focus mode', async t => {
    const page = await open(t, gel, gelImage);
    assert.doesNotMatch((await page.locator('style').allTextContents()).join(''), /\.postViewSidebarRight/);
    for (const selector of ['header', '.mainBodyPadding > div:first-child', '.mainBodyPadding > div:nth-child(2)']) {
        assert.equal(await page.locator(selector).isVisible(), false, selector);
    }
    assert.equal(await page.locator('#image').isVisible(), true);
    assert.equal(await page.locator('#tags-search').isVisible(), true);
    await page.locator('#blu-toolbar [name=focus]').uncheck();
    assert.equal(await page.locator('header').isVisible(), true);
});

test('Gelbooru attaches the toolbar to a late search form without moving the post', async t => {
    const page = await open(t, gel, '<div id="container"><main>' + image + '</main></div>');
    const toolbar = page.locator('#blu-toolbar');
    const media = page.locator('#image');
    const before = await media.boundingBox();
    await page.locator('main').evaluate(el => el.insertAdjacentHTML('beforebegin',
        '<div class="searchArea"><div><form><input id="tags-search"></form></div></div>'));
    await page.locator('.searchArea #blu-toolbar').waitFor();
    assert.equal(await toolbar.count(), 1);
    assert.equal(await page.locator('.blu-dock').count(), 1);
    assert.equal(await toolbar.locator('[data-action=next]').isEnabled(), true);
    assert.deepEqual(await media.boundingBox(), before);
});

test('Gelbooru mobile search and toolbar do not overlap the image', async t => {
    const native = '<style>@media(max-width:850px){.searchArea{position:relative;top:60px}}</style>';
    const page = await open(t, gel, native + gelImage);
    await page.setViewportSize({ width: 390, height: 844 });
    const dock = await page.locator('.searchArea').boundingBox();
    const media = await page.locator('#image').boundingBox();
    assert.ok(dock.y + dock.height <= media.y + 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('Gelbooru sends the original encoded tags and stops on an empty result', async t => {
    const url = gel + '+rating%3Ageneral';
    const page = await open(t, url, gelImage, route => route.fulfill({ body: '' }));
    const play = page.locator('#blu-toolbar [data-action=play]');
    const request = page.waitForRequest('**/apiTest.php?*');
    await play.click();
    await page.clock.runFor(3000);
    assert.equal(new URL((await request).url()).searchParams.get('tags'), 'blue+sky+rating%3Ageneral');
    await page.locator('#blu-toolbar [data-action=play][aria-pressed=false]').waitFor();
    assert.equal(page.url(), url);
});

test('Gelbooru temporarily disables looping and advances exactly once on video end', async t => {
    const post = gelPost(`<video id="gelcomVideoPlayer" loop controls></video>
        <script>document.querySelector('video').play = async () => {};</script>`);
    const calls = [];
    const page = await open(t, gel, post, route => {
        calls.push(new URL(route.request().url()).searchParams.get('nextPrev'));
        return route.fulfill({ body: 'index.php?page=post&s=view&id=36&tags=blue+sky' });
    });
    const play = page.locator('#blu-toolbar [data-action=play]');
    const video = page.locator('video');
    await play.click();
    assert.equal(await video.evaluate(v => v.loop), false);
    await play.click();
    assert.equal(await video.evaluate(v => v.loop), true);
    await play.click();
    await page.clock.runFor(5000);
    assert.deepEqual(calls, []);
    await video.dispatchEvent('ended');
    await page.waitForURL(url => url.searchParams.get('id') === '36');
    assert.deepEqual(calls, ['prev']);
});

test('the image timer advances once, but never on a subsequent gallery page', async t => {
    const gallery = 'https://rule34.xxx/index.php?page=post&s=list&tags=blue';
    const list = `<div id="content"><div class="image-list"><span class="thumb">Result</span></div>${links}</div>`;
    const page = await open(t, rule, url => url === gallery ? list : rulePost);
    await page.locator('#blu-toolbar [name=sliderTime]').fill('3000');
    await page.locator('#blu-toolbar [data-action=play]').click();
    await page.clock.runFor(2500);
    assert.equal(await page.title(), '');
    await page.clock.runFor(1000);
    assert.equal(await page.title(), 'N');
    await page.goto(gallery);
    await page.clock.runFor(5000);
    assert.equal(await page.title(), '');
});

test('document-start leaves a CAPTCHA and unrelated routes alone', async t => {
    const captcha = await open(t, rule, '<div class="captcha-box">CAPTCHA</div>');
    const other = await open(t, 'https://gelbooru.com/index.php?page=account', gelPost(image));
    for (const page of [captcha, other]) {
        assert.equal(await page.locator('#blu-toolbar, #blu-styles, html[data-blu-focus]').count(), 0);
    }
});
