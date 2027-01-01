# [Gelbooru](https://gelbooru.com) Layout Upgrade
### Introduction
I wanted a slideshow on Gelbooru, so I made one. It works on Rule34 too.

### Focus
Turn on **Focus** to hide the site menus and fit the post to your screen. Turn it off to bring the menus back.

### Pros
1. Ability to skip video content.
2. Ability to skip image content.
3. Configurable slider delay.
4. Hides ads with or without Focus.

### Cons
1. Navigation on Gelbooru relies on its search API.
2. The slideshow only works when you open a post from search results.
3. If your browser blocks autoplay, you'll need to start the video yourself.

### Installation

[![Install userscript](./images/install.svg)](https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js)

1. Install Tampermonkey for [Chrome / Brave](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) or [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. Click **Install userscript** above, then **Install** in Tampermonkey.
3. Refresh Gelbooru or Rule34, open a post from search results and click **▶ Slideshow**.

One script works on both sites. If you used the old Gelbooru script or Stylus styles, disable them first.

Install it once. Leave update checks enabled in Tampermonkey to get new releases automatically.

<details>
<summary>Как установить</summary>

1. Поставь Tampermonkey для [Chrome / Brave](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) или [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. Нажми **[Установить скрипт](https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js)**. Откроется Tampermonkey, там нажми **Установить**.
3. Обнови вкладку с Gelbooru или Rule34. Открой пост из поиска и нажми **▶ Slideshow**.

Если у тебя уже стоял старый скрипт для Gelbooru, отключи его и стили для этих сайтов в Stylus. Теперь всё в одном скрипте.

Ставить скрипт каждый раз не надо. Оставь проверку обновлений включённой в Tampermonkey, и он сам подтянет новую версию.

</details>

### Visuals

These screenshots are from Gelbooru. The toolbar and Focus mode look the same on Rule34.

#### Focus off
##### Gallery View
![Gelbooru gallery with the site menus and slideshow toolbar](./images/gelbooru_gallery.png)

##### Image View
![Gelbooru post with the site menus and related thumbnails](./images/gelbooru_post.png)

#### Focus on
##### Gallery View
![Gelbooru gallery with the menus hidden and search at the top](./images/gelbooru_gallery_focus.png)

##### Image View
![Gelbooru post fitted to the window with the tag list on the left](./images/gelbooru_post_focus.png)

Artwork in the post: [bisbiswas on Gelbooru](https://gelbooru.com/index.php?page=post&s=view&id=15596989).
