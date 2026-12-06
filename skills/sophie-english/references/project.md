# Проект «Софи Инглиш»

- Рабочая папка Windows — `C:/ai/SEJ/sophie-english`. Публикуемые файлы в `dist/`, исходные субтитры и аудио в `sources/`.
- Облачный проект — `appgprj_6b142cf8a84c81918785b5cc822d9ab7`. Проверять идентификатор по `.openai/hosting.json` перед работой с хостингом.
- Первый выпуск — [Family Morning Routine](https://www.youtube.com/watch?v=KdZKeTZY5ms). Первые сцены 0:00, 1:21 и 2:42 — подъём, умывание и одевание.
- `dist/lesson-family-morning.js` экспортирует массив блоков. Реплика содержит стабильный идентификатор, английский текст, русский перевод и границы `start` и `end` в секундах. Существующий проигрыватель подготавливает локальный Blob, чтобы перемотка не зависела от поддержки HTTP Range.
- Для получения разрешённых исходных файлов доступны `C:/ai/SEJ/.tools/yt-dlp.exe` и `C:/ai/SEJ/.tools/ffmpeg-win32/package/ffmpeg.exe`. Для английских субтитров использовать `--skip-download --write-subs --write-auto-subs --sub-langs en --sub-format json3`. Для оригинального аудио проверить язык выбранного потока и при необходимости переложить поток в M4A через `-c:a copy -movflags +faststart`.
