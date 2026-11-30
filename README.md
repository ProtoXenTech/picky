<p align="center">
  <img src="assets/banner.png" alt="Picky - Precision Color & Typography Inspector" width="100%">
</p>

<p align="center">
  <a href="https://github.com/ProtoXenTech/picky/actions/workflows/ci.yml"><img src="https://github.com/ProtoXenTech/picky/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI Status"></a>
  <a href="https://github.com/ProtoXenTech/picky/releases"><img src="https://img.shields.io/github/v/release/ProtoXenTech/picky?style=flat-square&color=6366f1" alt="Latest Release"></a>
  <img src="https://img.shields.io/badge/manifest-v3-6366f1.svg?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square" alt="0 Dependencies">
  <img src="https://img.shields.io/badge/privacy-100%25%20local-ec4899.svg?style=flat-square" alt="100% Local">
</p>

---

**Picky** is a lightweight, privacy-focused Chrome extension (Manifest V3) for developers, designers, and creators to sample colors and inspect typography styles on any web page with instant one-click copying and local palette history.

---

## Key Features

- **Precision Color Loupe:** Interactive 48px magnifying reticle following your cursor with live HEX readout, center target point, and 1px hairlines.
- **Typography & Font Inspector:** Hover text boundary highlight, floating font info tooltip, and comprehensive typography analysis (font family, size, weight, line-height, letter-spacing, color).
- **Instant Copying & HUD Feedback:** Automatically copies values to clipboard with smooth tactile on-screen HUD toast notifications.
- **Color & Font History:** Persists recent colors and typography items locally using `chrome.storage.local`.
- **CSS Palette Export:** Export your entire color history as ready-to-use CSS custom properties (`:root { --color-1: ... }`) with one click.
- **WCAG 2.1 Accessibility:** Instant contrast ratio ratings against light and dark backgrounds.
- **Keyboard Shortcuts:**
  - `Alt+Shift+C`: Activate Color Picker instantly
  - `Alt+Shift+T`: Activate Typography Inspector instantly
  - `Esc`: Cancel inspector anytime
- **100% Private & CSP Compliant:** Zero external tracking, zero analytics, zero remote dependencies, and pure vanilla JS.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Platform** | Chrome Extension Manifest V3 |
| **Languages** | Vanilla JavaScript (ES2022+), CSS3, HTML5 |
| **Security & CSP** | Zero dynamic code evaluation (`eval` / `new Function`), 100% CSP compliant |
| **Permissions** | `activeTab`, `scripting`, `storage` (Least-Privilege Model) |
| **Testing** | Node.js Test Runner (`node:test`, `node:assert`) |
| **CI/CD** | GitHub Actions Automated Testing & Release Pipeline |

---

## Local Installation & Development

1. Clone this repository:
   ```bash
   git clone https://github.com/ProtoXenTech/picky.git
   cd picky
   ```
2. Open Google Chrome and navigate to `chrome://extensions`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the `extension/` directory.
5. Click the Picky icon in your browser toolbar or press `Alt+Shift+C` to start inspecting!

---

## Commands & Scripts

```bash
# Run automated validation test suite
pnpm test

# Build and package Chrome Web Store zip distribution
pnpm run build
```

---

## Automated CI/CD & Releases

This project utilizes GitHub Actions for automated continuous integration and release delivery:

- **CI Workflow ([.github/workflows/ci.yml](.github/workflows/ci.yml)):**
  - Triggers on every push and pull request to `dev` and `main`.
  - Runs automated test validation, builds the extension package, and generates downloadable unpacked and ZIP artifacts.
- **Release Workflow ([.github/workflows/release.yml](.github/workflows/release.yml)):**
  - Triggers on version tags (`v*.*.*`) or manual trigger via **Workflow dispatch**.
  - Executes tests, builds the distribution package, computes SHA256 checksums, and publishes an official GitHub Release with attached assets (`dist/picky-v*.zip`, `checksums.txt`, `manifest.json`).
  - Supports automated deployment to the Chrome Web Store when API secrets (`CHROME_CLIENT_ID`, `CHROME_EXTENSION_ID`, etc.) are configured.

---

## Repository Structure

```text
├── .github/                 # GitHub Actions CI/CD workflows
│   └── workflows/
│       ├── ci.yml           # Automated CI testing and artifact build
│       └── release.yml      # Release packaging, checksums, and GitHub Release
├── extension/               # Chrome Extension runtime (Load unpacked here)
│   ├── manifest.json        # Manifest V3 specification
│   ├── background.js        # Background service worker & shortcut listener
│   ├── content.js           # On-page color loupe & typography inspector
│   ├── content.css          # Injected overlays, crosshairs & HUD toast
│   ├── popup.html           # Modern popup interface
│   ├── popup.js             # Reactive popup state & storage logic
│   ├── popup.css            # Dark Zinc design system
│   └── assets/              # Extension runtime icons (16, 32, 48, 128 px)
├── assets/                  # Brand assets, banners, and promo tiles
│   ├── banner.png           # 1280x640 GitHub banner & promo image
│   ├── icon-512.png         # 512x512 High-res master icon
│   ├── logo.svg             # Vector master logo
│   ├── promo-marquee.png    # 1400x560 Chrome Web Store Marquee Tile
│   └── promo-small.png      # 440x280 Chrome Web Store Small Promo Tile
├── scripts/                 # Automation & packaging scripts
│   └── package-extension.js # Extension validator and zip packager
├── tests/                   # Automated test suite (node:test)
│   └── extension.test.js    # Manifest, permission, and asset integrity tests
├── dist/                    # Built production zip archives
├── PRIVACY.md               # User privacy documentation
├── privacy-policy.html      # Hostable standalone privacy policy
└── STORE_LISTING.md         # Chrome Web Store copy-paste listing guide
```

---

## Branching Strategy

- **`main`**: Production-ready, stable releases.
- **`dev`**: Active development and staging branch.

---

## License

[MIT License](LICENSE) © 2026 ProtoXen
