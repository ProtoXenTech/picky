# Privacy Policy for Picky - Color & Typography Inspector

**Last Updated:** November 30, 2026

Picky ("we", "our", or "the extension") is committed to protecting your privacy. This Privacy Policy explains our practices regarding user information and data collection.

---

## 1. Single Purpose

Picky is a developer and designer utility designed exclusively for inspecting colors and typography styles on web pages upon user request.

---

## 2. Information Collection and Usage

**Picky does not collect, transmit, sell, or share any personal information or browsing data.**

- **Zero Remote Data Transmission:** Picky operates entirely on your local machine. It does not communicate with any external servers, third-party analytics services, telemetry platforms, or advertising networks.
- **Local Storage Only:** Picky utilizes `chrome.storage.local` strictly on your device to persist your recently picked colors and inspected typography history. This information never leaves your browser and can be cleared at any time by clicking "Clear History" in the extension popup.
- **Clipboard Access:** Picky interacts with your clipboard solely when you click or select a color/typography style to copy the corresponding HEX, RGB, HSL, or CSS declaration. It does not read, inspect, or store any existing clipboard content.

---

## 3. Permissions Explanation

In accordance with the Chrome Web Store Minimum Privilege Principle, Picky only requests permissions directly essential to its core features:

| Permission | Justification |
| :--- | :--- |
| `activeTab` | Grants temporary access to the active browser tab only when you explicitly invoke Picky (by clicking the extension icon, choosing a tool, or pressing a shortcut). Picky does not monitor background tabs or passive browsing. |
| `scripting` | Enables dynamic injection of the color loupe and typography inspector into the active tab when invoked. |
| `storage` | Enables saving your recent color palette and typography items locally in `chrome.storage.local` on your device. |

---

## 4. Third-Party Libraries

Picky contains zero remote scripts or external CDNs. All scripts are bundled locally and comply fully with Chrome Manifest V3 Content Security Policies.

---

## 5. Changes to This Policy

If we modify this Privacy Policy in future releases, the updated policy will be posted in this repository.

---

## 6. Contact

If you have questions or feedback regarding this Privacy Policy, please contact:
- **Repository:** https://github.com/
- **Developer:** Sajol
