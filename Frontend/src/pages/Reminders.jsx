import React, { useState, useEffect } from 'react';
import ReminderForm from '../components/ReminderForm';
import ReminderList from '../components/ReminderList';
import BackButton from '../components/BackButton';
import { getReminders, deleteReminder, updateReminder } from '../services/api';
import notificationService from '../services/notificationService';
import pushNotificationService from '../services/pushNotificationService';
import { toast } from 'react-toastify';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);

  // Initialize push notifications
  useEffect(() => {
    pushNotificationService.initialize().then(success => {
      if (success) {
        console.log('Push notifications initialized');
  window.alert('Push notifications enabled! You\'ll receive mobile notifications.');
      } else {
        console.warn('Push notifications not available');
  window.alert('Enable notifications to receive mobile reminders');
      }
    });
  }, []);

  // Fetch reminders from backend on mount, fallback to localStorage
  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const data = await getReminders();
        setReminders(data);
      } catch (error) {
        console.warn('Backend failed, loading from localStorage:', error);
        // Fallback to localStorage
        const localReminders = JSON.parse(localStorage.getItem('localReminders') || '[]');
        setReminders(localReminders);
        if (localReminders.length > 0) {
          window.alert('Loaded reminders from local storage');
        }
      }
    };
    fetchReminders();
  }, []);

  const handleReminderAdded = async (newReminder) => {
    try {
      // Add the new reminder to the local state immediately
      setReminders(prev => [newReminder, ...prev]);
      
      // Update localStorage
      const existingReminders = JSON.parse(localStorage.getItem('localReminders') || '[]');
      const updatedReminders = [newReminder, ...existingReminders];
      localStorage.setItem('localReminders', JSON.stringify(updatedReminders));
      
      // Also try to fetch from backend to sync
      try {
        const data = await getReminders();
        setReminders(data);
      } catch (error) {
        console.warn('Failed to sync with backend, using local reminder');
      }
    } catch (error) {
  window.alert('Failed to add reminder.');
    }
    setShowForm(false);
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this reminder?')) {
      try {
        // await deleteReminder(id);
        setReminders(prev => prev.filter(r => r.id !== id));
      } catch (error) {
        console.error('Error deleting reminder:', error);
      }
    }
  };

  const handleToggle = async (id) => {
    try {
      const reminder = reminders.find(r => r.id === id);
      const updatedReminder = {
        ...reminder,
        isActive: !reminder.isActive
      };
      
      // await updateReminder(id, updatedReminder);
      setReminders(prev => 
        prev.map(r => r.id === id ? updatedReminder : r)
      );
    } catch (error) {
      console.error('Error toggling reminder:', error);
    }
  };

  // Clear all reminders handler
  const handleClearAll = async () => {
    try {
      // Try to clear from backend if reminders exist there
      let backendCleared = false;
      try {
        // If reminders have _id, try to delete each from backend
        if (reminders && reminders.length > 0 && reminders[0]._id) {
          await Promise.all(reminders.map(r => deleteReminder(r._id)));
          backendCleared = true;
        }
      } catch (e) {
        // Ignore backend errors, fallback to local
      }
      // Always clear from localStorage
      localStorage.removeItem('localReminders');
      setReminders([]);
      toast.success(backendCleared ? 'All reminders cleared!' : 'All local reminders cleared!');
    } catch (e) {
      toast.error('Failed to clear reminders');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <BackButton />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Medication Reminders</h1>
          <p className="text-subtleAccent mt-2">
            Manage your medication schedule and never miss a dose
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded"
            onClick={handleClearAll}
            disabled={reminders.length === 0}
          >
            Clear All
          </button>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingReminder(null);
            }}
            className="bg-primary-500 text-white px-6 py-3 rounded-lg hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 font-medium"
          >
            {showForm ? 'Cancel' : 'Add New Reminder'}
          </button>
        </div>
      </div>

      {showForm && (
        <ReminderForm
          onReminderAdded={handleReminderAdded}
          editingReminder={editingReminder}
        />
      )}

      <ReminderList
        reminders={reminders}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggle={handleToggle}
      />
    </div>
  );
};

export default Reminders;