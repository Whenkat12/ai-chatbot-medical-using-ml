import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Bell, 
  Moon, 
  Sun, 
  Globe, 
  Shield, 
  Download, 
  Trash2,
  Eye,
  EyeOff,
  Save
} from 'lucide-react';
import BackButton from '../components/BackButton';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
      reminders: true,
      appointments: true,
      chatUpdates: false
    },
    appearance: {
      theme: 'light',
      fontSize: 'medium',
      language: 'en'
    },
    privacy: {
      shareData: false,
      analytics: true,
      marketing: false
    },
    account: {
      twoFactor: false,
      sessionTimeout: '30'
    }
  });

  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveSettings = () => {
    // Here you would typically save to backend
    console.log('Saving settings:', settings);
    alert('Settings saved successfully!');
  };

  const handleChangePassword = () => {
    if (passwordData.new !== passwordData.confirm) {
      alert('New passwords do not match');
      return;
    }
    if (passwordData.new.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }
    // Here you would typically update password via API
    console.log('Changing password');
    alert('Password changed successfully!');
    setPasswordData({ current: '', new: '', confirm: '' });
  };

  const handleExportData = () => {
    // Mock data export
    const data = {
      profile: 'User profile data...',
      chatHistory: 'Chat history data...',
      appointments: 'Appointment data...',
      reminders: 'Reminder data...'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medichat-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // Here you would typically call delete account API
      console.log('Deleting account');
      alert('Account deletion request submitted. You will receive a confirmation email.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <BackButton />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
          <p className="text-subtleAccent mt-2">Manage your account preferences and privacy settings</p>
        </div>
        
        <button
          onClick={handleSaveSettings}
          className="flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200"
        >
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </button>
      </div>

      {/* Notifications */}
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-neutral-900">Notifications</h3>
            <p className="text-subtleAccent">Choose how you want to be notified</p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', description: 'Receive notifications via email' },
            { key: 'push', label: 'Push Notifications', description: 'Receive browser push notifications' },
            { key: 'sms', label: 'SMS Notifications', description: 'Receive text message notifications' },
            { key: 'reminders', label: 'Medication Reminders', description: 'Get notified about medication times' },
            { key: 'appointments', label: 'Appointment Reminders', description: 'Get notified about upcoming appointments' },
            { key: 'chatUpdates', label: 'Chat Updates', description: 'Receive notifications for chat responses' }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4 bg-neutral-200 rounded-lg">
              <div>
                <h4 className="font-medium text-neutral-900">{item.label}</h4>
                <p className="text-sm text-subtleAccent">{item.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications[item.key]}
                  onChange={(e) => handleSettingChange('notifications', item.key, e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-purple-100 p-2 rounded-lg">
            {settings.appearance.theme === 'dark' ? (
              <Moon className="h-6 w-6 text-purple-600" />
            ) : (
              <Sun className="h-6 w-6 text-purple-600" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Appearance</h3>
            <p className="text-gray-600">Customize how MediChat looks and feels</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">Theme</label>
            <select
              value={settings.appearance.theme}
              onChange={(e) => handleSettingChange('appearance', 'theme', e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">Font Size</label>
            <select
              value={settings.appearance.fontSize}
              onChange={(e) => handleSettingChange('appearance', 'fontSize', e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">Language</label>
            <select
              value={settings.appearance.language}
              onChange={(e) => handleSettingChange('appearance', 'language', e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        </div>
      </div>

      {/* Privacy & Security */}
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-success-500/10 p-2 rounded-lg">
            <Shield className="h-6 w-6 text-success-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-neutral-900">Privacy & Security</h3>
            <p className="text-subtleAccent">Control your data and security preferences</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Privacy Settings */}
          <div className="space-y-4">
            {[
              { key: 'shareData', label: 'Share Anonymous Data', description: 'Help improve our services by sharing anonymous usage data' },
              { key: 'analytics', label: 'Analytics', description: 'Allow us to collect analytics to improve user experience' },
              { key: 'marketing', label: 'Marketing Communications', description: 'Receive promotional emails and updates' }
            ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4 bg-neutral-200 rounded-lg">
                <div>
                <h4 className="font-medium text-neutral-900">{item.label}</h4>
                <p className="text-sm text-subtleAccent">{item.description}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.privacy[item.key]}
                    onChange={(e) => handleSettingChange('privacy', item.key, e.target.checked)}
                    className="sr-only peer"
                  />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            ))}
          </div>

          {/* Security Settings */}
          <div className="border-t border-neutral-200 pt-6">
            <h4 className="font-semibold text-neutral-900 mb-4">Security Settings</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 bg-neutral-200 rounded-lg">
                <div>
                  <h5 className="font-medium text-neutral-900">Two-Factor Authentication</h5>
                  <p className="text-sm text-subtleAccent">Add an extra layer of security</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.account.twoFactor}
                    onChange={(e) => handleSettingChange('account', 'twoFactor', e.target.checked)}
                    className="sr-only peer"
                  />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-900 mb-2">Session Timeout (minutes)</label>
                <select
                  value={settings.account.sessionTimeout}
                  onChange={(e) => handleSettingChange('account', 'sessionTimeout', e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
        <h3 className="text-xl font-bold text-neutral-900 mb-6">Change Password</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">Current Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={passwordData.current}
                onChange={(e) => handlePasswordChange('current', e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">New Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={passwordData.new}
              onChange={(e) => handlePasswordChange('new', e.target.value)}
            className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">Confirm New Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={passwordData.confirm}
              onChange={(e) => handlePasswordChange('confirm', e.target.value)}
            className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Confirm new password"
            />
          </div>
        </div>

        <button
          onClick={handleChangePassword}
          className="mt-6 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200"
        >
          Change Password
        </button>
      </div>

      {/* Data Management */}
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
        <h3 className="text-xl font-bold text-neutral-900 mb-6">Data Management</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <div className="flex items-center space-x-3 mb-3">
              <Download className="h-6 w-6 text-primary" />
              <h4 className="font-semibold text-neutral-900">Export Your Data</h4>
            </div>
            <p className="text-sm text-subtleAccent mb-4">
              Download a copy of all your data including profile, chat history, appointments, and reminders.
            </p>
            <button
              onClick={handleExportData}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/80 transition-all duration-200"
            >
              Export Data
            </button>
          </div>

          <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg">
            <div className="flex items-center space-x-3 mb-3">
              <Trash2 className="h-6 w-6 text-accent" />
              <h4 className="font-semibold text-neutral-900">Delete Account</h4>
            </div>
            <p className="text-sm text-subtleAccent mb-4">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <button
              onClick={handleDeleteAccount}
            className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent/80 transition-all duration-200"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;