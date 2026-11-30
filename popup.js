/**
 * Picky - Color & Typography Inspector
 * Popup Script (Vanilla JS - 100% CSP Compliant)
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const btnPickColor = document.getElementById('btn-pick-color');
    const btnInspectTypo = document.getElementById('btn-inspect-typography');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const btnExport = document.getElementById('btn-export');
    const latestCard = document.getElementById('latest-card');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const paneColors = document.getElementById('pane-colors');
    const paneTypo = document.getElementById('pane-typography');
    const paletteGrid = document.getElementById('palette-grid');
    const colorsEmpty = document.getElementById('colors-empty');
    const typoList = document.getElementById('typography-list');
    const typoEmpty = document.getElementById('typography-empty');
    const badgeColorCount = document.getElementById('badge-color-count');
    const badgeTypoCount = document.getElementById('badge-typo-count');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    let toastTimer = null;

    // Initialize State & Storage
    loadState();

    // Listen for storage changes from content script
    if (chrome.storage && chrome.storage.onChanged) {
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area === 'local') {
                loadState();
            }
        });
    }

    // Trigger Color Picker
    btnPickColor.addEventListener('click', async () => {
        await activateToolOnActiveTab('toggleColorPicker');
    });

    // Trigger Typography Inspector
    btnInspectTypo.addEventListener('click', async () => {
        await activateToolOnActiveTab('toggleTypographyPicker');
    });

    // Clear History
    btnClearHistory.addEventListener('click', async () => {
        if (!chrome.storage) return;
        await chrome.storage.local.set({
            colorHistory: [],
            typographyHistory: [],
            latestPick: null
        });
        showToast('History cleared');
        loadState();
    });

    // Export Palette
    btnExport.addEventListener('click', async () => {
        if (!chrome.storage) return;
        const data = await chrome.storage.local.get(['colorHistory']);
        const colors = data.colorHistory || [];

        if (colors.length === 0) {
            showToast('No colors to export');
            return;
        }

        const cssVars = colors.map((item, idx) => `  --color-${idx + 1}: ${item.hex}; /* ${item.rgb} */`).join('\n');
        const cssOutput = `:root {\n${cssVars}\n}`;

        await copyToClipboard(cssOutput, 'Copied CSS variables to clipboard');
    });

    // Tab Navigation
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tab = btn.dataset.tab;
            if (tab === 'colors') {
                paneColors.classList.add('active');
                paneTypo.classList.remove('active');
            } else {
                paneColors.classList.remove('active');
                paneTypo.classList.add('active');
            }
        });
    });

    /**
     * Activates a tool on the active tab and closes popup
     */
    async function activateToolOnActiveTab(actionName) {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.id) {
                showToast('No active tab found');
                return;
            }

            // Check for restricted URLs (chrome://, chrome-extension://, edge://, etc.)
            if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://') || tab.url.startsWith('view-source:'))) {
                showToast('Cannot run on internal browser pages');
                return;
            }

            // Ensure content script is injected
            try {
                await chrome.tabs.sendMessage(tab.id, { action: actionName, active: true });
            } catch (err) {
                // If message fails, inject programmatically and retry
                await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content.css'] });
                await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
                await chrome.tabs.sendMessage(tab.id, { action: actionName, active: true });
            }

            // Close popup so user immediately has full-page access
            window.close();
        } catch (error) {
            console.error('Error activating tool:', error);
            showToast('Failed to start on this page');
        }
    }

    /**
     * Load state from chrome.storage.local
     */
    async function loadState() {
        if (!chrome.storage || !chrome.storage.local) return;

        const data = await chrome.storage.local.get(['colorHistory', 'typographyHistory', 'latestPick']);
        const colorHistory = data.colorHistory || [];
        const typoHistory = data.typographyHistory || [];
        const latestPick = data.latestPick || null;

        // Update counts
        badgeColorCount.textContent = colorHistory.length;
        badgeTypoCount.textContent = typoHistory.length;

        // Render Latest Pick Card
        renderLatestCard(latestPick);

        // Render Color History
        renderColorHistory(colorHistory);

        // Render Typography History
        renderTypoHistory(typoHistory);
    }

    /**
     * Render Latest Pick Card
     */
    function renderLatestCard(pick) {
        if (!pick || !pick.data) {
            latestCard.classList.add('hidden');
            latestCard.innerHTML = '';
            return;
        }

        latestCard.classList.remove('hidden');

        if (pick.type === 'color') {
            const color = pick.data;
            const contrastWhite = getContrastRatio(color.hex, '#FFFFFF');
            const contrastBlack = getContrastRatio(color.hex, '#000000');

            latestCard.innerHTML = `
                <div class="panel-header">
                    <span class="panel-title">Latest Picked Color</span>
                    <span class="shortcut-tag">Click to copy</span>
                </div>
                <div class="color-inspect-row">
                    <div class="color-swatch-large" style="background-color: ${color.hex};"></div>
                    <div class="color-values">
                        <div class="val-row" data-copy="${color.hex}">
                            <span class="val-label">HEX</span>
                            <span class="val-data">${color.hex.toUpperCase()}</span>
                        </div>
                        <div class="val-row" data-copy="${color.rgb}">
                            <span class="val-label">RGB</span>
                            <span class="val-data">${color.rgb}</span>
                        </div>
                        <div class="val-row" data-copy="${color.hsl}">
                            <span class="val-label">HSL</span>
                            <span class="val-data">${color.hsl}</span>
                        </div>
                    </div>
                </div>
                <div class="contrast-badge-row">
                    <span class="spec-key">WCAG 2.1:</span>
                    <span class="contrast-pill ${contrastWhite >= 4.5 ? 'pass' : 'fail'}" title="Contrast ratio vs White: ${contrastWhite}:1">
                        on White ${contrastWhite}:1 ${contrastWhite >= 4.5 ? '✓ AA' : '×'}
                    </span>
                    <span class="contrast-pill ${contrastBlack >= 4.5 ? 'pass' : 'fail'}" title="Contrast ratio vs Black: ${contrastBlack}:1">
                        on Dark ${contrastBlack}:1 ${contrastBlack >= 4.5 ? '✓ AA' : '×'}
                    </span>
                </div>
            `;
        } else if (pick.type === 'typography') {
            const typo = pick.data;
            const primaryFont = typo.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
            const cssSnippet = `font-family: ${typo.fontFamily};\nfont-size: ${typo.fontSize};\nfont-weight: ${typo.fontWeight};\nline-height: ${typo.lineHeight};`;

            latestCard.innerHTML = `
                <div class="panel-header">
                    <span class="panel-title">Latest Inspected Typography</span>
                </div>
                <div class="typo-preview-box" style="font-family: ${typo.fontFamily}; font-weight: ${typo.fontWeight};">
                    The quick brown fox jumps over the lazy dog
                </div>
                <div class="typo-specs-grid">
                    <div class="typo-spec-item" data-copy="${primaryFont}" title="Click to copy font family">
                        <span class="spec-key">Font</span>
                        <span class="spec-val">${primaryFont}</span>
                    </div>
                    <div class="typo-spec-item" data-copy="${typo.fontSize}">
                        <span class="spec-key">Size</span>
                        <span class="spec-val">${typo.fontSize}</span>
                    </div>
                    <div class="typo-spec-item" data-copy="${typo.fontWeight}">
                        <span class="spec-key">Weight</span>
                        <span class="spec-val">${typo.fontWeight}</span>
                    </div>
                    <div class="typo-spec-item" data-copy="${typo.lineHeight}">
                        <span class="spec-key">Line Height</span>
                        <span class="spec-val">${typo.lineHeight}</span>
                    </div>
                </div>
                <button type="button" class="copy-css-btn" id="btn-copy-css">
                    <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                    Copy All CSS Rules
                </button>
            `;

            const btnCopyCss = latestCard.querySelector('#btn-copy-css');
            if (btnCopyCss) {
                btnCopyCss.addEventListener('click', () => {
                    copyToClipboard(cssSnippet, 'CSS rules copied');
                });
            }
        }

        // Add copy listeners for row items
        latestCard.querySelectorAll('[data-copy]').forEach(el => {
            el.addEventListener('click', () => {
                copyToClipboard(el.dataset.copy, `Copied ${el.dataset.copy}`);
            });
        });
    }

    /**
     * Render Color History Swatches
     */
    function renderColorHistory(colors) {
        if (!colors || colors.length === 0) {
            paletteGrid.innerHTML = '';
            colorsEmpty.style.display = 'block';
            return;
        }

        colorsEmpty.style.display = 'none';
        paletteGrid.innerHTML = '';

        colors.slice(0, 36).forEach(item => {
            const swatch = document.createElement('div');
            swatch.className = 'palette-swatch';
            swatch.style.backgroundColor = item.hex;
            swatch.title = `${item.hex.toUpperCase()} (${item.rgb})\nClick to copy`;
            swatch.addEventListener('click', () => {
                copyToClipboard(item.hex, `Copied ${item.hex.toUpperCase()}`);
            });
            paletteGrid.appendChild(swatch);
        });
    }

    /**
     * Render Typography History List
     */
    function renderTypoHistory(typographyList) {
        if (!typographyList || typographyList.length === 0) {
            typoList.innerHTML = '';
            typoEmpty.style.display = 'block';
            return;
        }

        typoEmpty.style.display = 'none';
        typoList.innerHTML = '';

        typographyList.slice(0, 15).forEach(item => {
            const primaryFont = item.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
            const itemEl = document.createElement('div');
            itemEl.className = 'typo-history-item';
            itemEl.innerHTML = `
                <div class="typo-history-main">
                    <span class="typo-history-family" style="font-family: ${item.fontFamily}">${primaryFont}</span>
                    <span class="typo-history-meta">${item.fontSize} • Weight ${item.fontWeight} • Line ${item.lineHeight}</span>
                </div>
                <button type="button" class="icon-btn" title="Copy CSS" aria-label="Copy CSS">
                    <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                </button>
            `;

            const cssSnippet = `font-family: ${item.fontFamily};\nfont-size: ${item.fontSize};\nfont-weight: ${item.fontWeight};\nline-height: ${item.lineHeight};`;
            itemEl.addEventListener('click', () => {
                copyToClipboard(cssSnippet, `Copied ${primaryFont} CSS`);
            });

            typoList.appendChild(itemEl);
        });
    }

    /**
     * Clipboard Copy helper with toast
     */
    async function copyToClipboard(text, message) {
        try {
            await navigator.clipboard.writeText(text);
            showToast(message || 'Copied to clipboard');
        } catch (err) {
            // Fallback for older contexts
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast(message || 'Copied to clipboard');
        }
    }

    /**
     * Show animated toast feedback
     */
    function showToast(msg) {
        toastMessage.textContent = msg;
        toast.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    /**
     * Calculate WCAG 2.1 Contrast Ratio
     */
    function getContrastRatio(hex1, hex2) {
        const lum1 = getLuminance(hex1);
        const lum2 = getLuminance(hex2);
        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);
        return ((brightest + 0.05) / (darkest + 0.05)).toFixed(1);
    }

    function getLuminance(hex) {
        hex = hex.replace('#', '');
        if (hex.length === 3) {
            hex = hex.split('').map(c => c + c).join('');
        }
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;

        const toLinear = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    }
});
