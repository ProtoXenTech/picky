# Chrome Web Store Listing Submission Guide

Use this reference to copy and paste metadata directly into the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 1. Product Details

### Extension Name (Max 45 chars)
```text
Picky - Color & Typography Inspector
```

### Short Description (Max 132 chars)
```text
Pick colors and inspect font typography on any web page with instant copying and history.
```

### Category
```text
Developer Tools
```

### Primary Language
```text
English
```

---

## 2. Detailed Description (Formatted for Store Listing)

```text
🎨 Picky is a lightweight, privacy-focused color picker and typography inspector for web developers, designers, and creators.

Hover over any web page element to sample exact color codes or inspect font styling in real time, with instant one-click copying and persistent local history.

━━━━━━━━━━━━━━━━━━━━━
✨ KEY FEATURES
━━━━━━━━━━━━━━━━━━━━━

🔍 Precision Color Picker
• Interactive magnifying loupe following your cursor with live HEX readout
• Center preview dot and crosshairs for accurate element targeting
• Instant one-click copy to clipboard
• Formats supported: HEX, RGB, and HSL
• Built-in WCAG 2.1 contrast ratio rating against light and dark backgrounds

🔤 Typography & Font Inspector
• Hover highlight reveals exact text boundaries
• Floating tooltip shows primary font family and typography specs
• Detailed font analysis: font family, font size, font weight, line height, letter spacing, and text color
• One-click "Copy All CSS Rules" or copy individual font attributes

📋 History & Palette Management
• Automatically saves your recently picked colors and inspected fonts locally
• Interactive color palette grid with instant click-to-copy
• Export full color palette as ready-to-use CSS custom properties (:root variables)
• One-click history clearing

⚡ Fast Keyboard Shortcuts
• Alt+Shift+C: Activate Color Picker instantly
• Alt+Shift+T: Activate Typography Inspector instantly
• Esc: Cancel inspection anytime

🔒 100% Privacy & Local-First
• Zero telemetry, zero analytics, zero external network requests
• All data is stored strictly on your local device using chrome.storage.local
• No broad host permissions required — Picky only runs on the active tab when explicitly activated
```

---

## 3. Privacy Practices (Chrome Developer Dashboard Form)

### Single Purpose Description (for CWS Reviewers)
```text
Picky has a single, focused purpose: to allow web developers and designers to inspect colors and typography styles on web pages on-demand and copy the extracted CSS values.
```

### Permission Justifications (for CWS Reviewers)

| Permission | Reviewer Justification |
| :--- | :--- |
| `activeTab` | Required to sample colors and inspect typography styles on the currently active tab solely when the user clicks the extension popup or invokes a keyboard shortcut. |
| `scripting` | Required to dynamically inject the interactive magnifying loupe and typography inspector overlays into the active page on-demand, following the least-privilege security model. |
| `storage` | Required to persist the user's recently picked colors and inspected font history locally within chrome.storage.local on their machine. |

### Data Usage Declarations:
- **Does your product collect user data?** No.
- **Do you sell user data to third parties?** No.
- **Do you use or transfer user data for purposes unrelated to your product's core functionality?** No.
- **Do you use or transfer user data to determine creditworthiness or for lending purposes?** No.

### Privacy Policy URL:
Provide the hosted URL of `privacy-policy.html` (e.g., hosted on GitHub Pages or your custom domain).

---

## 4. Visual Assets Specifications

| Asset | Dimensions | Requirements | Status |
| :--- | :--- | :--- | :--- |
| **Extension Icon** | 128x128 px | Transparent PNG | Included (`icons/icon128.png`) |
| **Small Promo Tile** | 440x280 px | 24-bit PNG, no border | Recommended for store discovery |
| **Marquee Promo Tile** | 1400x560 px | 24-bit PNG | Optional for featured placements |
| **Screenshots** | 1280x800 or 640x400 px | PNG / JPEG (1 to 5 screenshots) | Show popup, color loupe, and typo HUD |

---

## 5. Submission Checklist

- [x] Manifest V3 compliant (`manifest_version: 3`)
- [x] Zero dynamic code evaluation (`eval` or `new Function`) — pure vanilla JS
- [x] Least privilege permissions (`activeTab`, `scripting`, `storage`)
- [x] Valid PNG icons (16, 32, 48, 128 px)
- [x] Clean zip package containing only runtime extension files
- [x] Privacy Policy written and ready to host
- [x] Developer Account verified on Chrome Web Store ($5 one-time registration fee)
