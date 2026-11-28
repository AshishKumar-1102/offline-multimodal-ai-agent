import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Terminal, Loader2, Mail, LogOut, Sparkles, Plus, Image as ImageIcon, Video, FileText, X } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:3001';

export default function App() {
  const [isLoadingSplash, setIsLoadingSplash] = useState(true);
  const [user, setUser] = useState(localStorage.getItem('agent_user') || null);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const docInputRef = useRef(null);
  const menuRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoadingSplash(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!emailInput.includes('@gmail.com') && !emailInput.includes('@')) return;

    try {
      await fetch(`${API_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, name: nameInput || 'User' })
      });
      localStorage.setItem('agent_user', emailInput);
      setUser(emailInput);
    } catch (err) {
      console.error("Login error", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('agent_user');
    setUser(null);
  };

  const handleFileSelect = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileType(type);
      if (type === 'image') {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview(file.name);
      }
      setIsMenuOpen(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    setFileType(null);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!input.trim() && !selectedFile) || isProcessing) return;

    const userMessageText = input.trim() || `Please analyze and summarize this ${fileType}.`;
    const newMsg = { 
      role: 'user', 
      content: userMessageText, 
      preview: filePreview,
      fileType: fileType
    };
    
    const currentHistory = [...messages, newMsg];
    setMessages(currentHistory);
    setInput('');
    const currentFile = selectedFile;
    removeFile();
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('message', userMessageText);
      formData.append('userEmail', user);
      if (currentFile) {
        formData.append('file', currentFile);
      }

      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setMessages([...currentHistory, { role: 'agent', content: data.reply }]);
    } catch (error) {
      setMessages([...currentHistory, { role: 'agent', content: '**Error:** Connection lost.' }]);
    }
    setIsProcessing(false);
  };

  if (isLoadingSplash) {
    return (
      <div className="splash-container">
        <div className="splash-content">
          <div className="splash-sparkle">
            <Sparkles size={36} />
          </div>
          <h2>Where should we start?</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-sparkle-badge">
            <Sparkles size={28} />
          </div>
          <h2>Welcome to Offline Agent</h2>
          <p>Sign in with your Gmail to sync your local memory.</p>
          <form onSubmit={handleLogin} className="login-form">
            <input
              type="text"
              placeholder="Your Name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="name@gmail.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            <button type="submit" className="login-btn">
              <Mail size={16} /> Continue with Gmail
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="agent-dashboard">
      <header className="dashboard-header">
        <div className="header-title">
          <Sparkles className="sparkle-icon" size={20} />
          <h2>Offline Agent (Multimodal Vision)</h2>
        </div>
        <div className="user-profile-bar">
          <span className="user-email">{user}</span>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <main className="chat-container">
        {messages.length === 0 ? (
          <div className="hero-landing">
            <div className="hero-sparkle-box">
              <Sparkles size={36} />
            </div>
            <h1>Where should we start?</h1>
            <p>Click the plus button to upload photos, videos, or files.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`message-row ${msg.role}`}>
              <div className="message-icon">
                {msg.role === 'agent' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={`message-content ${msg.role}`}>
                {msg.preview && msg.fileType === 'image' && (
                  <div className="chat-image-preview">
                    <img src={msg.preview} alt="Uploaded photo" />
                  </div>
                )}
                {msg.preview && msg.fileType !== 'image' && (
                  <div className="chat-file-badge">
                    <FileText size={16} /> <span>{msg.preview}</span>
                  </div>
                )}
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))
        )}
        
        {isProcessing && (
          <div className="message-row agent">
            <div className="message-icon"><Bot size={16} /></div>
            <div className="message-content agent loading-state">
              <Loader2 className="spin-icon" size={16} />
              <span>Analyzing locally with LLaVA...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="dashboard-footer">
        {filePreview && (
          <div className="floating-preview-container">
            {fileType === 'image' ? (
              <img src={filePreview} alt="Preview" />
            ) : (
              <div className="file-preview-text"><FileText size={20} /><span>{filePreview}</span></div>
            )}
            <button onClick={removeFile} className="remove-img-btn"><X size={14} /></button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="command-bar-pill">
          {/* Hidden Inputs */}
          <input type="file" accept="image/*" ref={photoInputRef} onChange={(e) => handleFileSelect(e, 'image')} style={{ display: 'none' }} />
          <input type="file" accept="video/*" ref={videoInputRef} onChange={(e) => handleFileSelect(e, 'video')} style={{ display: 'none' }} />
          <input type="file" accept=".pdf,.txt,.doc,.docx,.csv" ref={docInputRef} onChange={(e) => handleFileSelect(e, 'file')} style={{ display: 'none' }} />

          {/* Plus Button with Click Toggle Menu */}
          <div className="plus-menu-container" ref={menuRef}>
            <button 
              type="button" 
              className="plus-main-btn" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title="Add attachment"
            >
              <Plus size={18} style={{ transform: isMenuOpen ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
            </button>

            {isMenuOpen && (
              <div className="plus-dropdown-menu">
                <button type="button" onClick={() => photoInputRef.current?.click()}>
                  <ImageIcon size={16} /> Photos
                </button>
                <button type="button" onClick={() => videoInputRef.current?.click()}>
                  <Video size={16} /> Videos
                </button>
                <button type="button" onClick={() => docInputRef.current?.click()}>
                  <FileText size={16} /> Files
                </button>
              </div>
            )}
          </div>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask or summarize attachment..."
            disabled={isProcessing}
            autoFocus
          />
          <button type="submit" disabled={isProcessing || (!input.trim() && !selectedFile)}>
            <Send size={16} />
          </button>
        </form>
      </footer>
    </div>
  );
}