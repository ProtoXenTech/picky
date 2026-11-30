/**
 * Picky - Content Script
 * High-performance 144Hz GPU-composited reticle, zero-latency true pixel sampling, and instant click-to-copy.
 */

(() => {
    // Prevent double injection
    if (window.__pickyInjected) return;
    window.__pickyInjected = true;

    class PickyContentScript {
        constructor() {
            this.colorPickerActive = false;
            this.typographyPickerActive = false;
            this.cursorCircle = null;
            this.centerPoint = null;
            this.previewSwatch = null;
            this.previewHex = null;
            this.previewRgb = null;
            this.typoTooltip = null;
            this.hudToast = null;
            this.hudTimer = null;
            this.hoveredElement = null;

            // GPU & Performance optimization fields
            this.mouseX = -100;
            this.mouseY = -100;
            this.rafId = null;
            this.captureCanvas = null;
            this.captureCtx = null;
            this.dpr = window.devicePixelRatio || 1;
            this.scrollTimer = null;

            this.init();
        }

        init() {
            // Listen for messages from popup or background
            chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
                this.handleMessage(message);
                sendResponse({ received: true });
                return true;
            });

            // Escape key cancels pickers
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && (this.colorPickerActive || this.typographyPickerActive)) {
                    this.deactivateAll();
                    this.showHudToast('Picky', 'Inspector cancelled', null);
                }
            });

            // Re-capture on scroll while picker active
            window.addEventListener('scroll', () => {
                if (this.colorPickerActive) {
                    if (this.scrollTimer) clearTimeout(this.scrollTimer);
                    this.scrollTimer = setTimeout(() => this.captureViewport(), 120);
                }
            }, { passive: true });

            // Pre-create UI elements
            this.createCursorCircle();
            this.createTypoTooltip();
            this.createHudToast();
        }

        handleMessage(message) {
            switch (message.action) {
                case 'toggleColorPicker':
                    this.toggleColorPicker(message.active);
                    break;
                case 'toggleTypographyPicker':
                    this.toggleTypographyPicker(message.active);
                    break;
                case 'deactivateAll':
                    this.deactivateAll();
                    break;
            }
        }

        /* -------------------------------------------------------------------------- */
        /* Color Picker: GPU Composited Target + Instant Pixel Sampling               */
        /* -------------------------------------------------------------------------- */

        toggleColorPicker(active) {
            this.colorPickerActive = active;
            if (active) {
                if (this.typographyPickerActive) this.toggleTypographyPicker(false);
                document.documentElement.classList.add('picky-picker-active');
                document.body.classList.add('picky-picker-active');
                this.showCursorCircle();
                this.captureViewport();
                this.bindColorListeners();
            } else {
                if (this.rafId) {
                    cancelAnimationFrame(this.rafId);
                    this.rafId = null;
                }
                document.documentElement.classList.remove('picky-picker-active');
                document.body.classList.remove('picky-picker-active');
                this.hideCursorCircle();
                this.unbindColorListeners();
                this.captureCanvas = null;
                this.captureCtx = null;
            }
        }

        createCursorCircle() {
            if (document.getElementById('picky-color-circle')) return;

            this.cursorCircle = document.createElement('div');
            this.cursorCircle.id = 'picky-color-circle';
            this.cursorCircle.innerHTML = `
                <div class="picky-reticle-ring">
                    <div class="picky-crosshair-t"></div>
                    <div class="picky-crosshair-b"></div>
                    <div class="picky-crosshair-l"></div>
                    <div class="picky-crosshair-r"></div>
                    <div class="picky-target-center" id="picky-target-center"></div>
                </div>
                <div id="picky-preview-badge">
                    <div class="picky-preview-swatch" id="picky-preview-swatch"></div>
                    <div class="picky-preview-info">
                        <span class="picky-preview-hex" id="picky-preview-hex">#------</span>
                        <span class="picky-preview-rgb" id="picky-preview-rgb">rgb(---, ---, ---)</span>
                    </div>
                </div>
            `;
            document.documentElement.appendChild(this.cursorCircle);
            this.centerPoint = this.cursorCircle.querySelector('#picky-target-center');
            this.previewSwatch = this.cursorCircle.querySelector('#picky-preview-swatch');
            this.previewHex = this.cursorCircle.querySelector('#picky-preview-hex');
            this.previewRgb = this.cursorCircle.querySelector('#picky-preview-rgb');
        }

        captureViewport() {
            try {
                chrome.runtime.sendMessage({ action: 'captureTab' }, (response) => {
                    if (response && response.dataUrl) {
                        const img = new Image();
                        img.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width;
                            canvas.height = img.height;
                            const ctx = canvas.getContext('2d', { willReadFrequently: true });
                            ctx.drawImage(img, 0, 0);
                            this.captureCanvas = canvas;
                            this.captureCtx = ctx;
                            this.dpr = window.devicePixelRatio || 1;
                        };
                        img.src = response.dataUrl;
                    }
                });
            } catch (err) {
                console.warn('Picky: Viewport capture fallback active');
            }
        }

        showCursorCircle() {
            if (this.cursorCircle) {
                this.cursorCircle.style.display = 'block';
            }
        }

        hideCursorCircle() {
            if (this.cursorCircle) {
                this.cursorCircle.style.display = 'none';
            }
        }

        bindColorListeners() {
            this.colorMoveHandler = (e) => this.handleColorMouseMove(e);
            this.colorClickHandler = (e) => this.handleColorClick(e);

            window.addEventListener('mousemove', this.colorMoveHandler, { passive: true, capture: true });
            window.addEventListener('click', this.colorClickHandler, { capture: true });
        }

        unbindColorListeners() {
            if (this.colorMoveHandler) {
                window.removeEventListener('mousemove', this.colorMoveHandler, { passive: true, capture: true });
            }
            if (this.colorClickHandler) {
                window.removeEventListener('click', this.colorClickHandler, { capture: true });
            }
        }

        handleColorMouseMove(e) {
            if (!this.colorPickerActive || !this.cursorCircle) return;

            // Update tracked coordinates with zero layout work on event loop
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;

            // Schedule single GPU compositor frame (synchronized with monitor refresh rate)
            if (!this.rafId) {
                this.rafId = requestAnimationFrame(() => this.renderCursorFrame());
            }
        }

        renderCursorFrame() {
            this.rafId = null;
            if (!this.colorPickerActive || !this.cursorCircle) return;

            // GPU Hardware Translate (0ms layout reflow, sub-millisecond composite)
            const targetX = this.mouseX - 24;
            const targetY = this.mouseY - 24;
            this.cursorCircle.style.setProperty('--x', `${targetX}px`);
            this.cursorCircle.style.setProperty('--y', `${targetY}px`);
            this.cursorCircle.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

            // Sample color at exact center point
            const color = this.getColorAtPosition(this.mouseX, this.mouseY);
            if (color && color.hex) {
                if (this.centerPoint) this.centerPoint.style.backgroundColor = color.hex;
                if (this.previewSwatch) this.previewSwatch.style.backgroundColor = color.hex;
                if (this.previewHex) this.previewHex.textContent = color.hex.toUpperCase();
                if (this.previewRgb) this.previewRgb.textContent = color.rgb;
            }
        }

        async handleColorClick(e) {
            if (!this.colorPickerActive) return;

            e.preventDefault();
            e.stopPropagation();

            const color = this.getColorAtPosition(e.clientX, e.clientY);

            // Tactile selection flash
            this.cursorCircle.classList.remove('flash');
            void this.cursorCircle.offsetWidth;
            this.cursorCircle.classList.add('flash');

            // Instant clipboard copy
            await this.copyText(color.hex);

            // Save to history storage
            await this.saveColor(color);

            // Confirmation HUD toast
            this.showHudToast(`Copied ${color.hex.toUpperCase()} to clipboard`, `${color.rgb} • ${color.hsl}`, color.hex);

            // Deactivate
            this.toggleColorPicker(false);
        }

        /* -------------------------------------------------------------------------- */
        /* Typography Inspector                                                       */
        /* -------------------------------------------------------------------------- */

        toggleTypographyPicker(active) {
            this.typographyPickerActive = active;
            if (active) {
                if (this.colorPickerActive) this.toggleColorPicker(false);
                this.bindTypoListeners();
            } else {
                this.clearTypoHover();
                this.unbindTypoListeners();
                if (this.typoTooltip) this.typoTooltip.style.display = 'none';
            }
        }

        createTypoTooltip() {
            if (document.getElementById('picky-typo-tooltip')) return;

            this.typoTooltip = document.createElement('div');
            this.typoTooltip.id = 'picky-typo-tooltip';
            this.typoTooltip.innerHTML = `
                <div class="picky-tooltip-title" id="picky-tooltip-title">Font</div>
                <div class="picky-tooltip-meta" id="picky-tooltip-meta">Specs</div>
            `;
            document.documentElement.appendChild(this.typoTooltip);
        }

        bindTypoListeners() {
            this.typoMoveHandler = (e) => this.handleTypoMouseMove(e);
            this.typoClickHandler = (e) => this.handleTypoClick(e);

            window.addEventListener('mousemove', this.typoMoveHandler, { passive: true, capture: true });
            window.addEventListener('click', this.typoClickHandler, { capture: true });
        }

        unbindTypoListeners() {
            if (this.typoMoveHandler) {
                window.removeEventListener('mousemove', this.typoMoveHandler, { passive: true, capture: true });
            }
            if (this.typoClickHandler) {
                window.removeEventListener('click', this.typoClickHandler, { capture: true });
            }
        }

        handleTypoMouseMove(e) {
            if (!this.typographyPickerActive) return;

            const target = this.findTextElement(e.target);
            if (!target) {
                this.clearTypoHover();
                if (this.typoTooltip) this.typoTooltip.style.display = 'none';
                return;
            }

            if (this.hoveredElement !== target) {
                this.clearTypoHover();
                this.hoveredElement = target;
                target.classList.add('picky-typo-highlight');
            }

            if (this.typoTooltip) {
                const styles = window.getComputedStyle(target);
                const primaryFont = styles.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
                const titleEl = this.typoTooltip.querySelector('#picky-tooltip-title');
                const metaEl = this.typoTooltip.querySelector('#picky-tooltip-meta');

                titleEl.textContent = primaryFont;
                metaEl.textContent = `${styles.fontSize} • ${styles.fontWeight} • Line ${styles.lineHeight}`;

                const tooltipX = Math.min(window.innerWidth - 290, e.clientX + 16);
                const tooltipY = Math.max(10, e.clientY - 48);

                this.typoTooltip.style.display = 'block';
                this.typoTooltip.style.transform = `translate3d(${tooltipX}px, ${tooltipY}px, 0)`;
                this.typoTooltip.style.top = '0px';
                this.typoTooltip.style.left = '0px';
            }
        }

        async handleTypoClick(e) {
            if (!this.typographyPickerActive) return;

            e.preventDefault();
            e.stopPropagation();

            const target = this.findTextElement(e.target) || e.target;
            const typography = this.extractTypography(target);

            const primaryFont = typography.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
            const cssSnippet = `font-family: ${typography.fontFamily};\nfont-size: ${typography.fontSize};\nfont-weight: ${typography.fontWeight};\nline-height: ${typography.lineHeight};\ncolor: ${typography.color};`;

            await this.copyText(cssSnippet);
            await this.saveTypography(typography);

            this.showHudToast(`Copied ${primaryFont} typography CSS`, `${typography.fontSize} • Weight ${typography.fontWeight} • Line ${typography.lineHeight}`, typography.color);

            this.toggleTypographyPicker(false);
        }

        clearTypoHover() {
            if (this.hoveredElement) {
                this.hoveredElement.classList.remove('picky-typo-highlight');
                this.hoveredElement = null;
            }
        }

        findTextElement(element) {
            if (!element || element === document.body || element === document.documentElement) return null;
            if (element.id && element.id.startsWith('picky-')) return null;

            if (this.hasDirectText(element)) return element;

            let parent = element.parentElement;
            while (parent && parent !== document.body) {
                if (this.hasDirectText(parent)) return parent;
                parent = parent.parentElement;
            }

            return element.textContent && element.textContent.trim() ? element : null;
        }

        hasDirectText(element) {
            for (const node of element.childNodes) {
                if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                    return true;
                }
            }
            return false;
        }

        /* -------------------------------------------------------------------------- */
        /* HUD Toast UI                                                               */
        /* -------------------------------------------------------------------------- */

        createHudToast() {
            if (document.getElementById('picky-hud-toast')) return;

            this.hudToast = document.createElement('div');
            this.hudToast.id = 'picky-hud-toast';
            this.hudToast.innerHTML = `
                <div class="picky-hud-swatch" id="picky-hud-swatch" style="display: none;"></div>
                <div class="picky-hud-body">
                    <div class="picky-hud-title" id="picky-hud-title">Notification</div>
                    <div class="picky-hud-desc" id="picky-hud-desc"></div>
                </div>
                <button type="button" class="picky-hud-close" id="picky-hud-close" aria-label="Close">✕</button>
            `;
            document.documentElement.appendChild(this.hudToast);

            this.hudToast.querySelector('#picky-hud-close').addEventListener('click', () => {
                this.hudToast.classList.remove('show');
            });
        }

        showHudToast(title, desc, colorHex) {
            if (!this.hudToast) return;

            const titleEl = this.hudToast.querySelector('#picky-hud-title');
            const descEl = this.hudToast.querySelector('#picky-hud-desc');
            const swatchEl = this.hudToast.querySelector('#picky-hud-swatch');

            titleEl.textContent = title;
            descEl.textContent = desc || '';

            if (colorHex) {
                swatchEl.style.display = 'block';
                swatchEl.style.backgroundColor = colorHex;
            } else {
                swatchEl.style.display = 'none';
            }

            this.hudToast.classList.add('show');

            if (this.hudTimer) clearTimeout(this.hudTimer);
            this.hudTimer = setTimeout(() => {
                this.hudToast.classList.remove('show');
            }, 3000);
        }

        /* -------------------------------------------------------------------------- */
        /* True Pixel & DOM Color Sampling                                            */
        /* -------------------------------------------------------------------------- */

        getColorAtPosition(x, y) {
            // 1. Primary: Instant Screen Pixel Sampling from Viewport Snapshot
            if (this.captureCtx && this.captureCanvas) {
                try {
                    const sx = Math.round(x * this.dpr);
                    const sy = Math.round(y * this.dpr);
                    if (sx >= 0 && sx < this.captureCanvas.width && sy >= 0 && sy < this.captureCanvas.height) {
                        const px = this.captureCtx.getImageData(sx, sy, 1, 1).data;
                        if (px[3] > 0) {
                            return this.rgbaToColor(px[0], px[1], px[2], px[3] / 255);
                        }
                    }
                } catch (err) {
                    console.warn('Picky: Viewport pixel buffer read fallback');
                }
            }

            // 2. Secondary: DOM Sampling Fallback
            return this.getColorFromDOM(x, y);
        }

        getColorFromDOM(x, y) {
            try {
                if (this.cursorCircle) this.cursorCircle.style.display = 'none';
                const element = document.elementFromPoint(x, y);
                if (this.cursorCircle && this.colorPickerActive) this.cursorCircle.style.display = 'block';

                if (element) {
                    // Canvas sampling
                    if (element instanceof HTMLCanvasElement) {
                        try {
                            const rect = element.getBoundingClientRect();
                            const scaleX = element.width / rect.width;
                            const scaleY = element.height / rect.height;
                            const ctx = element.getContext('2d');
                            if (ctx) {
                                const px = ctx.getImageData((x - rect.left) * scaleX, (y - rect.top) * scaleY, 1, 1).data;
                                return this.rgbaToColor(px[0], px[1], px[2], px[3] / 255);
                            }
                        } catch (e) {}
                    }

                    const styles = window.getComputedStyle(element);

                    // SVG Fill / Stroke
                    if (element instanceof SVGElement || element.closest('svg')) {
                        if (styles.fill && styles.fill !== 'none' && styles.fill !== 'transparent') {
                            return this.convertColor(styles.fill);
                        }
                        if (styles.stroke && styles.stroke !== 'none' && styles.stroke !== 'transparent') {
                            return this.convertColor(styles.stroke);
                        }
                    }

                    // Element Background Color
                    if (styles.backgroundColor && styles.backgroundColor !== 'rgba(0, 0, 0, 0)' && styles.backgroundColor !== 'transparent') {
                        return this.convertColor(styles.backgroundColor);
                    }

                    // CSS Gradient
                    if (styles.backgroundImage && styles.backgroundImage.includes('gradient')) {
                        const match = styles.backgroundImage.match(/(rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}|hsl[a]?\([^)]+\))/);
                        if (match) return this.convertColor(match[1]);
                    }

                    // Leaf Text Element Color
                    const isTextTag = /^(SPAN|A|P|H[1-6]|LABEL|STRONG|EM|B|I|CODE|SMALL)$/i.test(element.tagName);
                    if (isTextTag && styles.color) {
                        return this.convertColor(styles.color);
                    }

                    // Traverse Parents for Background
                    let parent = element.parentElement;
                    while (parent && parent !== document.documentElement) {
                        const pStyles = window.getComputedStyle(parent);
                        if (pStyles.backgroundColor && pStyles.backgroundColor !== 'rgba(0, 0, 0, 0)' && pStyles.backgroundColor !== 'transparent') {
                            return this.convertColor(pStyles.backgroundColor);
                        }
                        parent = parent.parentElement;
                    }
                }
            } catch (err) {
                console.warn('Picky: DOM sampling fallback:', err);
            }

            return { hex: '#000000', rgb: 'rgb(0, 0, 0)', hsl: 'hsl(0, 0%, 0%)' };
        }

        rgbaToColor(r, g, b, a = 1) {
            r = Math.min(255, Math.max(0, Math.round(r)));
            g = Math.min(255, Math.max(0, Math.round(g)));
            b = Math.min(255, Math.max(0, Math.round(b)));
            const hex = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
            const rgb = `rgb(${r}, ${g}, ${b})`;
            const hsl = this.rgbToHsl(r, g, b);
            return { hex, rgb, hsl };
        }

        convertColor(colorStr) {
            const dummy = document.createElement('div');
            dummy.style.color = colorStr;
            document.documentElement.appendChild(dummy);
            const computed = window.getComputedStyle(dummy).color;
            document.documentElement.removeChild(dummy);

            const match = computed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (!match) {
                return { hex: '#000000', rgb: 'rgb(0, 0, 0)', hsl: 'hsl(0, 0%, 0%)' };
            }

            const r = parseInt(match[1], 10);
            const g = parseInt(match[2], 10);
            const b = parseInt(match[3], 10);
            const a = match[4] ? parseFloat(match[4]) : 1;

            return this.rgbaToColor(r, g, b, a);
        }

        rgbToHsl(r, g, b) {
            r /= 255; g /= 255; b /= 255;
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;

            if (max === min) {
                h = s = 0;
            } else {
                const d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                    case g: h = ((b - r) / d + 2) / 6; break;
                    case b: h = ((r - g) / d + 4) / 6; break;
                }
            }
            return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
        }

        extractTypography(element) {
            const styles = window.getComputedStyle(element);
            const colorData = this.convertColor(styles.color);

            return {
                fontFamily: styles.fontFamily || 'sans-serif',
                fontSize: styles.fontSize || '16px',
                fontWeight: styles.fontWeight || '400',
                lineHeight: styles.lineHeight || 'normal',
                letterSpacing: styles.letterSpacing || 'normal',
                textTransform: styles.textTransform || 'none',
                color: colorData.hex,
                timestamp: Date.now()
            };
        }

        async copyText(text) {
            try {
                await navigator.clipboard.writeText(text);
            } catch (e) {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.documentElement.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.documentElement.removeChild(textarea);
            }
        }

        async saveColor(colorData) {
            if (!chrome.storage || !chrome.storage.local) return;
            try {
                const data = await chrome.storage.local.get(['colorHistory']);
                const history = data.colorHistory || [];
                const filtered = history.filter(item => item.hex.toLowerCase() !== colorData.hex.toLowerCase());
                const updated = [{ ...colorData, timestamp: Date.now() }, ...filtered].slice(0, 36);

                await chrome.storage.local.set({
                    colorHistory: updated,
                    latestPick: { type: 'color', data: colorData }
                });
            } catch (err) {
                console.warn('Picky: Error saving color history:', err);
            }
        }

        async saveTypography(typoData) {
            if (!chrome.storage || !chrome.storage.local) return;
            try {
                const data = await chrome.storage.local.get(['typographyHistory']);
                const history = data.typographyHistory || [];
                const filtered = history.filter(item => item.fontFamily !== typoData.fontFamily || item.fontSize !== typoData.fontSize);
                const updated = [typoData, ...filtered].slice(0, 20);

                await chrome.storage.local.set({
                    typographyHistory: updated,
                    latestPick: { type: 'typography', data: typoData }
                });
            } catch (err) {
                console.warn('Picky: Error saving typography history:', err);
            }
        }

        deactivateAll() {
            if (this.colorPickerActive) this.toggleColorPicker(false);
            if (this.typographyPickerActive) this.toggleTypographyPicker(false);
        }
    }

    new PickyContentScript();
})();
