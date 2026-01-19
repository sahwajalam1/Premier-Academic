# UMAR AI – Premier Academic Intelligence

UMAR AI is a **premium, frontend-first academic intelligence platform** designed to help students master science and mathematics through smart summarization, AI-powered doubt solving, formula management, and progress tracking.

The project focuses on a **clean, minimal, product-level UI/UX** combined with modular JavaScript architecture, making it suitable for real-world deployment, hackathons, or final-year projects.

---

## ✨ Features

### 🧠 Master Solver (AI Chat)

* Real-time AI-powered doubt solving
* Typing animation with "Searching Knowledge Base" indicator
* Clean, bubble-less chat UI for distraction-free reading
* Text-to-Speech (Auto-Read) toggle
* File-aware conversations (PDF/Image context)

### 📝 Summarizer Engine

* Generate high-yield revision notes from:

  * Plain text
  * PDFs
  * Scanned images (via camera)
* Smooth typing animation for generated summaries
* Export-ready notes layout

### 📐 Formula Vault

* Subject-wise formula organization (Physics, Chemistry, Mathematics)
* Upload formula sheets (PDF)
* Auto extraction-ready pipeline

### 📊 Student Progress Dashboard

* Circular progress indicators per subject
* Study streak tracking
* Problems solved statistics

### 🎨 Premium UI/UX

* Dark, minimal, elite academic theme
* Tailwind CSS based styling
* Smooth animations and transitions
* Responsive layout (desktop-first)

---

## 🛠️ Tech Stack

**Frontend**

* HTML5
* Tailwind CSS (via CDN)
* Vanilla JavaScript (Class-based architecture)
* Font Awesome Icons
* Google Fonts (Cinzel, Inter, Manrope)

**Utilities & APIs**

* html2pdf.js (Export feature – placeholder)
* Web Speech API (Text-to-Speech)
* MediaDevices API (Camera scan)

**Backend (Expected / Pluggable)**

* `/api/chat` – AI conversation endpoint
* `/api/summarize` – Summarization & OCR endpoint
* `/api/upload` – PDF/Image upload & analysis

> ⚠️ Note: Backend is **not included** in this repository. The frontend is backend-ready and can be connected to FastAPI, Node.js, or any AI service.

---

## 📁 Project Structure (Simplified)

```
index.html   # Complete frontend (UI + JS logic)
```

> For production use, it is recommended to split CSS and JS into separate modules.

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/umar-ai.git
cd umar-ai
```

### 2. Run Locally

Simply open `index.html` in your browser:

```bash
open index.html
```

OR use a local server (recommended):

```bash
npx serve .
```

---

## 🔌 Backend Integration Guide (Brief)

Expected API formats:

### `/api/chat`

```json
{
  "message": "User question",
  "conversationId": "optional",
  "fileContext": {"text": "..."}
}
```

### `/api/summarize`

```json
{
  "text": "input text",
  "image": "base64(optional)"
}
```

### `/api/upload`

```json
FormData: file
```

---

## 🧩 Key Design Principles

* Minimal distractions → better learning
* First-principles problem solving
* Product-grade UI over demo-style layouts
* Backend-agnostic frontend

---

## 📌 Future Enhancements

* User authentication & profiles
* Persistent chat history (localStorage / DB)
* Formula auto-tagging
* Real analytics-backed progress tracking
* Mobile-first optimization

---

## 📜 License

This project is intended for **educational and personal use**. You are free to modify and extend it.

---

## 👤 Author

**UMAR AI**
Built with a vision to redefine academic intelligence.

---

> *“Architect your academic future.”*
