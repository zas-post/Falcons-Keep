# Falcon's Keep (Соколиная Цитадель)

A top-down tactical retro action game inspired by classic 1987 8-bit infiltration arcade titles — built from the ground up with **original levels, original artwork, original audio, and a modern 60 FPS HTML5 Canvas engine**.

---

## Features

- **6 Interconnected Fortress Floors** with persistent world state (opened doors, neutralized guards, broken crates, and breached walls persist across elevator rides):
  1. **Floor 1**: Courtyard & Guardhouse
  2. **Floor 2**: Barracks & Mess Hall
  3. **Floor 3**: Vault & Detention Block
  4. **Floor 4**: Armory & Reactor
  5. **Floor 5**: Cipher Headquarters
  6. **Floor 6**: Command Tower
- **Authentic 1987 High-Contrast Aesthetics**: Pitch-black floors, yellow brick masonry, unmistakable directional top-down sprites with visible weapon barrels and red laser-telegraph sightlines, classic right-hand yellow brass status sidebar, and an optional **1987 CRT Scanline Filter**.
- **Bilingual Support (EN / RU)**: Switch instantly between English and Russian in the title screen or mid-game from the status panel.
- **Tactical Infiltration Loop**:
  - Unlock color-coded security doors using **Brass**, **Iron**, and **Gold** keys.
  - Smash supply crates for hidden ammo, rations, medkits, and relics.
  - Detonate explosive fuel barrels to clear enemies and blast open cracked brick wall shortcuts.
  - Rescue **11 captured operatives** from detention cells.
  - Arm all **6 Sabotage Nodes** (one per floor), triggering the fortress self-destruct countdown — then sprint down all 6 floors to the Floor 1 South Extraction Gate before time runs out!
- **3 Difficulty Levels**: `Recruit`, `Operative`, and `Veteran`.
- **Synthesized 8-Bit Audio**: Pure Web Audio API sound effects and adaptive stealth/alarm bassline (no external audio assets required).

---

## Controls

- `W A S D` or `Arrow Keys` — Move
- `Mouse + Left Click` or `Spacebar` — Aim & Fire
- `E` or `F` — Interact (Elevators, Sabotage Nodes, Extraction Gate; doors auto-open when holding the matching key)
- `Esc` / `P` / `M` — Pause & Interactive 6-Floor Blueprint Map
- **Mobile / Touch**: On-screen D-pad, Interact, and Fire buttons appear automatically on smaller viewports.

---

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **HTML5 Canvas 2D** (60 FPS simulation, raycasted line-of-sight, particle effects, screen shake)
- **Web Audio API** (synthesized SFX & adaptive retro soundtrack)

---

## Local Development & Building for itch.io

```bash
npm install
npm run dev
```

Run typechecks and create a production build:

```bash
npm run lint
npm run build
```

The production build outputs to `dist/` with relative asset paths (`base: './'`), ready to zip and upload directly to **itch.io** (HTML5 embed, recommended viewport `1280×720` with Fullscreen enabled) or **GitHub Pages**.

---

## License

Original game design, levels, code, and artwork created for this project. Released under the Apache-2.0 License.
