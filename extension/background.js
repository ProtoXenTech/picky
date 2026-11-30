/**
 * Picky - Background Service Worker
 * Handles lifecycle, keyboard shortcuts, viewport captures, and injection relay.
 */

chrome.runtime.onInstalled.addListener(async (details) => {
    console.log('Picky extension installed successfully:', details.reason);

    // Initialize local storage defaults if not already present
    if (chrome.storage && chrome.storage.local) {
        const existing = await chrome.storage.local.get(['colorHistory', 'typographyHistory']);
        if (!existing.colorHistory) {
            await chrome.storage.local.set({ colorHistory: [] });
        }
        if (!existing.typographyHistory) {
            await chrome.storage.local.set({ typographyHistory: [] });
        }
    }
});

// Handle viewport capture requests from content script for true pixel-accurate color sampling
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'captureTab') {
        const windowId = sender.tab ? sender.tab.windowId : undefined;
        chrome.tabs.captureVisibleTab(windowId, { format: 'png' }, (dataUrl) => {
            if (chrome.runtime.lastError) {
                sendResponse({ error: chrome.runtime.lastError.message });
            } else {
                sendResponse({ dataUrl });
            }
        });
        return true; // Keep message channel open for async response
    }
});

// Handle keyboard shortcuts defined in manifest.json commands
chrome.commands.onCommand.addListener(async (command) => {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab || !tab.id) return;

        // Skip restricted internal URLs
        if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://') || tab.url.startsWith('view-source:'))) {
            return;
        }

        let action = null;
        if (command === 'pick-color') {
            action = 'toggleColorPicker';
        } else if (command === 'inspect-typography') {
            action = 'toggleTypographyPicker';
        }

        if (action) {
            try {
                await chrome.tabs.sendMessage(tab.id, { action, active: true });
            } catch (err) {
                // Content script not ready; inject dynamically
                await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content.css'] });
                await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
                await chrome.tabs.sendMessage(tab.id, { action, active: true });
            }
        }
    } catch (error) {
        console.error('Picky command error:', error);
    }
});
