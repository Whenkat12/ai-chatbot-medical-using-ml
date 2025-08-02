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
        toast.success('Push notifications enabled! You\'ll receive mobile notifications.');
      } else {
        console.warn('Push notifications not available');
        toast.warn('Enable notifications to receive mobile reminders');
      }
    });
  }, []);

  // Mock data for demonstration
  useEffect(() => {
    const mockReminders = [
      {
        id: 1,
        medicineName: 'Vitamin D',
        dosage: '1000 IU',
        frequency: 'once',
        times: ['09:00'],
        startDate: '2024-01-15',
        endDate: '2024-06-15',
        notes: 'Take with breakfast for better absorption',
        isActive: true,
        createdAt: '2024-01-15T08:00:00Z'
      },
      {
        id: 2,
        medicineName: 'Blood Pressure Medication',
        dosage: '10mg',
        frequency: 'twice',
        times: ['08:00', '20:00'],
        startDate: '2024-01-10',
        endDate: '',
        notes: 'Monitor blood pressure weekly',
        isActive: true,
        createdAt: '2024-01-10T07:30:00Z'
      },
      {
        id: 3,
        medicineName: 'Antibiotic Course',
        dosage: '250mg',
        frequency: 'three',
        times: ['08:00', '14:00', '20:00'],
        startDate: '2024-01-01',
        endDate: '2024-01-10',
        notes: 'Complete the full course',
        isActive: false,
        createdAt: '2024-01-01T08:00:00Z'
      }
    ];
    setReminders(mockReminders);
  }, []);

  const handleReminderAdded = (newReminder) => {
    setReminders(prev => [newReminder, ...prev]);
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
            onClick={() => {
              setShowForm(!showForm);
              setEditingReminder(null);
            }}
            className="bg-primary-500 text-white px-6 py-3 rounded-lg hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 font-medium"
          >
            {showForm ? 'Cancel' : 'Add New Reminder'}
          </button>
          
          <button
            onClick={() => {
              if (pushNotificationService.isPushNotificationEnabled()) {
                pushNotificationService.sendTestNotification().then(success => {
                  if (success) {
                    toast.success('Mobile push notification sent! Check your phone.');
                  } else {
                    toast.error('Failed to send push notification');
                  }
                });
              } else {
                toast.warn('Please enable push notifications to test mobile notifications');
              }
            }}
            className="bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 font-medium"
          >
            Test Mobile Notification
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