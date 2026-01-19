/**
 * Umar AI - Hackathon JavaScript Client
 * Simplified API calls with error handling
 */

class UmarAIClient {
    constructor() {
        this.baseURL = window.location.origin;
        this.sessionId = this.getSessionId();
        this.init();
    }
    
    init() {
        console.log('🚀 Umar AI Client Initialized');
        this.checkHealth();
        this.loadProgress();
    }
    
    getSessionId() {
        let id = localStorage.getItem('umar_session_id');
        if (!id) {
            id = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('umar_session_id', id);
        }
        return id;
    }
    
    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}/api/health`);
            const data = await response.json();
            console.log('✅ Server Health:', data);
            return data.status === 'healthy';
        } catch (error) {
            console.warn('⚠️ Server not responding:', error);
            return false;
        }
    }
    
    async summarize(text, imageBase64 = null) {
        try {
            const payload = { text };
            if (imageBase64) payload.image = imageBase64;
            
            const response = await fetch(`${this.baseURL}/api/summarize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Update local progress
                this.updateLocalProgress('summaries', 1);
                return data;
            } else {
                throw new Error(data.error || 'Summarization failed');
            }
        } catch (error) {
            console.error('Summarize Error:', error);
            return {
                success: false,
                error: error.message,
                summary: "⚠️ Service temporarily unavailable. Please try again."
            };
        }
    }
    
    async chat(message) {
        try {
            const response = await fetch(`${this.baseURL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Update local progress
                this.updateLocalProgress('questions', 1);
                this.updateWeakTopics(data.stats?.weak_topics || []);
                return data;
            } else {
                throw new Error(data.error || 'Chat failed');
            }
        } catch (error) {
            console.error('Chat Error:', error);
            return {
                success: false,
                error: error.message,
                response: "⚠️ I'm having trouble responding right now. Please try again in a moment."
            };
        }
    }
    
    async getProgress() {
        try {
            const response = await fetch(`${this.baseURL}/api/progress`);
            const data = await response.json();
            
            if (data.success) {
                // Merge with local progress
                const localProgress = this.getLocalProgress();
                const merged = {
                    ...data.progress,
                    ...localProgress,
                    streak_days: Math.max(data.progress.streak_days, localProgress.streak_days || 0)
                };
                
                // Update UI
                this.updateProgressUI(merged);
                return merged;
            }
            return this.getLocalProgress();
        } catch (error) {
            console.warn('Progress fetch failed, using local data:', error);
            return this.getLocalProgress();
        }
    }
    
    async getFormulas(subject = 'all') {
        try {
            const response = await fetch(`${this.baseURL}/api/formulas?subject=${subject}`);
            const data = await response.json();
            
            if (data.success) {
                return data.formulas;
            }
            return this.getDefaultFormulas(subject);
        } catch (error) {
            console.warn('Formulas fetch failed, using defaults:', error);
            return this.getDefaultFormulas(subject);
        }
    }
    
    getDefaultFormulas(subject) {
        const defaults = {
            physics: [
                {name: "Newton's Second Law", formula: "F = ma", description: "Force = mass × acceleration"}
            ],
            chemistry: [
                {name: "Ideal Gas Law", formula: "PV = nRT", description: "Pressure × volume = moles × gas constant × temperature"}
            ],
            mathematics: [
                {name: "Quadratic Formula", formula: "x = [-b ± √(b²-4ac)]/2a", description: "Solutions of ax² + bx + c = 0"}
            ]
        };
        
        return subject === 'all' ? defaults : {[subject]: defaults[subject] || []};
    }
    
    async generateStudyPlan(weakTopics, hoursPerDay = 2, days = 7) {
        try {
            const response = await fetch(`${this.baseURL}/api/study-plan`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ weak_topics: weakTopics, hours_per_day: hoursPerDay, days })
            });
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Study Plan Error:', error);
            return {
                success: false,
                plan: "## 📅 Sample Study Plan\n\n**Day 1:** Physics - Mechanics\n**Day 2:** Chemistry - Organic Basics\n**Day 3:** Mathematics - Calculus\n**Day 4:** Weak Topics Revision\n**Day 5:** Mock Test\n**Day 6:** Formula Revision\n**Day 7:** Rest & Planning"
            };
        }
    }
    
    // Local progress management
    getLocalProgress() {
        return JSON.parse(localStorage.getItem('umar_progress') || '{}');
    }
    
    updateLocalProgress(type, increment = 1) {
        const progress = this.getLocalProgress();
        
        if (type === 'questions') {
            progress.questions_solved = (progress.questions_solved || 0) + increment;
        } else if (type === 'summaries') {
            progress.summaries_generated = (progress.summaries_generated || 0) + increment;
        }
        
        // Update streak
        const lastActive = new Date(progress.last_active || 0);
        const today = new Date();
        if (today.toDateString() !== lastActive.toDateString()) {
            if ((today - lastActive) / (1000 * 60 * 60 * 24) === 1) {
                progress.streak_days = (progress.streak_days || 0) + 1;
            } else {
                progress.streak_days = 1;
            }
        }
        
        progress.last_active = new Date().toISOString();
        localStorage.setItem('umar_progress', JSON.stringify(progress));
        
        // Trigger UI update
        this.updateProgressUI(progress);
    }
    
    updateWeakTopics(topics) {
        const progress = this.getLocalProgress();
        progress.weak_topics = [...new Set([...(progress.weak_topics || []), ...topics])].slice(0, 10);
        localStorage.setItem('umar_progress', JSON.stringify(progress));
    }
    
    updateProgressUI(progress) {
        // Update streak display
        const streakEl = document.getElementById('streak-days');
        if (streakEl) streakEl.textContent = progress.streak_days || 0;
        
        // Update questions count
        const questionsEl = document.getElementById('total-questions');
        if (questionsEl) questionsEl.textContent = progress.questions_solved || 0;
        
        // Update summaries count
        const summariesEl = document.getElementById('total-summaries');
        if (summariesEl) summariesEl.textContent = progress.summaries_generated || 0;
    }
    
    loadProgress() {
        this.getProgress().then(progress => {
            this.updateProgressUI(progress);
        });
    }
    
    // Voice processing (simplified)
    async processVoice(text) {
        try {
            const response = await fetch(`${this.baseURL}/api/voice`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            
            return await response.json();
        } catch (error) {
            console.error('Voice Processing Error:', error);
            return {
                success: false,
                type: 'unknown',
                text: text
            };
        }
    }
}

// Initialize global client
window.umarAI = new UmarAIClient();

// Utility functions
function formatMarkdown(text) {
    return text
        .replace(/\*\*\*(.*?)\*\*\*/g, '<b><i>$1</i></b>')
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 animate-slide-in ${
        type === 'error' ? 'bg-red-600' : 
        type === 'success' ? 'bg-green-600' : 
        'bg-yellow-600'
    }`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('📚 Umar AI Hackathon Edition Ready!');
});