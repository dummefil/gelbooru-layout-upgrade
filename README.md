# Booru Layout Upgrade

Мне на Gelbooru не хватало слайд-шоу, вот и сделал. Заодно убрал рекламу и лишние панели. На Rule34 работает тот же скрипт.

## Как поставить

1. Поставь Tampermonkey для [Chrome / Brave](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) или [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. Нажми **[Установить скрипт](https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js)**. Откроется Tampermonkey, там нажми **Установить**.
3. Обнови вкладку с Gelbooru или Rule34. Всё.

Если у тебя уже стояла старая версия для Gelbooru, отключи её и стили для этих сайтов в Stylus. Теперь всё в одном скрипте.

## Как листать

Открой пост из поиска и нажми **▶ Slideshow**. Картинки меняются каждые 2 секунды, видео проигрываются до конца. Хочешь медленнее — поменяй `2000` на `5000`. Будет 5 секунд.

- **‹ / ›** — предыдущий и следующий пост.
- **Skip images** — пропускать картинки, **Skip videos** — пропускать видео.
- **Focus** — сними галочку, если нужно вернуть меню сайта.

<details>
<summary>Что делать, если не заработало</summary>

- **Файл просто скачался.** Открой его в текстовом редакторе и скопируй весь код. В Tampermonkey нажми «Создать новый скрипт», замени шаблон на скопированный код и сохрани.
- **Панели нет.** В Chrome или Brave открой настройки расширения Tampermonkey, [разреши пользовательские скрипты](https://www.tampermonkey.net/faq.php#Q209) и обнови страницу.
- **Стрелки серые.** Открой пост из результатов поиска, а не по прямой ссылке.
- **Видео не стартует.** Нажми Play на самом видео.

</details>

<details>
<summary>Install in English</summary>

1. Get Tampermonkey for [Chrome / Brave](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) or [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. [Open the script](https://github.com/dummefil/gelbooru-layout-upgrade/releases/latest/download/booru-layout-upgrade.user.js) and click **Install** in Tampermonkey.
3. Refresh Gelbooru or Rule34, open a post from search results and click **▶ Slideshow**.

If you used the old Gelbooru script or Stylus styles, disable them first.

</details>

<details>
<summary>Как собрать самому</summary>

Для установки это не нужно. Если хочешь что-то поменять, код в [script.js](./script.js), стили в [css](./css).

```sh
git fetch --tags
npm ci
npm run build
```

Готовый файл — [dist/booru-layout-upgrade.user.js](./dist/booru-layout-upgrade.user.js). Для локальной разработки — `npm run dev`. Для тестов один раз выполни `npx playwright install chromium`, потом `npm test`.

[GitHub Actions](https://github.com/dummefil/gelbooru-layout-upgrade/actions/workflows/build.yml) собирает и проверяет скрипт. После успешного пуша в `main` новая версия попадает в [Releases](https://github.com/dummefil/gelbooru-layout-upgrade/releases). Последнее число версии растёт автоматически. В [userscript.meta](./userscript.meta) меняй версию, только если хочешь перейти, например, с `2.0.x` на `2.1.0`.

</details>
