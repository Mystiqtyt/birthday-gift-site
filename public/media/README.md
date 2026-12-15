# Папка для медиафайлов презентации

Чтобы наполнить сайт своими материалами, просто положите файлы в нужные папки с указанными именами (или поменяйте пути в `src/data/presentation.ts`):

- `public/media/photos/cover.jpg` — главное вертикальное фото для обложки (3:4)
- `public/media/photos/moment-1.jpg` — вертикальное фото для 2-го слайда (3:4)
- `public/media/photos/moment-2.jpg` — второе вертикальное фото компромата (3:4)
- `public/media/photos/mistakes-1.jpg` — смешное архивное фото «ошибка молодости» (3:4)
- `public/media/photos/detail-1.jpg` — первое фото коллажа (4:5)
- `public/media/photos/detail-2.jpg` — второе фото коллажа (4:5)
- `public/media/photos/love-1.jpg` — совместное вертикальное фото с девушкой (3:4)
- `public/media/photos/love-2.jpg` — первое фото совместного коллажа (4:5)
- `public/media/photos/love-3.jpg` — второе фото совместного коллажа (4:5)
- `public/media/videos/memory.mp4` — вертикальное видео (9:16, MP4/WebM)
- `public/media/audio/theme.mp3` — фоновая музыка (MP3, опционально)
- `public/media/audio/voice-1.mp3` … `voice-4.mp3` — короткие голосовые поздравления от друзей (MP3/OGG/WAV)

## Как поменять 4-значный код доступа
Откройте `src/data/presentation.ts` и измените значение `SITE_CONFIG.accessCode` (сейчас `'0000'`).
Когда сайт будет полностью готов к отправке имениннику, переключите `SITE_CONFIG.previewMode` на `false`, чтобы скрыть кнопки быстрого предпросмотра и примерки файлов.
