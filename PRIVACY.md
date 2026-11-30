# Privacy Policy for Picky

**Last Updated:** November 2026  
**Publisher:** ProtoXen ([https://protoxen.com/](https://protoxen.com/))

Picky ("the Extension") is an open, client-side developer utility engineered for precision color picking, live typography inspection, and CSS style extraction. We are committed to complete transparency and user privacy.

---

## 1. Zero Data Collection & Storage
- **No Personal Data Collected:** Picky does not collect, log, store, profile, or process any personal identification data, browsing history, form entries, or search queries.
- **No Remote Telemetry or Tracking:** The extension contains zero tracking pixels, analytics scripts (such as Google Analytics or Mixpanel), advertising SDKs, or third-party monitoring services.
- **No External Data Transmission:** No URLs, page contents, sampled colors, or typography data are ever sent to ProtoXen servers or any external third-party servers. All operations execute strictly locally within your browser sandbox.

---

## 2. Explanation of Permissions
Every permission requested by Picky is strictly required to execute user-initiated developer actions on your local machine:

| Permission | Purpose |
| :--- | :--- |
| `activeTab` | Grants temporary access to the active browser tab only when you explicitly invoke Picky (by clicking the extension popup or pressing a shortcut). Picky does not monitor background tabs or passive browsing. |
| `scripting` | Enables dynamic injection of the color loupe and typography inspector into the active tab when invoked. |
| `storage` | Enables saving your recent color palette and typography items locally in `chrome.storage.local` on your device. |

---

## 3. Clipboard Usage
Picky writes values (HEX, RGB, HSL, CSS declarations) to the system clipboard solely when you explicitly select or click a value to copy. It never reads, monitors, or transmits your existing clipboard contents.

---

## 4. Contact
For questions or support regarding Picky, please visit [ProtoXen](https://protoxen.com/) or open an issue on our [GitHub repository](https://github.com/ProtoXenTech/picky).
