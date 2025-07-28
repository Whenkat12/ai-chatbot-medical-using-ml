// src/components/SymptomChat.jsx
import React from 'react';
import { sendSymptomQuery } from '../services/api';
import AIChat from './AIChat'; // make sure this file exists and path is correct

const SymptomChat = () => (
  <AIChat
    title="Symptom Checker"
    placeholder="Describe your symptoms..."
    sendQuery={sendSymptomQuery}
  />
);

export default SymptomChat;
