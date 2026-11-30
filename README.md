# 🎨 Picky - Color & Typography Inspector

> Modern, lightweight Chrome extension (Manifest V3) for inspecting colors and typography on web pages with instant one-click copying and local palette history.

---

## 🚀 Features

- **Precision Color Picker:** Interactive magnifying loupe following your cursor with live HEX readout, center target dot, and crosshairs.
- **Typography & Font Inspector:** Hover text boundary highlight, floating font info tooltip, and comprehensive typography analysis (font family, size, weight, line-height, letter-spacing, color).
- **Instant Copying:** Automatically copies values to clipboard with smooth tactile HUD feedback.
- **Palette & History:** Persists recent colors and typography items locally using `chrome.storage.local`.
- **Palette Export:** Export your entire color history as CSS custom properties (`:root { --color-1: ... }`) with one click.
- **Accessibility:** Instant WCAG 2.1 contrast ratio ratings against light and dark backgrounds.
- **Keyboard Shortcuts:**
  - `Alt+Shift+C`: Activate Color Picker
  - `Alt+Shift+T`: Activate Typography Inspector
  - `Esc`: Cancel inspector anytime
- **100% Private & CSP Compliant:** Zero external tracking, zero analytics, zero remote dependencies, and pure vanilla JS.

---

## 🛠 Tech Stack

- **Platform:** Chrome Extension Manifest V3
- **Languages:** Vanilla JavaScript (ES2022+), CSS3, HTML5
- **Dependencies:** 0 (Zero external dependencies)
- **Permissions:** `activeTab`, `scripting`, `storage` (Least privilege model)

---

## 📦 Local Installation & Testing

1. Clone or download this repository:
   ```bash
   git clone https://github.com/your-username/picky.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the project directory.
5. Click the Picky puzzle icon in your browser toolbar or press `Alt+Shift+C` to start picking!

---

## 🚢 Chrome Web Store Submission

See [STORE_LISTING.md](STORE_LISTING.md) for full metadata, reviewer justifications, and step-by-step submission instructions.

To generate a clean submission zip file:
```bash
./build-zip.sh
```
This generates `picky-v1.0.0.zip` ready to upload to the Chrome Web Store Developer Dashboard.

---

## 📄 License

MIT License
