const messagesContainer = document.getElementById('messages-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const newChatBtn = document.getElementById('new-chat-btn');

let isGenerating = false;
let currentController = null;

// API Configuration - llama.cpp server default
const API_URL = 'http://127.0.0.1:8080/completion';

// Auto-resize textarea
userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
    if (!isGenerating) {
        sendBtn.disabled = userInput.value.trim() === '';
    }
});

// Handle Enter key to send
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (isGenerating) {
            stopGeneration();
        } else {
            sendMessage();
        }
    }
});

sendBtn.addEventListener('click', () => {
    if (isGenerating) {
        stopGeneration();
    } else {
        sendMessage();
    }
});

function stopGeneration() {
    if (currentController) {
        currentController.abort();
        currentController = null;
    }
}

// Core chat logic
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text && !isGenerating) return;

    // Determine mode
    if (isGenerating) return; // Should be handled by stopGeneration but safety check

    // Reset input
    userInput.value = '';
    userInput.style.height = 'auto';

    // Toggle Button to Stop State
    isGenerating = true;
    updateButtonState(true);

    // Add User Message
    appendMessage('user', text);

    // Create AI Message Placeholder
    const aiMessageContent = appendMessage('ai', '');
    let fullAiResponse = "";

    try {
        currentController = new AbortController();
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt: `<|user|>\n${text}\n<|assistant|>\n`,
                n_predict: -1, // -1 = infinity (up to context size)
                stream: true,
                stop: ["<|user|>", "<|assistant|>", "</s>"] // Stop tokens
            }),
            signal: currentController.signal
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const jsonStr = line.slice(6);
                    if (jsonStr === '[DONE]') continue;

                    try {
                        const data = JSON.parse(jsonStr);
                        if (data.content) {
                            fullAiResponse += data.content;
                            aiMessageContent.innerHTML = renderMarkdown(fullAiResponse);
                            attachCopyListeners(aiMessageContent);
                            messagesContainer.scrollTop = messagesContainer.scrollHeight;
                        }
                    } catch (e) {
                        // Ignore incomplete chunks
                    }
                }
            }
        }

    } catch (error) {
        if (error.name === 'AbortError') {
            aiMessageContent.innerHTML += `<br><span style="color: #9ca3af; font-size: 0.8em;">(Stopped by user)</span>`;
        } else {
            aiMessageContent.innerHTML += `<br><span style="color: #ef4444">Error: Could not connect to local model. Is the backend running?</span>`;
            console.error(error);
        }
    } finally {
        isGenerating = false;
        currentController = null;
        updateButtonState(false);
    }
}

function updateButtonState(generating) {
    if (generating) {
        // Red Square SVG
        sendBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12"></rect></svg>`;
        sendBtn.disabled = false;
        sendBtn.classList.add('stop-btn');
    } else {
        // Send Arrow SVG
        sendBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
        sendBtn.disabled = userInput.value.trim() === '';
        sendBtn.classList.remove('stop-btn');
    }
}

function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role === 'user' ? 'user-message' : 'system-message'}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerHTML = role === 'user'
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
        : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

    const content = document.createElement('div');
    content.className = 'content';

    if (role === 'user') {
        content.innerText = text;
    } else {
        content.innerHTML = renderMarkdown(text);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    return content;
}

function renderMarkdown(text) {
    if (typeof marked !== 'undefined') {
        return marked.parse(text);
    }
    return text.replace(/\n/g, '<br>');
}

function attachCopyListeners(container) {
    const preBlocks = container.querySelectorAll('pre');
    preBlocks.forEach(pre => {
        if (pre.querySelector('.code-header')) return;

        const code = pre.querySelector('code');
        if (!code) return;

        const header = document.createElement('div');
        header.className = 'code-header';

        let lang = 'Code';
        const classes = code.className.split(' ');
        const langClass = classes.find(c => c.startsWith('language-'));
        if (langClass) lang = langClass.replace('language-', '');

        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.innerHTML = `
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Copy
        `;

        copyBtn.onclick = () => {
            navigator.clipboard.writeText(code.innerText);
            copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!`;
            copyBtn.classList.add('copied');
            setTimeout(() => {
                copyBtn.innerHTML = `
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                Copy`;
                copyBtn.classList.remove('copied');
            }, 2000);
        };

        header.innerHTML = `<span>${lang}</span>`;
        header.appendChild(copyBtn);

        const codeClone = code.cloneNode(true);
        pre.innerHTML = '';
        pre.appendChild(header);
        pre.appendChild(codeClone);
    });
}
