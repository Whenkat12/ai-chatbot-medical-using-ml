// src/components/HelpChat.jsx

import React from 'react';
import { sendHelpQuery } from '../services/api';
import AIChat from './AIChat';

const HelpChat = () => (
  <AIChat
    title="App Help Bot"
    placeholder="Ask about the platform or how to use it..."
    sendQuery={sendHelpQuery}
  />
);

export default HelpChat;
