// Content script for Prompt Perfect Chrome Extension
// Injects an "Enhance" button into LLM chat interfaces

(function() {
    'use strict';
    
    // Configuration for different LLM platforms
    const PLATFORM_CONFIG = {
        'chat.openai.com': {
            inputSelectors: [
                'textarea[aria-label*="message"]',
                'textarea[placeholder*="message"]',
                'textarea[data-testid*="textbox"]',
                'div[contenteditable="true"][role="textbox"]'
            ],
            sendButtonSelectors: [
                'button[data-testid*="send"]',
                'button[aria-label*="send"]',
                'button[title*="Send"]',
                'button:has(svg[data-icon="send"])',
                'button:has(svg[data-icon="arrow-up"])'
            ],
            containerSelectors: [
                'form[role="search"]',
                'div[data-testid*="conversation"]',
                'div[class*="composer"]',
                'div[class*="input"]'
            ]
        },
        'gemini.google.com': {
            inputSelectors: [
                'textarea[aria-label*="message"]',
                'textarea[placeholder*="message"]',
                'div[contenteditable="true"][role="textbox"]',
                'textarea[data-testid*="input"]'
            ],
            sendButtonSelectors: [
                'button[aria-label*="send"]',
                'button[title*="Send"]',
                'button[data-testid*="send"]',
                'button:has(svg[data-icon="send"])'
            ],
            containerSelectors: [
                'div[class*="input"]',
                'div[class*="composer"]',
                'form[role="search"]'
            ]
        },
        'claude.ai': {
            inputSelectors: [
                'div[contenteditable="true"]',
                'textarea[placeholder*="message"]',
                'textarea[aria-label*="message"]',
                'div[role="textbox"]',
                'div[data-testid*="input"]',
                'div[class*="input"]'
            ],
            sendButtonSelectors: [
                'button[aria-label="Send message"]',
                'button[aria-label*="send"]',
                'button[title*="Send"]',
                'button[data-testid*="send"]',
                'button:has(svg[data-icon="send"])',
                'button:has(svg[data-icon="arrow-up"])',
                'button[class*="send"]',
                'button[class*="submit"]',
                'button[type="submit"]',
                'button.inline-flex.items-center.justify-center',
                'button[class*="bg-accent-main"]'
            ],
            containerSelectors: [
                'div[class*="input"]',
                'div[class*="composer"]',
                'div[class*="message"]',
                'form[role="search"]',
                'div[class*="chat"]',
                'div[class*="conversation"]',
                'div[data-state="closed"]',
                'div[style*="opacity"]'
            ]
        }
    };
    
    // Track if button has been added to avoid duplicates
    const addedButtons = new WeakSet();
    
    // Get current platform configuration
    function getPlatformConfig() {
        const hostname = window.location.hostname;
        return PLATFORM_CONFIG[hostname] || PLATFORM_CONFIG['chat.openai.com']; // fallback to ChatGPT
    }
    
    // Find element using multiple selectors
    function findElement(selectors) {
        for (const selector of selectors) {
            try {
                const element = document.querySelector(selector);
                if (element) return element;
            } catch (e) {
                // Invalid selector, continue to next
                continue;
            }
        }
        return null;
    }
    
    // Fallback method to find elements by common patterns
    function findElementByPattern(type) {
        if (type === 'input') {
            // Look for common input patterns
            const patterns = [
                'div[contenteditable="true"]',
                'textarea',
                'input[type="text"]',
                'div[role="textbox"]',
                '[data-testid*="input"]',
                '[class*="input"]',
                '[class*="message"]',
                '[class*="composer"]'
            ];
            return findElement(patterns);
        } else if (type === 'sendButton') {
            // Look for common send button patterns
            const patterns = [
                'button[aria-label="Send message"]',
                'button[type="submit"]',
                'button:has(svg)',
                'button[class*="send"]',
                'button[class*="submit"]',
                'button[aria-label*="send"]',
                'button[title*="send"]',
                'button[data-testid*="send"]',
                'button:last-child',
                'button[class*="primary"]',
                'button[class*="bg-accent-main"]',
                'button.inline-flex.items-center.justify-center'
            ];
            return findElement(patterns);
        }
        return null;
    }
    
    // Extract styles from native send button
    function extractNativeButtonStyles(sendButton) {
        const computedStyle = window.getComputedStyle(sendButton);
        
        return {
            backgroundColor: computedStyle.backgroundColor,
            color: computedStyle.color,
            border: computedStyle.border,
            borderRadius: computedStyle.borderRadius,
            fontSize: computedStyle.fontSize,
            fontWeight: computedStyle.fontWeight,
            padding: computedStyle.padding,
            fontFamily: computedStyle.fontFamily,
            boxShadow: computedStyle.boxShadow,
            borderColor: computedStyle.borderColor,
            borderWidth: computedStyle.borderWidth,
            borderStyle: computedStyle.borderStyle
        };
    }
    
    // Create the enhance button with dynamic theming
    function createEnhanceButton(sendButton) {
        const button = document.createElement('button');
        button.textContent = '✨ Enhance';
        button.type = 'button';
        button.id = 'prompt-perfect-enhance-btn';
        
        // Extract native button styles
        const nativeStyles = sendButton ? extractNativeButtonStyles(sendButton) : {};
        
        // Apply dynamic theming based on native button
        const baseStyles = {
            backgroundColor: nativeStyles.backgroundColor || '#10a37f',
            color: nativeStyles.color || 'white',
            border: nativeStyles.border || 'none',
            borderRadius: nativeStyles.borderRadius || '8px',
            fontSize: nativeStyles.fontSize || '14px',
            fontWeight: nativeStyles.fontWeight || '500',
            padding: nativeStyles.padding || '8px 16px',
            fontFamily: nativeStyles.fontFamily || 'inherit',
            boxShadow: nativeStyles.boxShadow || '0 2px 4px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            marginLeft: '8px',
            position: 'relative',
            overflow: 'hidden'
        };
        
        // Apply styles
        Object.assign(button.style, baseStyles);
        
        // Add platform-specific adjustments
        const hostname = window.location.hostname;
        if (hostname.includes('openai.com')) {
            // ChatGPT styling
            button.style.backgroundColor = '#10a37f';
            button.style.color = 'white';
        } else if (hostname.includes('gemini.google.com')) {
            // Gemini styling
            button.style.backgroundColor = '#4285f4';
            button.style.color = 'white';
        } else if (hostname.includes('claude.ai')) {
            // Claude styling
            button.style.backgroundColor = '#d97706';
            button.style.color = 'white';
        }
        
        // Add hover effects
        button.addEventListener('mouseenter', () => {
            if (!button.disabled) {
                button.style.transform = 'translateY(-1px)';
                button.style.filter = 'brightness(1.1)';
                button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            }
        });
        
        button.addEventListener('mouseleave', () => {
            if (!button.disabled) {
                button.style.transform = 'translateY(0)';
                button.style.filter = 'brightness(1)';
                button.style.boxShadow = baseStyles.boxShadow;
            }
        });
        
        // Add click handler
        button.addEventListener('click', handleEnhanceClick);
        
        return button;
    }
    
    // Get platform name based on current URL
    function getPlatformName() {
        const hostname = window.location.hostname;
        if (hostname.includes('openai.com')) return 'ChatGPT';
        if (hostname.includes('gemini.google.com')) return 'Gemini';
        if (hostname.includes('claude.ai')) return 'Claude';
        return 'Unknown';
    }
    
    // Add pulsing animation to button
    function addPulsingAnimation(button) {
        button.style.animation = 'pulse 1.5s ease-in-out infinite';
        
        // Add CSS animation if not already added
        if (!document.getElementById('prompt-perfect-styles')) {
            const style = document.createElement('style');
            style.id = 'prompt-perfect-styles';
            style.textContent = `
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.8; }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-2px); }
                    75% { transform: translateX(2px); }
                }
                .prompt-perfect-error {
                    animation: shake 0.5s ease-in-out;
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // Remove pulsing animation from button
    function removePulsingAnimation(button) {
        button.style.animation = '';
    }
    
    // Show error state with visual feedback
    function showErrorState(button, originalText, originalBackground) {
        button.textContent = '❌ Error';
        button.style.backgroundColor = '#ef4444';
        button.style.color = 'white';
        button.classList.add('prompt-perfect-error');
        
        // Remove error class after animation
        setTimeout(() => {
            button.classList.remove('prompt-perfect-error');
        }, 500);
        
        // Reset button after 2 seconds
        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = originalBackground;
            button.disabled = false;
            button.style.opacity = '1';
        }, 2000);
    }
    
    // Handle enhance button click
    async function handleEnhanceClick(event) {
        event.preventDefault();
        event.stopPropagation();
        
        const config = getPlatformConfig();
        const inputElement = findElement(config.inputSelectors);
        
        if (!inputElement) {
            console.warn('Prompt Perfect: Could not find input element');
            alert('Error: Could not find the text input area. Please try again.');
            return;
        }
        
        // Get current text
        let currentText = '';
        if (inputElement.tagName === 'TEXTAREA') {
            currentText = inputElement.value;
        } else if (inputElement.contentEditable === 'true') {
            currentText = inputElement.textContent || inputElement.innerText;
        }
        
        if (!currentText.trim()) {
            alert('Please enter some text to enhance!');
            return;
        }
        
        // Get platform name
        const platform = getPlatformName();
        
        // Show loading state with pulsing animation
        const button = event.target;
        const originalText = button.textContent;
        const originalBackground = button.style.backgroundColor;
        
        button.textContent = '⏳ Enhancing...';
        button.disabled = true;
        button.style.opacity = '0.8';
        
        // Add pulsing animation
        addPulsingAnimation(button);
        
        try {
            console.log('Prompt Perfect: Sending enhancement request...', {
                platform,
                prompt: currentText.substring(0, 100) + '...'
            });
            
            // Make API request to backend
            const response = await fetch('https://prompt-perfect-backend.vercel.app/api/enhance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    platform: platform,
                    prompt: currentText
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.enhancedPrompt) {
                // Replace the text in the input
                if (inputElement.tagName === 'TEXTAREA') {
                    inputElement.value = data.enhancedPrompt;
                } else if (inputElement.contentEditable === 'true') {
                    inputElement.textContent = data.enhancedPrompt;
                }
                
                // Trigger input event to notify the page of the change
                inputElement.dispatchEvent(new Event('input', { bubbles: true }));
                inputElement.dispatchEvent(new Event('change', { bubbles: true }));
                
                console.log('Prompt Perfect: Enhancement successful!');
                
                // Remove pulsing animation
                removePulsingAnimation(button);
                
                // Show success feedback
                button.textContent = '✅ Enhanced!';
                button.style.backgroundColor = '#10b981';
                button.style.color = 'white';
                
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.backgroundColor = originalBackground;
                    button.disabled = false;
                    button.style.opacity = '1';
                }, 2000);
                
            } else {
                throw new Error('No enhanced prompt received from server');
            }
            
        } catch (error) {
            console.error('Prompt Perfect: Enhancement failed:', error);
            
            // Remove pulsing animation
            removePulsingAnimation(button);
            
            // Show error state with visual feedback
            showErrorState(button, originalText, originalBackground);
        }
    }
    
    // Inject the enhance button
    function injectEnhanceButton() {
        const config = getPlatformConfig();
        
        // Find the input area and send button
        let inputElement = findElement(config.inputSelectors);
        let sendButton = findElement(config.sendButtonSelectors);
        
        // If primary selectors fail, try fallback patterns
        if (!inputElement) {
            inputElement = findElementByPattern('input');
            console.log('Prompt Perfect: Using fallback input selector');
        }
        if (!sendButton) {
            sendButton = findElementByPattern('sendButton');
            console.log('Prompt Perfect: Using fallback send button selector');
        }
        
        // Debug logging
        console.log('Prompt Perfect: Debug info', {
            hostname: window.location.hostname,
            inputElement: inputElement,
            sendButton: sendButton,
            inputSelectors: config.inputSelectors,
            sendButtonSelectors: config.sendButtonSelectors
        });
        
        if (!inputElement || !sendButton) {
            console.log('Prompt Perfect: Elements not found', {
                inputFound: !!inputElement,
                sendButtonFound: !!sendButton
            });
            return false; // Elements not found yet
        }
        
        // Check if button already exists
        if (document.getElementById('prompt-perfect-enhance-btn')) {
            return true; // Button already exists
        }
        
        // Find the container to insert the button
        let container = sendButton.parentElement;
        
        // Look for a better container if available
        for (const containerSelector of config.containerSelectors) {
            const foundContainer = document.querySelector(containerSelector);
            if (foundContainer && foundContainer.contains(sendButton)) {
                container = foundContainer;
                break;
            }
        }
        
        if (!container) {
            return false; // No suitable container found
        }
        
        // Create and inject the button
        const enhanceButton = createEnhanceButton(sendButton);
        
        // For Claude.ai, try to insert in the same container as the send button
        if (window.location.hostname.includes('claude.ai')) {
            // Try to insert next to the send button's parent container
            const sendButtonContainer = sendButton.closest('div[data-state="closed"]') || sendButton.parentElement;
            if (sendButtonContainer && sendButtonContainer.parentElement) {
                sendButtonContainer.parentElement.insertBefore(enhanceButton, sendButtonContainer.nextSibling);
            } else {
                container.appendChild(enhanceButton);
            }
        } else {
            // Default insertion logic for other platforms
            if (sendButton.nextSibling) {
                container.insertBefore(enhanceButton, sendButton.nextSibling);
            } else {
                container.appendChild(enhanceButton);
            }
        }
        
        console.log('Prompt Perfect: Enhance button injected successfully');
        return true;
    }
    
    // Main function to attempt injection
    function attemptInjection() {
        try {
            return injectEnhanceButton();
        } catch (error) {
            console.error('Prompt Perfect: Error during injection:', error);
            return false;
        }
    }
    
    // Set up mutation observer for dynamic content
    function setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            let shouldCheck = false;
            
            mutations.forEach((mutation) => {
                // Check if new nodes were added
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    shouldCheck = true;
                }
                // Check if attributes changed (might indicate new input areas)
                if (mutation.type === 'attributes' && 
                    (mutation.attributeName === 'class' || 
                     mutation.attributeName === 'data-testid' ||
                     mutation.attributeName === 'aria-label')) {
                    shouldCheck = true;
                }
            });
            
            if (shouldCheck) {
                // Debounce the check
                clearTimeout(window.promptPerfectTimeout);
                window.promptPerfectTimeout = setTimeout(attemptInjection, 100);
            }
        });
        
        // Start observing
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'data-testid', 'aria-label']
        });
        
        return observer;
    }
    
    // Initialize the content script
    function init() {
        console.log('Prompt Perfect: Content script loaded');
        console.log('Prompt Perfect: Current URL:', window.location.href);
        console.log('Prompt Perfect: Hostname:', window.location.hostname);
        
        // Try immediate injection
        console.log('Prompt Perfect: Attempting immediate injection...');
        if (attemptInjection()) {
            console.log('Prompt Perfect: Button injected immediately');
        } else {
            console.log('Prompt Perfect: Immediate injection failed, will retry...');
        }
        
        // Set up periodic checking as fallback
        let attempts = 0;
        const intervalId = setInterval(() => {
            attempts++;
            console.log(`Prompt Perfect: Attempt ${attempts} - trying injection...`);
            if (attemptInjection()) {
                console.log('Prompt Perfect: Button injected successfully!');
                clearInterval(intervalId);
            } else if (attempts >= 30) {
                console.log('Prompt Perfect: Max attempts reached, stopping...');
                clearInterval(intervalId);
            }
        }, 1000);
        
        // Set up mutation observer for dynamic content
        setupMutationObserver();
    }
    
    // Manual test function for debugging
    window.testPromptPerfect = function() {
        console.log('=== Prompt Perfect Manual Test ===');
        console.log('Hostname:', window.location.hostname);
        
        const config = getPlatformConfig();
        console.log('Platform config:', config);
        
        // Test input element detection
        const inputElement = findElement(config.inputSelectors);
        console.log('Input element found:', inputElement);
        if (!inputElement) {
            const fallbackInput = findElementByPattern('input');
            console.log('Fallback input element:', fallbackInput);
        }
        
        // Test send button detection
        const sendButton = findElement(config.sendButtonSelectors);
        console.log('Send button found:', sendButton);
        if (!sendButton) {
            const fallbackButton = findElementByPattern('sendButton');
            console.log('Fallback send button:', fallbackButton);
        }
        
        // Test all buttons on page
        const allButtons = document.querySelectorAll('button');
        console.log('All buttons on page:', allButtons);
        
        // Test specific Claude selectors
        const claudeButton = document.querySelector('button[aria-label="Send message"]');
        console.log('Claude send button (exact):', claudeButton);
        
        const claudeButton2 = document.querySelector('button.inline-flex.items-center.justify-center');
        console.log('Claude send button (class):', claudeButton2);
        
        // Try manual injection
        console.log('Attempting manual injection...');
        const result = attemptInjection();
        console.log('Manual injection result:', result);
        
        console.log('=== End Test ===');
    };
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
