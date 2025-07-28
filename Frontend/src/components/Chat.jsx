import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Send } from 'lucide-react';
import UserAvatar from './UserAvatar';

const API_URL = 'http://localhost:8000/api/medical-bot';

const BOT = {
  name: 'MediGuide Assistant',
  avatar: null // fallback to initials 'MG'
};

const Chat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Hello! I am your MediGuide Assistant. How can I help you today?',
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMessage.text })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: data.response || 'Sorry, I could not process your request.',
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: 'Sorry, there was an error connecting to the assistant.',
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 py-8 px-2 md:px-0">
      <div className="w-full max-w-2xl bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 flex flex-col h-[80vh] md:h-[80vh]">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 dark:border-neutral-700 bg-gradient-to-r from-primary-50 to-success-50 dark:from-primary-900/20 dark:to-success-900/20 rounded-t-2xl relative">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center space-x-2 text-primary-600 hover:text-primary-800 font-medium focus:outline-none"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            <span>Back</span>
          </button>
          <h2 className="text-xl md:text-2xl font-bold text-neutral-900 dark:text-white mx-auto">MediGuide Assistant</h2>
          {/* Gemini Pro badge */}
          <div className="absolute right-6 top-4 flex items-center gap-1">
            <span className="bg-gradient-to-r from-blue-500 to-teal-400 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md flex items-center">Powered by <span className="ml-1 font-bold">Gemini</span></span>
          </div>
        </div>
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 bg-gradient-to-b from-neutral-50/50 to-white dark:from-neutral-800/50 dark:to-neutral-800">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} items-end`}
            >
              {msg.sender === 'bot' && (
                <div className="mr-2 flex flex-col items-center">
                  <UserAvatar user={{ name: BOT.name }} size="sm" />
                </div>
              )}
              <div
                className={`max-w-[75%] px-4 py-3 rounded-xl text-sm shadow-md break-words relative ${
                  msg.sender === 'user'
                    ? 'bg-primary-600 text-white rounded-br-md'
                    : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 rounded-bl-md'
                }`}
              >
                {msg.sender === 'bot' && (
                  <div className="font-semibold text-primary-700 dark:text-primary-300 mb-1 flex items-center gap-1">
                    MediGuide Assistant
                  </div>
                )}
                <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
                <div className="text-xs text-neutral-400 mt-1 text-right">{msg.timestamp}</div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 mt-2">
              <UserAvatar user={{ name: BOT.name }} size="sm" />
              <span className="text-sm text-neutral-600 dark:text-neutral-400 font-medium animate-pulse">MediGuide is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        {/* Input Area */}
        <div className="p-4 border-t border-neutral-100 dark:border-neutral-700 bg-white dark:bg-neutral-800 rounded-b-2xl">
          <div className="flex items-center gap-2">
            <textarea
              className="flex-1 px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none min-h-[44px] max-h-32"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              disabled={isLoading}
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;