import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('mediguide_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('mediguide_token');
      localStorage.removeItem('mediguide_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const loginUser = async (email, password) => {
  try {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);
    const response = await api.post('/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error('Login failed. Please try again.');
  }
};

export const registerUser = async (name, email, password) => {
  try {
    const response = await api.post('/auth/register', { username: name, email, password });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error('Registration failed. Please try again.');
  }
};

// User Profile API
export const getUserProfile = async () => {
  try {
    const response = await api.get('/user/profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

export const updateUserProfile = async (profileData) => {
  try {
    const response = await api.put('/user/profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Chat History API
export const getChatHistory = async () => {
  try {
    const response = await api.get('/chat/history');
    return response.data;
  } catch (error) {
    console.error('Error fetching chat history:', error);
    throw error;
  }
};

export const deleteChatConversation = async (conversationId) => {
  try {
    const response = await api.delete(`/chat/history/${conversationId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting chat conversation:', error);
    throw error;
  }
};

// Chat API
export const sendMessage = async (message) => {
  try {
    const response = await api.post('/chat', { message });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Symptom Checker API
export const checkSymptoms = async (symptoms) => {
  try {
    const response = await api.post('/symptoms/check', { symptoms });
    return response.data;
  } catch (error) {
    console.error('Error checking symptoms:', error);
    throw error;
  }
};

// Appointment API
export const bookAppointment = async (appointmentData) => {
  try {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  } catch (error) {
    console.error('Error booking appointment:', error);
    throw error;
  }
};

export const getAppointments = async () => {
  try {
    const response = await api.get('/appointments');
    return response.data;
  } catch (error) {
    console.error('Error fetching appointments:', error);
    throw error;
  }
};

export const getAppointmentHistory = async () => {
  try {
    const response = await api.get('/appointments/history');
    return response.data;
  } catch (error) {
    console.error('Error fetching appointment history:', error);
    throw error;
  }
};

export const deleteAppointment = async (id) => {
  try {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
};

// Medication Reminders API
export const createReminder = async (reminderData) => {
  try {
    const response = await api.post('/api/reminders', reminderData);
    return response.data;
  } catch (error) {
    console.error('Error creating reminder:', error);
    throw error;
  }
};

export const getReminders = async () => {
  try {
    const response = await api.get('/api/reminders');
    return response.data;
  } catch (error) {
    console.error('Error fetching reminders:', error);
    throw error;
  }
};

export const updateReminder = async (id, reminderData) => {
  try {
    const response = await api.put(`/reminders/${id}`, reminderData);
    return response.data;
  } catch (error) {
    console.error('Error updating reminder:', error);
    throw error;
  }
};

export const deleteReminder = async (id) => {
  try {
    const response = await api.delete(`/reminders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting reminder:', error);
    throw error;
  }
};

export const analyzeSymptoms = async (symptoms) => {
  const response = await api.post('/symptoms/analyze', { symptoms });
  return response.data;
};

export const getNearbyHospitals = async (location) => {
  const response = await api.get(`/hospitals/nearby?location=${encodeURIComponent(location)}`);
  return response.data;
};

export const logChat = async (message, response) => {
  const responseObj = await api.post('/chatbot/log', { message, response });
  return responseObj.data;
};

// AI Chatbot API
export const sendMedicalQuery = async (query) => {
  try {
    const res = await api.post('/api/medical-bot', { query });
    return res.data.response;
  } catch (error) {
    console.error('Error sending medical query:', error);
    throw new Error('Unable to reach medical assistant.');
  }
};

export const sendSymptomQuery = async (query) => {
  try {
    const res = await api.post('/api/symptom-checker', { query });
    return res.data.response;
  } catch (error) {
    console.error('Error sending symptom query:', error);
    throw new Error('Unable to reach symptom checker.');
  }
};

export const sendHelpQuery = async (query) => {
  try {
    const res = await api.post('/api/help-bot', { query });
    return res.data.response;
  } catch (error) {
    console.error('Error sending help query:', error);
    throw new Error('Unable to reach help bot.');
  }
};

export const requestOtp = async (email) => {
  try {
    const response = await api.post('/auth/request-otp', { email });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error('OTP request failed. Please try again.');
  }
};

export const verifyOtp = async (email, otp) => {
  try {
    const response = await api.post('/auth/verify-otp', { email, otp });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error('OTP verification failed. Please try again.');
  }
};

export default api;