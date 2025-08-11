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
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new window.MediaRecorder(stream);
      setMediaRecorder(recorder);
      setAudioChunks([]);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) setAudioChunks((prev) => [...prev, e.data]);
      };
      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        handleSendAudio(audioBlob);
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      alert('Could not start recording.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleSendAudio = async (audioBlob) => {
    setIsLoading(true);
    const userMessage = {
      id: Date.now(),
      text: '[Voice message]',
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      audio: URL.createObjectURL(audioBlob)
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    // TODO: Send audioBlob to backend if needed
    setIsLoading(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const userMessage = {
      id: Date.now(),
      text: `[File] ${file.name}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      file: file
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    // TODO: Upload file to backend if needed
  };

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
    <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-neutral-100 py-0 px-0">
      <div className="w-full h-screen max-w-none bg-white rounded-none shadow-none border-none flex flex-col">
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
                  className={`max-w-[85%] px-4 py-2 rounded-xl text-base shadow break-words relative ${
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
                    className={msg.sender === 'bot' ? 'text-base leading-relaxed' : ''}
                  >
                    {msg.sender === 'bot' ? (
                      <div className="prose prose-base max-w-none">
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
        <div className="sticky bottom-0 left-0 w-full bg-white border-t border-neutral-200 rounded-b-none p-4">
          <div className="flex items-center gap-2">
            <button
              onClick={startRecording}
              disabled={isRecording || isLoading}
              className={`bg-primary-100 hover:bg-primary-200 text-primary-700 px-2 py-2 rounded-full transition-all duration-200 font-medium shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${isRecording ? 'animate-pulse' : ''}`}
              title="Record voice message"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75v1.5m0 0a3.75 3.75 0 01-3.75-3.75h0a3.75 3.75 0 017.5 0h0A3.75 3.75 0 0112 20.25zm0 0V18.75m0-6.75a3 3 0 003-3V6a3 3 0 10-6 0v3a3 3 0 003 3z" />
              </svg>
            </button>
            <input
              type="file"
              accept="image/*,application/pdf,.doc,.docx,.txt,.zip,.rar,.mp3,.wav"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple={false}
            />
            <button
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              disabled={isLoading}
              className="bg-primary-100 hover:bg-primary-200 text-primary-700 px-2 py-2 rounded-full transition-all duration-200 font-medium shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              title="Attach file"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A3.75 3.75 0 0012 1.5a3.75 3.75 0 00-3.75 3.75V9m7.5 0v6A3.75 3.75 0 0112 18.75a3.75 3.75 0 01-3.75-3.75V9m7.5 0a3.75 3.75 0 00-7.5 0" />
              </svg>
            </button>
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
          {isRecording && (
            <div className="text-xs text-primary-700 mt-2">Recording... <button onClick={stopRecording} className="underline ml-2">Stop</button></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
