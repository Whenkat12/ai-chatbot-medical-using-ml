import React, { Component, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import notificationService from './services/notificationService';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
// import Toast from './components/Toast';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Chat from './components/Chat';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ChatHistory from './pages/ChatHistory';
import AppointmentHistory from './pages/AppointmentHistory';
import EditReminders from './pages/EditReminders';
import Settings from './pages/Settings';

import Appointments from './pages/Appointments';
import Reminders from './pages/Reminders';
import AboutUs from './pages/AboutUs';
import HospitalFinder from './pages/HospitalFinder';
import MedicalChatbot from './components/MedicalChatbot';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// ErrorBoundary component to catch errors
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    // You can log error info here if needed
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return <div style={{ color: 'red', padding: 20 }}>Something went wrong: {this.state.error && this.state.error.toString()}</div>;
    }
    return this.props.children;
  }
}

function App() {
  // Initialize notification service on app start
  useEffect(() => {
    notificationService.initialize().then(success => {
      if (success) {
        console.log('Notification service initialized successfully');
      } else {
        console.warn('Notification service initialization failed');
      }
    });
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 transition-colors duration-300">
              <Navbar />
              <main className="container mx-auto px-4 py-8">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/home" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/about-us" element={<AboutUs />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  
                  {/* Protected Routes */}
                  <Route 
                    path="/" 
                    element={
                      <ProtectedRoute>
                        <Navigate to="/dashboard" replace />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/dashboard" 
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin-dashboard" 
                    element={
                      <ProtectedRoute>
                        <AdminDashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/chat" 
                    element={
                      <ProtectedRoute>
                        <>
                          <Chat />
                          <MedicalChatbot />
                        </>
                      </ProtectedRoute>
                    } 
                  />

                  <Route 
                    path="/appointments" 
                    element={
                      <ProtectedRoute>
                        <Appointments />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/reminders" 
                    element={
                      <ProtectedRoute>
                        <Reminders />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/find-hospitals" 
                    element={
                      <ProtectedRoute>
                        <HospitalFinder />
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Profile and User Management Routes */}
                  <Route 
                    path="/profile" 
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/chat-history" 
                    element={
                      <ProtectedRoute>
                        <ChatHistory />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/appointment-history" 
                    element={
                      <ProtectedRoute>
                        <AppointmentHistory />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/edit-reminders" 
                    element={
                      <ProtectedRoute>
                        <EditReminders />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/settings" 
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Catch all route - redirect to home for unauthenticated users */}
                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
              </main>
              
              {/* Global components */}
              {/* <Toast /> */}
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;