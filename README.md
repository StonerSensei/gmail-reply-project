# 🤖 Gmail AI Reply Assistant

Generate professional AI-powered email replies directly in Gmail using Google's Gemini API.

## ✨ Features
- 🎯 Generate contextual email replies
- 🎨 Multiple tone options (Professional, Casual, Formal, Friendly)
- ⚡ One-click integration with Gmail
- 🤖 Powered by Google Gemini AI

## 🚀 Quick Installation

### Download & Install
1. **[Download Latest Release](../../releases)** 
2. Extract the ZIP file
3. Open Chrome → Go to `chrome://extensions/`
4. Enable "Developer mode" (top-right toggle)
5. Click "Load unpacked" → Select extracted folder
6. Done! 🎉

### Setup Backend (5 minutes)
1. Install Java 17+ on your system
2. Set your Gemini API key: `export GEMINI_API_KEY=your_key_here`
3. Run: `cd backend && ./mvnw spring-boot:run`
4. Backend runs on http://localhost:8081

## 📖 Detailed Setup
- [Complete Installation Guide](docs/INSTALLATION.md)
- [Backend Setup Guide](docs/SETUP.md)

## 🎬 How It Works
1. Open any email in Gmail
2. Click the 🤖 "AI Reply" button
3. Choose your preferred tone
4. AI generates a contextual reply
5. Reply appears in compose window

## 🛠️ Tech Stack
- **Frontend**: Chrome Extension (JavaScript)
- **Backend**: Spring Boot (Java)
- **AI**: Google Gemini API

## 📝 Requirements
- Chrome browser
- Java 17+
- Gemini API key (free)

## 🐛 Troubleshooting
- Ensure backend is running on port 8081
- Check browser console for errors
- Verify Gemini API key is set correctly

## 📄 License
MIT License
