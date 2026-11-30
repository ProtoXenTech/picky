<p align="center">
  <img src="assets/banner.png" alt="Picky - Precision Color & Typography Inspector" width="100%">
</p>

<p align="center">
  <a href="https://github.com/ProtoXenTech/picky/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
  <img src="https://img.shields.io/badge/manifest-v3-6366f1.svg?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square" alt="0 Dependencies">
  <img src="https://img.shields.io/badge/privacy-100%25%20local-ec4899.svg?style=flat-square" alt="100% Local">
</p>

---

**Picky** is a lightweight, privacy-focused Chrome extension (Manifest V3) for developers, designers, and creators to sample colors and inspect typography styles on any web page with instant one-click copying and local palette history.

---

## Key Features

- **Precision Color Loupe:** Interactive 68px magnifying loupe following your cursor with live HEX readout, center target dot, and crosshairs.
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
| **Dependencies** | 0 external runtime dependencies |

---

## Local Installation & Testing

1. Clone or download this repository:
   ```bash
   git clone https://github.com/ProtoXenTech/picky.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the project directory.
5. Click the Picky icon in your browser toolbar or press `Alt+Shift+C` to start inspecting!

---

## Chrome Web Store Submission

See [STORE_LISTING.md](STORE_LISTING.md) for full metadata, reviewer justifications, and step-by-step submission instructions.

To generate a clean production submission package:
```bash
./build-zip.sh
```
This generates `dist/picky-v1.0.0.zip` ready to upload to the Chrome Web Store Developer Dashboard.

---

## Repository Structure

```text
├── assets/                  # High-resolution logos, banners, and promo tiles
│   ├── banner.png           # 1280x640 GitHub banner & promo image
│   ├── icon-512.png         # 512x512 High-res master icon
│   ├── logo.svg             # Vector master logo
│   ├── promo-marquee.png    # 1400x560 Chrome Web Store Marquee Tile
│   └── promo-small.png      # 440x280 Chrome Web Store Small Promo Tile
├── icons/                   # Extension icons (16, 32, 48, 128 px)
├── background.js            # Manifest V3 service worker & command router
├── content.js               # On-page color loupe & typography inspector
├── content.css              # Injected overlay styling & HUD toast
├── popup.html               # Extension popup layout (Vanilla JS)
├── popup.js                 # Popup reactive state & storage management
├── popup.css                # Dark Zinc modern design system
├── manifest.json            # Manifest V3 configuration
├── build-zip.sh             # Production packaging script
├── PRIVACY_POLICY.md        # Privacy Policy documentation
├── privacy-policy.html      # Hostable standalone privacy policy
└── STORE_LISTING.md         # Chrome Web Store copy-paste listing guide
```

---

## Branching Strategy

- **`main`**: Production-ready, stable releases.
- **`dev`**: Active development and staging branch.

---

## License

[MIT License](LICENSE) © 2026 ProtoXenTech
