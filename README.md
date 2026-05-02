# 🤖 LangFlow × Groq Chatbot

A full-stack AI chatbot using **LangChain + Groq** (backend) and **React** (frontend), inspired by LangFlow's visual pipeline design.

## 📁 Project Structure

```
├── backend/
│   ├── main.py              # FastAPI server with LangChain + Groq
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variable template
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main React chat component
│   │   ├── App.css          # Styles
│   │   └── index.js
│   └── package.json
├── langflow/
│   └── groq_chatbot_flow.json  # LangFlow flow definition (import into LangFlow UI)
└── README.md
```

## 🚀 Quick Start

### 1. Get a Groq API Key
1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up / Log in → **API Keys** → Create a new key
3. Copy the key

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Set your API key
copy .env.example .env
# Edit .env and replace: GROQ_API_KEY=your_actual_key_here

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

npm install
npm start
```

Frontend runs at: `http://localhost:3000`

## 🧩 LangFlow Integration

To use the visual flow in LangFlow:

```bash
pip install langflow
python -m langflow run
```

Then open `http://localhost:7860`, click **Import**, and select `langflow/groq_chatbot_flow.json`.

## 🛠️ Features

- **Multiple Groq Models**: LLaMA 3 8B/70B, Mixtral 8x7B, Gemma 2 9B
- **Conversation History**: Full multi-turn chat memory
- **Adjustable Temperature**: Control creativity vs precision
- **Custom System Prompt**: Change the assistant's persona
- **Beautiful UI**: Dark theme with animations

## 🔧 Available API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/`      | Health check |
| GET    | `/models` | List available models |
| POST   | `/chat`  | Send a chat message |

### POST /chat Request Body

```json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "system_prompt": "You are a helpful assistant.",
  "model": "llama3-8b-8192",
  "temperature": 0.7
}
```
