# Rickshaw Racer BD — 90s Street Rush

**ফিরে চলো নব্বইয়ের বাংলাদেশে!**  
*Ride Through the Golden Days of Bangladesh.*

A complete, responsive, frontend-only HTML5 Canvas arcade racing game built with nostalgic 1990s Bangladesh aesthetics — hand-painted cycle rickshaws, Old Dhaka tea stalls, village paddy fields, bazaars, monsoon rain, retro highways, Taka coins, procedural Web Audio music/SFX, and full Bangla/English bilingual support.

**Live Target:** `https://sakib.bond`

---

## Features

- **4 Playable Game Modes:** Endless Ride, Time Challenge (75s), Coin Collector (3 lives), and Nostalgia Tour (5 scenic stops).
- **5 Distinct 1990s Bangladesh Environments:** Old Dhaka, Village BD, 1990s Bazaar, Rainy Bangladesh, and Retro Highway — each with unique palettes, weather, roadside props, and traffic weights.
- **8 Unlockable Hand-Painted Rickshaw Skins:** Classic Dhaka, Village Express, Red-Green Legend, Royal Blue, Golden Heritage, Retro Floral, Old Town Special, and Festival Edition.
- **11 Distinct Traffic & Obstacle Types:** Vintage BD bus, CNG/baby-taxi, oncoming cycle rickshaw, bicycle, hand-pulled van, delivery tempo, wooden cart, potholes, fallen branches, striped road barriers, and reflective puddles.
- **Fair Wave Generator:** Guarantees at least one open, reachable lane on every wave.
- **Collectibles & 5 Power-Ups:** Taka coins, bonus coins, golden tokens, Speed Boost, Coin Magnet, Shield, Slow Motion, and 2x Score.
- **Original Procedural Web Audio:** Metallic brass rickshaw bell, combo coin chimes, rain/bird ambience, collision effects, and an original 90s folk-pop inspired instrumental loop — zero external audio files.
- **Full Bilingual UI:** Instant switch between বাংলা and English.
- **Local Progress & Achievements:** Versioned LocalStorage saving, 10 local achievements, reset confirmation, and downloadable score-card PNG export.
- **Mobile-First Responsive Design:** Dedicated breakpoints for mobile (`320–599px`), tablet (`600–767px`), laptop (`768–1199px`), desktop (`1200px+`), and short mobile landscape screens.

---

## Project Structure

```text
rickshaw-racer-bd/
├── index.html
├── assets/
│   └── icons/
│       ├── favicon.svg
│       └── logo.svg
├── css/
│   ├── style.css
│   ├── menu.css
│   ├── game.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── game-engine.js
│   ├── player.js
│   ├── traffic.js
│   ├── collectibles.js
│   ├── effects.js
│   ├── environments.js
│   ├── sprites.js
│   ├── controls.js
│   ├── audio.js
│   ├── storage.js
│   ├── garage.js
│   ├── achievements.js
│   ├── settings.js
│   └── translations.js
└── README.md
```

---

## Running Locally

Because the game uses ES6 modules (`type="module"`), serve the folder over HTTP:

```bash
# Using Python 3
python -m http.server 8080

# Or using Node
npx serve .
```

Then open `http://localhost:8080`.

---

## Deploying to GitHub Pages (`sakib.bond` or Subfolder)

All asset paths are relative — no leading slashes — so the game works both at a custom root domain (`https://sakib.bond`) and inside a repository subfolder (`https://username.github.io/rickshaw-racer-bd/`).

1. Push the contents of this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Source**, select **Deploy from a branch** → `main` → `/ (root)` and click **Save**.
4. (Optional) Under **Custom domain**, enter `sakib.bond` and enable **Enforce HTTPS**.

---

## Controls

| Platform | Action | Control |
| --- | --- | --- |
| Desktop | Move Left / Right | `←` / `A` and `→` / `D` |
| Desktop | Ring Bell | `B` |
| Desktop | Pause / Resume | `Space` or `Esc` |
| Mobile | Steer | Large Left / Right touch buttons or swipe left/right on road |
| Mobile | Ring Bell | Bell button |
| Mobile | Pause | Top-right Pause button |
