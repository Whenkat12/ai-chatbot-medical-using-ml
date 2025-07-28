import React, { useState, useEffect } from 'react';
import { MessageCircle, Bot, User, Search, Calendar, Filter, Download, Trash2 } from 'lucide-react';
import BackButton from '../components/BackButton';

const ChatHistory = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Mock data for chat history
  useEffect(() => {
    const mockConversations = [
      {
        id: 1,
        date: '2024-01-15',
        time: '10:30 AM',
        title: 'Headache and Fever Symptoms',
        messageCount: 8,
        messages: [
          {
            id: 1,
            text: "Hello! I'm experiencing a headache and mild fever. What should I do?",
            sender: 'user',
            timestamp: '10:30 AM'
          },
          {
            id: 2,
            text: "I understand you're experiencing a headache and mild fever. These symptoms can be concerning. Can you tell me more about when these symptoms started and their severity?",
            sender: 'bot',
            timestamp: '10:31 AM'
          },
          {
            id: 3,
            text: "They started yesterday evening. The headache is moderate and the fever is around 100.2°F",
            sender: 'user',
            timestamp: '10:32 AM'
          },
          {
            id: 4,
            text: "Thank you for the details. Based on your symptoms, here are some general recommendations: 1) Stay hydrated, 2) Get plenty of rest, 3) Consider over-the-counter fever reducers if appropriate, 4) Monitor your symptoms. If your fever rises above 102°F or symptoms worsen, please consult a healthcare provider.",
            sender: 'bot',
            timestamp: '10:33 AM'
          }
        ]
      },
      {
        id: 2,
        date: '2024-01-12',
        time: '2:15 PM',
        title: 'Medication Side Effects',
        messageCount: 6,
        messages: [
          {
            id: 1,
            text: "I'm taking a new medication and experiencing some side effects. Is this normal?",
            sender: 'user',
            timestamp: '2:15 PM'
          },
          {
            id: 2,
            text: "I understand your concern about medication side effects. Can you tell me what medication you're taking and what specific side effects you're experiencing?",
            sender: 'bot',
            timestamp: '2:16 PM'
          }
        ]
      },
      {
        id: 3,
        date: '2024-01-10',
        time: '9:45 AM',
        title: 'General Health Questions',
        messageCount: 12,
        messages: [
          {
            id: 1,
            text: "I have some general questions about maintaining good health.",
            sender: 'user',
            timestamp: '9:45 AM'
          },
          {
            id: 2,
            text: "I'd be happy to help with your health questions! What specific aspects of health maintenance would you like to discuss?",
            sender: 'bot',
            timestamp: '9:46 AM'
          }
        ]
      }
    ];
    setConversations(mockConversations);
  }, []);

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.messages.some(msg => msg.text.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDate = !filterDate || conv.date === filterDate;
    return matchesSearch && matchesDate;
  });

  const handleDeleteConversation = (id) => {
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      setConversations(prev => prev.filter(conv => conv.id !== id));
      if (selectedConversation?.id === id) {
        setSelectedConversation(null);
      }
    }
  };

  const exportConversation = (conversation) => {
    const content = conversation.messages.map(msg => 
      `[${msg.timestamp}] ${msg.sender === 'user' ? 'You' : 'MediGuide'}: ${msg.text}`
    ).join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${conversation.date}-${conversation.title.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <BackButton />
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Chat History</h1>
          <p className="text-gray-600 mt-2">Review your previous conversations with MediGuide</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)]">
        {/* Conversations List */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
          {/* Search and Filter */}
          <div className="p-6 border-b border-gray-100">
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No conversations found</p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedConversation?.id === conversation.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-800 truncate">{conversation.title}</h3>
                        <div className="flex items-center space-x-2 mt-1 text-sm text-gray-500">
                          <span>{new Date(conversation.date).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{conversation.time}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {conversation.messageCount} messages
                        </p>
                      </div>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteConversation(conversation.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors duration-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Conversation Detail */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">{selectedConversation.title}</h2>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(selectedConversation.date).toLocaleDateString()} at {selectedConversation.time}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => exportConversation(selectedConversation)}
                    className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {selectedConversation.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start space-x-3 ${
                      message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      message.sender === 'user' 
                        ? 'bg-blue-600' 
                        : 'bg-gray-100'
                    }`}>
                      {message.sender === 'user' ? (
                        <User className="h-4 w-4 text-white" />
                      ) : (
                        <Bot className="h-4 w-4 text-gray-600" />
                      )}
                    </div>
                    
                    <div className={`flex-1 max-w-xs sm:max-w-md lg:max-w-lg ${
                      message.sender === 'user' ? 'text-right' : 'text-left'
                    }`}>
                      <div className={`inline-block p-3 rounded-lg ${
                        message.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}>
                        <p className="text-sm leading-relaxed">{message.text}</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{message.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Select a Conversation</h3>
                <p className="text-gray-600">Choose a conversation from the list to view its details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;