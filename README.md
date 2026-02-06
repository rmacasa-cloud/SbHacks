# TalkThrough - AI Interview Practice Platform

Real-time voice interview practice application built for **SB Hacks XII**. Practice behavioral and technical interviews with AI-powered feedback.

## 🎯 Features

### Behavioral Interview Mode
- **AI-generated questions** covering STAR method scenarios
- **Resume parsing** - Upload your resume to get personalized questions based on your actual work experience
- **Real-time voice interaction** using Deepgram streaming speech-to-text
- **Detailed feedback** on content quality, STAR structure, and communication delivery

### Technical Interview Mode
- **LeetCode-style coding problems** with selectable difficulty (Easy/Medium/Hard)
- **Multiple topic areas** - Arrays, Hash Maps, Trees, Dynamic Programming, etc.
- **Code editor** for writing solutions
- **Voice explanation** - Explain your approach while coding
- **Dual-grading system** - Evaluates both code correctness (70%) and explanation quality (30%)

### General Features
- Practice history tracking across sessions
- Text-to-speech feedback delivery
- Progress tracking and improvement suggestions

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Voice Processing:** Deepgram (Streaming STT + TTS)
- **AI Evaluation:** OpenAI GPT-3.5-turbo
- **Real-time Communication:** WebSockets
- **Resume Parsing:** Custom PDF extraction pipeline

## 🏗️ Architecture

```
User speaks → Microphone capture
           → WebSocket stream to Deepgram Nova-3
           → Real-time transcription
           → OpenAI processing & evaluation
           → Deepgram TTS for feedback
           → Audio playback to user
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Deepgram API key
- OpenAI API key

### Installation

```bash
# Clone repository
git clone https://github.com/rmacasa-cloud/TalkThrough.git
cd TalkThrough

# Install dependencies
npm install

# Set up environment variables
# Create .env file with:
# VITE_DEEPGRAM_API_KEY=your_key_here
# VITE_OPENAI_API_KEY=your_key_here

# Run development server
npm run dev
```

Visit `http://localhost:5173`

## 📊 Key Technical Implementation

### Streaming Speech-to-Text
- WebSocket connection to Deepgram Nova-3 model
- Real-time audio streaming at 250ms intervals
- Processes both interim and final transcripts

### AI Evaluation System
- Structured prompts for consistent feedback
- Separate evaluation criteria for behavioral vs. technical interviews
- OpenAI function calling for structured outputs

### Resume Parser
- Extracts work experience from uploaded PDFs
- Generates contextual behavioral questions based on actual projects
- Personalizes interview practice to user's background

## 🏆 Built For

**SB Hacks XII** at UC Santa Barbara  
**Challenge:** Deepgram Voice Agent API

## 👥 Contributors

- **Red Macasa** - Full-stack development, AI integration, voice pipeline
- **Jayden Li** - UI/UX design, frontend implementation
- **rwang5412** - Resume parsing, backend logic

## 📝 License

MIT License - Built for educational purposes
