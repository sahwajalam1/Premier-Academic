/**
 * UMAR AI - Elite Academic Intelligence Client Script
 */

const API_BASE = ""; // Relative path to backend (e.g., /api/chat)
let currentConvId = null;
let ttsEnabled = false;
let currentImgBase64 = null;

// --- DOM Elements ---
const chatContainer = document.getElementById('chat-box'); // Changed ID to match HTML
const userInput = document.getElementById('chat-input');   // Changed ID to match HTML
const sendBtn = document.querySelector('.btn-primary');    // Assuming the button next to input
const sidebar = document.getElementById('sidebar');
const ttsToggle = document.getElementById('ttsToggle');
const historyList = document.getElementById('history-list');

// --- Helper Functions ---

function toggleSidebar() {
    sidebar.classList.toggle('collapsed');
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
    
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.remove('hidden');
    
    const btn = document.getElementById(`btn-${tabId}`);
    if (btn) btn.classList.add('active');

    // On mobile, collapse sidebar after selection
    if (window.innerWidth < 1024) {
        sidebar.classList.add('collapsed');
    }
}

function toggleTTS() {
    ttsEnabled = !ttsEnabled;
    ttsToggle.classList.toggle('active');
}

function speakText(text) {
    if (!ttsEnabled) return;
    window.speechSynthesis.cancel();
    // Strip HTML tags for clean speech
    const cleanText = text.replace(/<[^>]*>/g, '');
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.rate = 1.0;
    utter.pitch = 1.0; 
    window.speechSynthesis.speak(utter);
}

// --- Typing Animation ---
async function typeWriter(element, text) {
    // Basic Markdown parsing for bold/italic if needed, or just HTML
    // Ideally backend returns HTML or we parse it here.
    // For simplicity, we'll just insert HTML but type it out if it was plain text.
    // However, typing HTML character by character breaks tags.
    // Strategy: Insert full HTML but fade it in, OR simplistic typing for text-only nodes.
    
    // Simple approach: Set innerHTML directly for complex formatting, 
    // or use a typing effect for plain text parts.
    // For "Elite" feel, let's just fade it in or type fast.
    
    element.innerHTML = text; 
    element.style.opacity = 0;
    
    let opacity = 0;
    const interval = setInterval(() => {
        opacity += 0.1;
        element.style.opacity = opacity;
        if (opacity >= 1) clearInterval(interval);
    }, 30);
}

// --- Chat Logic ---

function addMessage(text, sender) {
    // Ensure chat box is visible (switch to doubt tab)
    switchTab('doubt');

    const div = document.createElement('div');
    // Using the 'message-row' classes from your CSS
    div.className = `message-row ${sender}`; 
    
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = text; // Allow HTML in response
    
    div.appendChild(bubble);
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    return bubble;
}

async function handleChat() {
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = '';
    
    // 1. Add User Message (Right Side)
    addMessage(text, 'user');

    // 2. Add AI "Searching" / "Thinking" Placeholder (Left Side)
    const thinkingId = 'thinking-' + Date.now();
    const thinkingRow = document.createElement('div');
    thinkingRow.className = 'message-row ai';
    thinkingRow.innerHTML = `
        <div style="max-width:85%">
            <div class="thinking-process">
                <i class="fas fa-circle-notch fa-spin"></i> Analyzing...
            </div>
            <div class="chat-bubble" id="${thinkingId}">...</div>
        </div>
    `;
    chatContainer.appendChild(thinkingRow);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    try {
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, conversationId: currentConvId })
        });
        const data = await response.json();
        
        if (data.conversationId) currentConvId = data.conversationId;

        // Update UI
        const bubble = document.getElementById(thinkingId);
        // Remove the "Analyzing..." label
        const statusElem = bubble.parentElement.querySelector('.thinking-process');
        if(statusElem) statusElem.remove();
        
        // Type out response
        await typeWriter(bubble, data.formatted_response);
        speakText(data.response || data.formatted_response);
        
        // Optionally update history list if new chat
        // loadHistoryList(); 

    } catch (err) {
        const bubble = document.getElementById(thinkingId);
        if (bubble) bubble.innerText = "Error: Connection Failed.";
        console.error(err);
    }
}

// --- Summarization Logic ---

async function handleSummarize() {
    const text = document.getElementById('summ-input').value;
    if (!text && !currentImgBase64) return;
    
    document.getElementById('summ-result').classList.remove('hidden');
    document.getElementById('summ-content').innerHTML = "Generating Summary...";

    try {
        const response = await fetch(`${API_BASE}/api/summarize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, image: currentImgBase64 })
        });
        const data = await response.json();
        
        const contentDiv = document.getElementById('summ-content');
        await typeWriter(contentDiv, data.formatted_content);
        
    } catch (err) {
        document.getElementById('summ-content').innerHTML = "Error connecting to backend.";
    }
}

// --- File/Camera Logic ---

function capturePhoto() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    
    currentImgBase64 = canvas.toDataURL('image/png').split(',')[1]; // Remove header
    
    document.getElementById('file-preview-box').classList.remove('hidden');
    document.getElementById('file-name').innerText = "SCAN_" + Date.now();
    
    closeCamera();
}

// ... (Existing camera/file functions like openCamera, closeCamera, previewFile, clearFile 
// should be here or can be kept in index.html if simple enough. 
// I will include them for completeness if moved to external file.)

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // Event Listeners
    if(userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleChat();
        });
    }
    
    // Default Tab
    switchTab('home');
});