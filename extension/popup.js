document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generateBtn');
    const toneSelect = document.getElementById('tone');
    const statusDiv = document.getElementById('status');
    const btnText = document.getElementById('btn-text');
    const loading = document.getElementById('loading');

    // Load saved tone preference
    chrome.storage.sync.get(['preferredTone'], (result) => {
        if (result.preferredTone) {
            toneSelect.value = result.preferredTone;
        }
    });

    // Save tone preference when changed
    toneSelect.addEventListener('change', () => {
        chrome.storage.sync.set({ preferredTone: toneSelect.value });
    });

    generateBtn.addEventListener('click', async () => {
        const tone = toneSelect.value;
        
        // Update UI to show loading state
        btnText.style.display = 'none';
        loading.style.display = 'inline';
        generateBtn.disabled = true;
        statusDiv.textContent = "Analyzing email and generating reply...";
        statusDiv.className = "status info";

        try {
            // Get active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Check if we're on Gmail
            if (!tab.url.includes('mail.google.com')) {
                throw new Error('Please navigate to Gmail first');
            }

            // Send message to content script
            const response = await new Promise((resolve, reject) => {
                chrome.tabs.sendMessage(tab.id, { 
                    action: "generateReply", 
                    tone: tone 
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        reject(new Error(chrome.runtime.lastError.message));
                    } else {
                        resolve(response);
                    }
                });
            });

            if (response && response.status === "success") {
                statusDiv.textContent = "✅ Reply inserted successfully!";
                statusDiv.className = "status success";
                
                // Close popup after success
                setTimeout(() => {
                    window.close();
                }, 1500);
            } else {
                throw new Error(response?.message || "Failed to insert reply");
            }

        } catch (error) {
            console.error('Error:', error);
            statusDiv.textContent = `❌ ${error.message}`;
            statusDiv.className = "status error";
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            loading.style.display = 'none';
            generateBtn.disabled = false;
        }
    });
});