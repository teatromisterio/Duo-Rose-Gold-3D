# Сторонние библиотеки и шрифты на своём хостинге

Аудит 14.11.2026, этап 4 (Т4, Т6). Всё, что раньше грузилось с чужих серверов (jsDelivr, Google Fonts), лежит в этой папке.
Файлы взяты из официальных пакетов npm без изменений.

| Что | Где используется | Пакет npm и версия | Лицензия | Коммерческое использование |
|---|---|---|---|---|
| three.js: ядро, OrbitControls, GLTFLoader, DRACOLoader, BufferGeometryUtils | 3D-сцена | three 0.169.0 | MIT (vendor/three/LICENSE) | разрешено |
| Draco: распаковщик сеток (draco_decoder.js, .wasm, draco_wasm_wrapper.js) | загрузка моделей .glb | three 0.169.0 (examples/jsm/libs/draco/gltf), автор — Google | Apache 2.0 | разрешено |
| Nunito Sans (переменный, 200–1000) | интерфейс, боковая гравировка | @fontsource-variable/nunito-sans 5.3.0 | SIL OFL 1.1 | разрешено, включая встраивание на сайт и нанесение на изделие |
| Tinos Regular | табличка: «Антиква» | @fontsource/tinos 5.3.0 | SIL OFL 1.1 | разрешено |
| Arimo Regular | табличка: «Гротеск» | @fontsource/arimo 5.3.0 | SIL OFL 1.1 | разрешено |
| Great Vibes Regular | табличка: «Рукописный» | @fontsource/great-vibes 5.3.0 | SIL OFL 1.1 | разрешено |
| QR Code Generator (qrcode.js) | QR-код на спецификации (этап 8) | qrcode-generator 1.4.4, автор — Kazuhiko Arase | MIT (текст в начале файла) | разрешено |

Наборы знаков шрифтов: латиница и кириллица (решение владельца 15.11.2026 — русский и английский язык).

## Замена шрифтов таблички (нужно подтверждение владельца)

До этапа 4 табличка рисовалась системными шрифтами устройства: Times New Roman, Helvetica / Arial, Snell Roundhand / Segoe Script.
Их нельзя раздавать с сайта (платные лицензии), и на телефоне без такого шрифта табличка выглядела иначе, чем на компьютере.
Взяты свободные шрифты, максимально близкие по рисунку и ширине знаков:

- «Антиква»: Times New Roman → Tinos (те же ширины знаков, что у Times New Roman);
- «Гротеск»: Helvetica / Arial → Arimo (те же ширины знаков, что у Arial);
- «Рукописный»: Snell Roundhand → Great Vibes (каллиграфический, с кириллицей).

Условие OFL: шрифты нельзя продавать отдельно как шрифты; на сайте и на изделии — без ограничений. Текст лицензии OFL 1.1:
https://openfontlicense.org
