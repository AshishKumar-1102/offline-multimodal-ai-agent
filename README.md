# Offline Multimodal AI Agent

An air-gapped, privacy-first personal AI desktop assistant with local LLM chat, on-device computer vision, persistent SQLite memory, and native browser voice interaction.

## Features
- **100% Offline AI:** Runs locally via Ollama (`phi3` for text, `llava` for image analysis) with zero cloud API keys required.
- **Multimodal Attachments:** Upload photos, videos, or documents from a floating attachment menu for local summarization.
- **Voice-In & Voice-Out:** Hands-free speech recognition input and automated text-to-speech responses via the Web Speech API.
- **Persistent Local Memory:** Stores user sessions and chat history locally in SQLite (`agent_memory.db`).

## Project Structure
- `agent-backend/` — Node.js + Express API, Multer upload handler, SQLite database, and Ollama bridge (`port 3001`)
- `offline-agent-ui/` — React + Vite light-mode frontend with voice and vision controls (`port 5173`)

## Local Setup

1. **Install Ollama & pull models:**
   ```bash
   ollama pull phi3
   ollama pull llava


   cd agent-backend
npm install
node server.js


cd offline-agent-ui
npm install
npm run dev
