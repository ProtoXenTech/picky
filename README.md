<div align="center">

# 🎨 Picky - Color & Typography Inspector

<p align="center">
  <strong>Pixel-accurate color sampling, live typography inspection, and instant CSS extraction for Chromium browsers.</strong>
</p>

[![Latest Release](https://img.shields.io/github/v/release/ProtoXenTech/picky?style=flat-square&color=16a34a&label=Release)](https://github.com/ProtoXenTech/picky/releases/latest)
[![CI Pipeline](https://img.shields.io/github/actions/workflow/status/ProtoXenTech/picky/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/ProtoXenTech/picky/actions)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-38bdf8?style=flat-square&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-success?style=flat-square)](package.json)
[![Chrome 95+](https://img.shields.io/badge/Chrome-95%2B-4ade80?style=flat-square&logo=googlechrome&logoColor=white)](https://google.com/chrome)
[![License: MIT](https://img.shields.io/badge/License-MIT-f43f5e?style=flat-square)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/Privacy-100%25%20Local-10b981?style=flat-square)](PRIVACY.md)

<br />

<a href="https://github.com/ProtoXenTech/picky/releases/latest/download/picky-v1.0.0.zip">
  <img src="https://img.shields.io/badge/⚡_Download_Extension_ZIP-v1.0.0-16a34a?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Download Release ZIP" height="36" />
</a>

<br /><br />

<img src="assets/banner.png" alt="Picky Hero Banner" width="100%" />

</div>

---

## 📥 Quick Download & Installation (No Build Required)

For end users who want to install the extension directly in Google Chrome, Brave, Edge, Arc, or any Chromium browser without compiling from source:

1. **Download the ZIP Package**:
   - Download the latest **[`picky-v1.0.0.zip`](https://github.com/ProtoXenTech/picky/releases/latest/download/picky-v1.0.0.zip)** directly (or visit our [Releases Page](https://github.com/ProtoXenTech/picky/releases/latest)).
2. **Extract the ZIP Archive**:
   - Unzip the downloaded archive to a permanent folder on your computer (e.g. `Downloads/picky-v1.0.0`).
3. **Load in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/` in the address bar.
   - Toggle on **Developer mode** in the top-right corner.
   - Click **Load unpacked** in the top-left toolbar.
   - Select the unzipped folder (containing `manifest.json`).
4. **Pin to Toolbar**:
   - Click the extension puzzle icon in Chrome's top bar and pin **Picky** for instant 1-click access!

---

## ✨ Key Features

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

## 🛠 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Platform** | Chrome Extension Manifest V3 |
| **Languages** | Vanilla JavaScript (ES2022+), CSS3, HTML5 |
| **Security & CSP** | Zero dynamic code evaluation (`eval` / `new Function`), 100% CSP compliant |
| **Permissions** | `activeTab`, `scripting`, `storage` (Least-Privilege Model) |
| **Testing** | Node.js Test Runner (`node:test`, `node:assert`) |
| **CI/CD** | GitHub Actions Automated Testing & Release Pipeline |

---

## 💻 Developer Setup & Source Build

1. Clone this repository:
   ```bash
   git clone https://github.com/ProtoXenTech/picky.git
   cd picky
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run automated validation tests:
   ```bash
   pnpm test
   ```
4. Build and package extension ZIP:
   ```bash
   pnpm run build
   ```
5. In Chrome (`chrome://extensions/`), load unpacked pointing to the `extension/` directory.

---

## 🚀 Automated CI/CD & Releases

This project utilizes GitHub Actions for continuous integration and automated release packaging:

- **CI Workflow ([.github/workflows/ci.yml](.github/workflows/ci.yml)):**
  - Triggers on every push and pull request to `dev` and `main`.
  - Runs automated test validation, builds the extension package, and generates downloadable unpacked and ZIP artifacts.
- **Release Workflow ([.github/workflows/release.yml](.github/workflows/release.yml)):**
  - Triggers on version tags (`v*.*.*`) or manual trigger via **Workflow dispatch**.
  - Executes tests, builds the distribution package, computes SHA256 checksums, and publishes an official GitHub Release with attached assets (`dist/picky-v*.zip`, `checksums.txt`, `manifest.json`).

---

## 📁 Repository Structure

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

## 🌿 Branching Strategy

- **`main`**: Production-ready, stable releases.
- **`dev`**: Active development and staging branch.

---

## 📄 License

[MIT License](LICENSE) © 2026 ProtoXen
