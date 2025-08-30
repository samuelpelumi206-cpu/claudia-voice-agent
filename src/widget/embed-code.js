// Claudia Widget Embed Code
(function() {
    // Create widget container
    const container = document.createElement('div');
    container.id = 'claudia-widget-container';
    container.innerHTML = `
        <style>
            #claudia-chat-btn {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border: none;
                cursor: pointer;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 9999;
                transition: transform 0.3s;
            }
            #claudia-chat-btn:hover {
                transform: scale(1.1);
            }
            #claudia-chat-iframe {
                position: fixed;
                bottom: 100px;
                right: 20px;
                width: 380px;
                height: 500px;
                border: none;
                border-radius: 12px;
                box-shadow: 0 5px 40px rgba(0,0,0,0.16);
                display: none;
                z-index: 9998;
                background: white;
            }
            @media (max-width: 480px) {
                #claudia-chat-iframe {
                    width: 100%;
                    height: 100%;
                    bottom: 0;
                    right: 0;
                    border-radius: 0;
                }
            }
        </style>
        <button id="claudia-chat-btn" onclick="toggleClaudiaChat()">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="white">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
        </button>
        <iframe id="claudia-chat-iframe" src=""></iframe>
    `;
    
    document.body.appendChild(container);
    
    // Toggle function
    window.toggleClaudiaChat = function() {
        const iframe = document.getElementById('claudia-chat-iframe');
        if (iframe.style.display === 'block') {
            iframe.style.display = 'none';
        } else {
            iframe.style.display = 'block';
            // Load widget if not already loaded
            if (!iframe.src) {
                iframe.src = 'YOUR_SERVER_URL/widget'; // Will be replaced with actual server URL
            }
        }
    }
})();