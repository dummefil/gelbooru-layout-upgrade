# [Gelbooru](https://gelbooru.com) Layout Upgrade
### Introduction
I was dissatisfied with Gelbooru lacking a slider option, so I created one. Additionally, I added some styles to achieve a minimalistic look.

### Two Sets of Styles
This repository contains two sets of styles: 'Minimal' and 'Minimalistic,' along with a script to enable them.

### Pros
1. Ability to skip video content.
2. Ability to skip image content.
3. Configurable slider delay.
4. 'Minimalistic' style hides ads.

### Cons
1. Heavy dependency on Gelbooru's exposed methods.
2. May occasionally break. 🫣
3. Mix of jQuery and plain JavaScript methods.
4. Works only after a search is performed.
5. Requires user permission for autoplay for the slider to function.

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
