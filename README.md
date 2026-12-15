# Сайт-презентация в подарок на день рождения (9:16)

Готовая основа интерактивной книжной презентации (мобильная + ПК-версия) со стартовым 4-значным механическим кодовым замком, палитрой чёрный / тёмно-фиолетовый / красный, слотами для быстрого импорта фото/видео/музыки и встроенным набором AI-скиллов для дальнейшей доработки без потери качества.

## Быстрый запуск
```bash
npm install
npm run dev
```
Откройте адрес из терминала (обычно `http://localhost:5173`).  
Временный 4-значный код доступа: **`0000`**.

## Как настроить под свой подарок
1. **Код доступа и тексты:** откройте `src/data/presentation.ts`:
   - `SITE_CONFIG.accessCode` — замените `'0000'` на нужные 4 цифры.
   - `SLIDES` — отредактируйте подписи, текст пожелания и описание подарка.
   - Перед финальной отправкой имениннику поставьте `previewMode: false` (скроет кнопки «Выбрать фото» и подсказку кода).
2. **Фото, видео и музыка:** положите файлы в `public/media/` (подробно в `public/media/README.md`):
   - `public/media/photos/cover.jpg`, `moment-1.jpg`, `detail-1.jpg`, `detail-2.jpg`
   - `public/media/videos/memory.mp4`
   - `public/media/audio/theme.mp3`
3. **Сборка для публикации (Vercel / Netlify / GitHub Pages):**
   ```bash
   npm run build
   ```
   Готовый статический сайт появится в папке `dist/`.

## Что упаковано внутри для AI-агентов
В корне проекта уже лежат `AGENTS.md`, `CLAUDE.md`, `DESIGN.md` и папка `.agents/skills/` со всеми дизайн-скиллами:
- `frontend-design` (`anthropics/skills`)
- `impeccable` (`pbakaus/impeccable`)
- `better-interface`, `better-accessibility`, `better-colors`, `better-layout`, `better-motion`, `better-typography`, `better-ui`, `better-writing` (`jakubkrehel/skills`)
- `ui-ux-pro-max` (`nextlevelbuilder/ui-ux-pro-max-skill`)

Любой агент (Antigravity, Claude Code, Cursor, Codex), открыв эту папку, автоматически подхватит дизайн-систему и скиллы, чтобы новые слайды и правки сохраняли тот же уровень проработки.
