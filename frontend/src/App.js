import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Settings, Trash2, Zap, ChevronDown } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:8000';

const MODELS = [
  { id: 'llama-3.1-8b-instant', name: 'LLaMA 3.1 8B' },
  { id: 'llama-3.3-70b-versatile', name: 'LLaMA 3.3 70B' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
  { id: 'gemma2-9b-it', name: 'Gemma 2 9B' },
];

const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful, friendly AI assistant powered by Groq. Respond concisely and clearly.';

function TypingIndicator() {
  return (
    <div className="message assistant">
      <div className="avatar assistant-avatar">
        <Bot size={16} />
      </div>
      <div className="bubble typing-bubble">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`message ${isUser ? 'user' : 'assistant'}`}>
      {!isUser && (
        <div className="avatar assistant-avatar">
          <Bot size={16} />
        </div>
      )}
      <div className={`bubble ${isUser ? 'user-bubble' : 'assistant-bubble'}`}>
        <p>{msg.content}</p>
        <span className="timestamp">{msg.time}</span>
      </div>
      {isUser && (
        <div className="avatar user-avatar">
          <User size={16} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState(MODELS[0].id);
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [temperature, setTemperature] = useState(0.7);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const now = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setError('');

    const userMsg = { role: 'user', content: text, time: now() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const payload = {
        messages: updatedMessages.map(({ role, content }) => ({ role, content })),
        system_prompt: systemPrompt,
        model,
        temperature,
      };
      const { data } = await axios.post(`${API_BASE}/chat`, payload);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, time: now() },
      ]);
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        'Failed to connect to the backend. Make sure it is running on port 8000.';
      setError(msg);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError('');
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <Zap size={20} className="logo-icon" />
          <span className="logo-text">LangFlow<br /><small>× Groq</small></span>
        </div>

        <div className="sidebar-section">
          <label>Model</label>
          <div className="select-wrapper">
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <ChevronDown size={14} className="select-icon" />
          </div>
        </div>

        <div className="sidebar-section">
          <label>Temperature: {temperature}</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="slider"
          />
          <div className="slider-labels">
            <span>Precise</span>
            <span>Creative</span>
          </div>
        </div>

        <div className="sidebar-section">
          <button
            className="settings-toggle"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings size={14} />
            System Prompt
          </button>
          {showSettings && (
            <textarea
              className="system-prompt-input"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={5}
              placeholder="Enter system prompt..."
            />
          )}
        </div>

        <div className="sidebar-footer">
          <button className="clear-btn" onClick={clearChat}>
            <Trash2 size={14} />
            Clear Chat
          </button>
        </div>
      </aside>

      {/* Chat Area */}
      <main className="chat-area">
        <header className="chat-header">
          <div className="header-title">
            <Bot size={20} />
            <span>Groq AI Assistant</span>
          </div>
          <div className="header-model-badge">{MODELS.find((m) => m.id === model)?.name}</div>
        </header>

        <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-state">
              <Zap size={48} className="empty-icon" />
              <h2>Start a conversation</h2>
              <p>Powered by Groq's lightning-fast LLM inference</p>
              <div className="suggestion-chips">
                {[
                  'Explain quantum computing simply',
                  'Write a Python function to sort a list',
                  'What is LangChain?',
                  'Give me a creative story idea',
                ].map((s) => (
                  <button
                    key={s}
                    className="chip"
                    onClick={() => setInput(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <Message key={i} msg={msg} />
          ))}

          {loading && <TypingIndicator />}

          {error && (
            <div className="error-banner">
              ⚠ {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Message the AI... (Enter to send, Shift+Enter for new line)"
              rows={1}
              disabled={loading}
            />
            <button
              className={`send-btn ${loading || !input.trim() ? 'disabled' : ''}`}
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >
              <Send size={18} />
            </button>
          </div>
          <p className="input-hint">Groq API · {MODELS.find((m) => m.id === model)?.name} · Temp {temperature}</p>
        </div>
      </main>
    </div>
  );
}
