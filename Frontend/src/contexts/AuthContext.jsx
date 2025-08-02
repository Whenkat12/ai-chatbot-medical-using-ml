import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing token on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('mediguide_token');
    const storedUser = localStorage.getItem('mediguide_user');
    
    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('mediguide_token');
        localStorage.removeItem('mediguide_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      const data = await loginUser(email, password);
      localStorage.setItem('mediguide_token', data.access_token);
      setToken(data.access_token);
      setUser({ email });
      setIsAuthenticated(true);
      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      toast.error(error.message || 'Login failed. Please try again.');
      return { success: false, error: error.message || 'Login failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      setIsLoading(true);
      await registerUser(name, email, password);
      toast.success('Account created successfully! Please log in.');
      return { success: true, message: 'Account created successfully! Please log in.' };
    } catch (error) {
      toast.error(error.message || 'Registration failed. Please try again.');
      return { success: false, error: error.message || 'Registration failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('mediguide_token');
    localStorage.removeItem('mediguide_user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const handleGoogleLogin = async (googleUser) => {
    try {
      setIsLoading(true);
      
      // Store Google user data
      localStorage.setItem('mediguide_token', googleUser.token || 'google_demo_token');
      localStorage.setItem('mediguide_user', JSON.stringify(googleUser));
      
      setToken(googleUser.token || 'google_demo_token');
      setUser(googleUser);
      setIsAuthenticated(true);
      
      toast.success('Google login successful!');
      return { success: true };
    } catch (error) {
      console.error('Google login error:', error);
      toast.error('Google login failed. Please try again.');
      return { success: false, error: 'Google login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    handleGoogleLogin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};