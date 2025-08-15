// Enhanced Gmail integration with better selectors and error handling

class GmailAIAssistant {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    init() {
        if (this.isInitialized) return;
        
        // Wait for Gmail to load completely
        this.waitForGmailLoad().then(() => {
            console.log('Gmail loaded, initializing AI assistant...');
            this.addAIReplyButton();
            this.observeGmailChanges();
            this.isInitialized = true;
        });
    }

    waitForGmailLoad() {
        return new Promise((resolve) => {
            const checkGmail = () => {
                // Check if Gmail's main interface is loaded
                const mainArea = document.querySelector('div[role="main"]');
                const gmailContainer = document.querySelector('.nH');
                
                if (mainArea && gmailContainer) {
                    console.log('Gmail interface detected');
                    resolve();
                } else {
                    setTimeout(checkGmail, 1000);
                }
            };
            checkGmail();
        });
    }

    observeGmailChanges() {
        // Observer for Gmail's dynamic content changes
        const observer = new MutationObserver((mutations) => {
            let shouldAddButton = false;
            
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length > 0) {
                    // Check if new email content was added
                    for (let node of mutation.addedNodes) {
                        if (node.nodeType === 1 && 
                            (node.matches && (node.matches('.nH') || node.matches('[role="main"]')) || 
                             node.querySelector && (node.querySelector('.nH') || node.querySelector('[role="main"]')))) {
                            shouldAddButton = true;
                            break;
                        }
                    }
                }
            });
            
            if (shouldAddButton) {
                setTimeout(() => this.addAIReplyButton(), 1000);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    getEmailBody() {
        // Wait a bit for email to fully load
        const selectors = [
            '.a3s.aiL',
            '.ii.gt .a3s.aiL',
            '[data-message-id] .a3s.aiL',
            '.a3s',
            '.ii.gt .a3s'
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);
            // Get the last email in the thread (most recent)
            const lastElement = elements[elements.length - 1];
            
            if (lastElement && lastElement.innerText.trim()) {
                console.log('Found email body:', lastElement.innerText.substring(0, 100) + '...');
                return lastElement.innerText.trim();
            }
        }
        
        console.log('No email body found');
        return null;
    }

    findReplyEditor() {
        // Updated selectors for reply editor
        const selectors = [
            'div[contenteditable="true"][aria-label*="Message Body"]',
            'div[contenteditable="true"][aria-label*="Message body"]',
            'div[contenteditable="true"][role="textbox"]',
            '.Am.Al.editable',
            'div[contenteditable="true"].editable'
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && element.isContentEditable) {
                console.log('Found reply editor');
                return element;
            }
        }
        
        console.log('No reply editor found');
        return null;
    }

    async insertReply(replyText) {
        let editor = this.findReplyEditor();
        
        if (!editor) {
            console.log('No editor found, trying to click reply button...');
            // Try different reply button selectors
            const replySelectors = [
                '[data-tooltip="Reply"][role="button"]',
                '[aria-label*="Reply"]',
                '.T-I.J-J5-Ji.T-I-Js-Gs.aaq.T-I-ax7.L3',
                'span[data-tooltip="Reply"]',
                '[data-tooltip*="Reply"]'
            ];

            let replyClicked = false;
            for (const selector of replySelectors) {
                const button = document.querySelector(selector);
                if (button) {
                    console.log('Found reply button, clicking...');
                    button.click();
                    replyClicked = true;
                    break;
                }
            }

            if (!replyClicked) {
                console.log('No reply button found');
                return false;
            }

            // Wait for compose window to appear
            await new Promise(resolve => {
                let attempts = 0;
                const checkEditor = () => {
                    editor = this.findReplyEditor();
                    attempts++;
                    
                    if (editor || attempts > 20) {
                        resolve();
                    } else {
                        setTimeout(checkEditor, 500);
                    }
                };
                setTimeout(checkEditor, 1000);
            });
        }

        if (editor) {
            console.log('Inserting reply text...');
            this.insertTextIntoEditor(editor, replyText);
            return true;
        } else {
            console.log('Could not find or create reply editor');
            return false;
        }
    }

    insertTextIntoEditor(editor, text) {
        // Focus the editor
        editor.focus();
        
        // Clear existing content
        editor.innerHTML = '';
        
        // Insert text with proper line breaks
        const formattedText = text.replace(/\n/g, '<div><br></div>');
        editor.innerHTML = `<div>${formattedText}</div>`;
        
        // Place cursor at the end
        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(editor);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        
        // Trigger events to ensure Gmail recognizes the change
        ['input', 'keyup', 'change'].forEach(eventType => {
            editor.dispatchEvent(new Event(eventType, { bubbles: true }));
        });
        
        console.log('Text inserted successfully');
    }

    addAIReplyButton() {
        // Avoid duplicate buttons
        if (document.querySelector('#ai-reply-btn')) {
            console.log('AI reply button already exists');
            return;
        }

        // Look for email toolbar or message actions
        const possibleLocations = [
            // Email thread toolbar
            '.nH .ar9',
            '.thread-content .ar',
            // Message actions
            '.adf .G-tF',
            // Alternative locations
            '.G-tF',
            '.aZ6'
        ];

        let targetLocation = null;
        for (const selector of possibleLocations) {
            const element = document.querySelector(selector);
            if (element) {
                targetLocation = element;
                console.log('Found location for button:', selector);
                break;
            }
        }

        if (!targetLocation) {
            console.log('No suitable location found for AI button, trying fallback');
            // Fallback: add to body with fixed positioning
            targetLocation = document.body;
        }

        const button = this.createAIButton();
        if (targetLocation === document.body) {
            button.style.position = 'fixed';
            button.style.top = '100px';
            button.style.right = '20px';
            button.style.zIndex = '10000';
        }
        targetLocation.appendChild(button);
        console.log('AI reply button added');
    }

    createAIButton() {
        const button = document.createElement('div');
        button.id = 'ai-reply-btn';
        button.innerHTML = `
            <span style="display: flex; align-items: center; gap: 4px;">
                🤖 AI Reply
            </span>
        `;
        
        button.style.cssText = `
            display: inline-block;
            margin-left: 8px;
            padding: 6px 12px;
            background: linear-gradient(135deg, #4285f4 0%, #34a853 100%);
            color: white;
            border: none;
            border-radius: 16px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 500;
            font-family: 'Google Sans', Roboto, Arial, sans-serif;
            transition: all 0.2s ease;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            user-select: none;
            position: relative;
            z-index: 1000;
        `;

        button.addEventListener('mouseenter', () => {
            button.style.transform = 'translateY(-1px)';
            button.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
        });

        button.addEventListener('mouseleave', () => {
            button.style.transform = 'translateY(0)';
            button.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        });

        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.handleAIReplyClick(button);
        });
        
        return button;
    }

    async handleAIReplyClick(button) {
        console.log('AI Reply button clicked');
        
        const emailBody = this.getEmailBody();
        if (!emailBody) {
            this.showNotification('Could not find email content to reply to', 'error');
            return;
        }

        const originalHTML = button.innerHTML;
        button.innerHTML = '⏳ Generating...';
        button.style.pointerEvents = 'none';

        try {
            console.log('Sending request to backend...');
            
            const response = await fetch('http://localhost:8081/api/reply', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    emailBody: emailBody, 
                    tone: 'professional' 
                })
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('Response data:', data);
            
            if (data.error) {
                throw new Error(data.error);
            }

            const success = await this.insertReply(data.reply);
            if (success) {
                this.showNotification('AI reply inserted successfully!', 'success');
            } else {
                this.showNotification('Could not insert reply. Please try clicking Reply first.', 'error');
            }
            
        } catch (error) {
            console.error('AI Reply Error:', error);
            this.showNotification(`Error: ${error.message}`, 'error');
        } finally {
            button.innerHTML = originalHTML;
            button.style.pointerEvents = 'auto';
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingToast = document.querySelector('#ai-reply-toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.id = 'ai-reply-toast';
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'error' ? '#ea4335' : type === 'success' ? '#34a853' : '#4285f4'};
            color: white;
            border-radius: 8px;
            z-index: 10000;
            font-size: 14px;
            font-family: 'Google Sans', Roboto, Arial, sans-serif;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 4000);
    }
}

// Message listener for popup communication
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Received message:', message);
    
    if (message.action === "generateReply") {
        const assistant = window.gmailAssistant || new GmailAIAssistant();
        
        const emailBody = assistant.getEmailBody();
        if (!emailBody) {
            sendResponse({ status: "error", message: "Could not find email content." });
            return;
        }

        console.log('Generating reply with tone:', message.tone);

        fetch("http://localhost:8081/api/reply", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ 
                emailBody: emailBody, 
                tone: message.tone 
            })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return res.json();
        })
        .then(data => {
            if (data.error) {
                throw new Error(data.error);
            }
            return assistant.insertReply(data.reply);
        })
        .then((success) => {
            if (success) {
                sendResponse({ status: "success" });
            } else {
                sendResponse({ status: "error", message: "Could not insert reply" });
            }
        })
        .catch(err => {
            console.error('Error generating reply:', err);
            sendResponse({ status: "error", message: err.message });
        });

        return true; // Keep message channel open for async response
    }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.gmailAssistant = new GmailAIAssistant();
    });
} else {
    window.gmailAssistant = new GmailAIAssistant();
}