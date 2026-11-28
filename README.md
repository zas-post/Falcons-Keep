# Соколиная Цитадель / Falcon's Keep

Тактический ретро-экшен с видом сверху в духе классических 8-битных аркад 1987 года.  
Top-down tactical retro action game inspired by classic 1987 8-bit infiltration arcade titles — built with original levels, original artwork, and a modern 60 FPS HTML5 Canvas engine.

---

## Особенности / Features

- **3 взаимосвязанных этажа крепости / 3 Interconnected Fortress Floors**:
  - **Этаж 1 / Floor 1**: Двор и Караулка (Courtyard & Guardhouse)
  - **Этаж 2 / Floor 2**: Хранилище и Камеры (Vault & Detention Block)
  - **Этаж 3 / Floor 3**: Командная Башня (Command Tower)
- **Состояние этажей сохраняется / Persistent Floor State**: открытые двери, поверженные враги, разрушенные ящики и пробитые бочками стены сохраняются при перемещении на лифтах.
- **Классическая палитра 1987 года**: высокий контраст, жёлтая кирпичная кладка, фирменная правая жёлтая панель статуса, отключаемый ЭЛТ-фильтр и процедурный 8-битный звук на Web Audio API.
- **Двуязычный интерфейс (RU / EN)**: моментальное переключение в меню и во время игры.
- **3 уровня сложности / 3 Difficulty Modes**: `Рекрут / Recruit`, `Оперативник / Operative`, `Ветеран / Veteran`.
- **Разрушаемое окружение**: стреляйте по ящикам для поиска припасов и взрывайте красные бочки, чтобы пробить треснувшие стены.
- **Финал с эвакуацией**: заложите 3 заряда саботажа (по одному на каждом этаже) и успейте спуститься к южному выходу 1-го этажа до окончания таймера.

---

## Управление / Controls

- `W A S D` / `Стрелки` (`Arrow Keys`) — движение / move
- `Мышь + ЛКМ` (`Mouse + Left Click`) или `Пробел` (`Space`) — стрельба / fire
- `E` / `F` — взаимодействие (лифт, закладка заряда, выход; двери открываются автоматически при наличии ключа)
- `Esc` / `P` / `M` — пауза и карта изученных этажей / pause & floor blueprints
- На мобильных устройствах доступны экранные кнопки управления / on-screen touch controls on mobile viewports.

---

## Стек / Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **HTML5 Canvas 2D** (60 FPS simulation, raycasted line-of-sight, particle FX)
- **Web Audio API** (synthesized retro SFX & adaptive stealth bassline)

---

## Локальный запуск и сборка / Local Setup & Build

```bash
npm install
npm run dev
```

Проверка типов и сборка production-бандла (для публикации на itch.io / GitHub Pages):

```bash
npm run lint
npm run build
```

После сборки содержимое папки `dist/` можно упаковать в `.zip` и загрузить на **itch.io** как HTML5-игру (рекомендуемое разрешение в настройках itch.io: `1280×720` или полноэкранный режим).

---

## Лицензия / License

Original game design, levels, code, and assets created for this project. Released under the Apache-2.0 License.
