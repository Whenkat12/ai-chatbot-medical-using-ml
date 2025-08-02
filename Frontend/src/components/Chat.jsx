import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Send } from 'lucide-react';
import UserAvatar from './UserAvatar';
import ChatFeedback from './ChatFeedback';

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
      const botMessage = {
        id: Date.now() + 1,
        text: data.response || 'Sorry, I could not process your request.',
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, there was an error connecting to the assistant.',
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, errorMessage]);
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

  const getLatestBotIndex = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender === 'bot') return i;
    }
    return -1;
  };

  const latestBotIndex = getLatestBotIndex();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-100 py-4 px-2 md:px-0">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md border border-neutral-200 flex flex-col h-[75vh]">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-neutral-200 bg-primary rounded-t-2xl">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center space-x-2 text-white hover:text-neutral-100 font-medium focus:outline-none"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            <span>Back</span>
          </button>
          <h2 className="text-xl md:text-2xl font-bold text-white mx-auto">MediGuide Assistant</h2>
          <div className="hidden md:block" />
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg, index) => {
            const isLatestBotMessage = msg.sender === 'bot' && index === latestBotIndex;

            return (
              <div
                key={msg.id}
                className={`flex w-full animate-fade-in ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                } items-end`}
              >
                {msg.sender === 'bot' && (
                  <div className="mr-2 flex flex-col items-center">
                    <UserAvatar user={{ name: BOT.name }} size="sm" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] px-4 py-2 rounded-xl text-sm shadow break-words relative ${
                    msg.sender === 'user'
                      ? 'ml-auto bg-primary-500 text-white rounded-br-none'
                      : 'mr-auto bg-neutral-150 text-neutral-900 rounded-bl-none'
                  }`}
                >
                  {msg.sender === 'bot' && (
                    <div className="font-semibold text-primary mb-1 flex items-center gap-1">
                      MediGuide Assistant
                    </div>
                  )}
                  <div
                    style={{
                      whiteSpace: 'pre-line',
                      lineHeight: msg.sender === 'bot' ? 1.6 : undefined,
                    }}
                    className={msg.sender === 'bot' ? 'text-sm leading-relaxed' : ''}
                  >
                    {msg.sender === 'bot' ? (
                      <div className="prose prose-sm max-w-none">
                        {msg.text
                          // Remove markdown symbols
                          .replace(/\*\*/g, '')  // Remove bold
                          .replace(/\*/g, '')    // Remove italic
                          .replace(/### /g, '')  // Remove headers
                          .replace(/## /g, '')   // Remove headers
                          .replace(/# /g, '')    // Remove headers
                          // Clean up bullet points
                          .replace(/^\* /gm, '• ')
                          .replace(/^- /gm, '• ')
                          // Add spacing after periods for better readability
                          .replace(/\. /g, '. ')
                          // Split into paragraphs for better spacing
                          .split('\n\n')
                          .map((paragraph, index) => (
                            <p key={index} className="mb-3 last:mb-0">
                              {paragraph}
                            </p>
                          ))}
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                  <div className="text-xs text-neutral-400 mt-1 text-right">{msg.timestamp}</div>

                  {isLatestBotMessage && (
                    <ChatFeedback
                      messageId={msg.id}
                      onFeedback={(id, type) =>
                        console.log(`Feedback for message ${id}: ${type}`)
                      }
                    />
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center space-x-2 mt-2 animate-fade-in">
              <UserAvatar user={{ name: BOT.name }} size="sm" />
              <span className="text-sm text-neutral-500 font-medium animate-pulse">
                MediGuide is typing...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="sticky bottom-0 left-0 w-full bg-white border-t border-neutral-200 rounded-b-2xl p-4">
          <div className="flex items-center gap-2">
            <textarea
              className="flex-1 px-4 py-2 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none min-h-[40px] max-h-32 text-sm"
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
              className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-full transition-all duration-200 font-medium shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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
