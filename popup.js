// Popup script for Prompt Perfect Chrome Extension
// Handles settings management and Chrome storage

(function() {
    'use strict';
    
    // DOM elements
    const apiKeyInput = document.getElementById('api-key');
    const enhancementLevelSelect = document.getElementById('enhancement-level');
    const autoEnhanceCheckbox = document.getElementById('auto-enhance');
    const saveButton = document.getElementById('save-btn');
    const statusMessage = document.getElementById('status-message');
    
    // Default settings
    const DEFAULT_SETTINGS = {
        apiKey: '',
        enhancementLevel: 'basic',
        autoEnhance: false
    };
    
    // Initialize popup
    function init() {
        console.log('Prompt Perfect: Popup initialized');
        
        // Load saved settings
        loadSettings();
        
        // Add event listeners
        saveButton.addEventListener('click', handleSave);
        
        // Add input validation
        apiKeyInput.addEventListener('input', validateApiKey);
        
        // Add keyboard shortcuts
        document.addEventListener('keydown', handleKeyboard);
    }
    
    // Load settings from Chrome storage
    async function loadSettings() {
        try {
            const result = await chrome.storage.sync.get(DEFAULT_SETTINGS);
            
            // Populate form fields
            apiKeyInput.value = result.apiKey || '';
            enhancementLevelSelect.value = result.enhancementLevel || 'basic';
            autoEnhanceCheckbox.checked = result.autoEnhance || false;
            
            console.log('Prompt Perfect: Settings loaded', result);
            
        } catch (error) {
            console.error('Prompt Perfect: Error loading settings:', error);
            showStatus('Error loading settings', 'error');
        }
    }
    
    // Save settings to Chrome storage
    async function handleSave() {
        const buttonText = saveButton.querySelector('.button-text');
        const buttonIcon = saveButton.querySelector('.button-icon');
        
        // Show loading state
        saveButton.disabled = true;
        saveButton.classList.add('loading');
        buttonText.textContent = 'Saving...';
        buttonIcon.textContent = '⏳';
        
        try {
            // Validate inputs
            if (!validateInputs()) {
                return;
            }
            
            // Prepare settings object
            const settings = {
                apiKey: apiKeyInput.value.trim(),
                enhancementLevel: enhancementLevelSelect.value,
                autoEnhance: autoEnhanceCheckbox.checked,
                lastUpdated: Date.now()
            };
            
            // Save to Chrome storage
            await chrome.storage.sync.set(settings);
            
            console.log('Prompt Perfect: Settings saved', settings);
            
            // Show success message
            showStatus('Settings saved successfully!', 'success');
            
            // Reset button after delay
            setTimeout(() => {
                resetButton();
            }, 2000);
            
        } catch (error) {
            console.error('Prompt Perfect: Error saving settings:', error);
            showStatus('Error saving settings. Please try again.', 'error');
            resetButton();
        }
    }
    
    // Validate form inputs
    function validateInputs() {
        const apiKey = apiKeyInput.value.trim();
        
        // API key validation (if provided)
        if (apiKey && apiKey.length < 10) {
            showStatus('API key must be at least 10 characters long', 'error');
            apiKeyInput.focus();
            return false;
        }
        
        return true;
    }
    
    // Validate API key input
    function validateApiKey() {
        const apiKey = apiKeyInput.value.trim();
        
        // Remove error styling if valid
        if (apiKey.length >= 10 || apiKey.length === 0) {
            apiKeyInput.style.borderColor = '#e2e8f0';
        } else {
            apiKeyInput.style.borderColor = '#e53e3e';
        }
    }
    
    // Reset button to normal state
    function resetButton() {
        saveButton.disabled = false;
        saveButton.classList.remove('loading');
        
        const buttonText = saveButton.querySelector('.button-text');
        const buttonIcon = saveButton.querySelector('.button-icon');
        
        buttonText.textContent = 'Save Settings';
        buttonIcon.textContent = '💾';
    }
    
    // Show status message
    function showStatus(message, type = 'success') {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type} show`;
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            statusMessage.classList.remove('show');
        }, 3000);
    }
    
    // Handle keyboard shortcuts
    function handleKeyboard(event) {
        // Ctrl/Cmd + S to save
        if ((event.ctrlKey || event.metaKey) && event.key === 's') {
            event.preventDefault();
            handleSave();
        }
        
        // Escape to close popup
        if (event.key === 'Escape') {
            window.close();
        }
    }
    
    // Export settings for content script (if needed)
    window.getSettings = async function() {
        try {
            const result = await chrome.storage.sync.get(DEFAULT_SETTINGS);
            return result;
        } catch (error) {
            console.error('Prompt Perfect: Error getting settings:', error);
            return DEFAULT_SETTINGS;
        }
    };
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
