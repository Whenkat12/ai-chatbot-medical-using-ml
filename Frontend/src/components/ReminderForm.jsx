import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Pill, Clock, Calendar, Plus, Loader2, CheckCircle, Bell } from 'lucide-react';
import notificationService from '../services/notificationService';

const ReminderForm = ({ onReminderAdded }) => {
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    times: [''],
    startDate: '',
    endDate: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const frequencies = [
    { value: 'once', label: 'Once daily' },
    { value: 'twice', label: 'Twice daily' },
    { value: 'three', label: 'Three times daily' },
    { value: 'four', label: 'Four times daily' },
    { value: 'custom', label: 'Custom schedule' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Update times array based on frequency
    if (name === 'frequency') {
      let timesCount = 1;
      switch (value) {
        case 'twice': timesCount = 2; break;
        case 'three': timesCount = 3; break;
        case 'four': timesCount = 4; break;
        case 'custom': timesCount = formData.times.length; break;
      }
      
      const newTimes = Array.from({ length: timesCount }, (_, i) => 
        formData.times[i] || ''
      );
      
      setFormData(prev => ({
        ...prev,
        times: newTimes
      }));
    }
  };

  const updateTime = (index, time) => {
    const newTimes = [...formData.times];
    newTimes[index] = time;
    setFormData(prev => ({
      ...prev,
      times: newTimes
    }));
  };

  const addTime = () => {
    setFormData(prev => ({
      ...prev,
      times: [...prev.times, '']
    }));
  };

  const removeTime = (index) => {
    if (formData.times.length > 1) {
      setFormData(prev => ({
        ...prev,
        times: prev.times.filter((_, i) => i !== index)
      }));
    }
  };

  // Initialize notification service on mount
  useEffect(() => {
    notificationService.initialize().then(success => {
      if (success) {
        console.log('Notification service initialized');
      } else {
        toast.warn('Enable browser notifications to receive medication reminders!');
      }
    });
  }, []);

  // Helper to schedule notifications using the notification service
  const scheduleNotification = (reminder) => {
    if (!notificationService.isNotificationEnabled()) {
      toast.warn('Enable browser notifications to receive medication reminders!');
      return;
    }
    
    // Schedule recurring notifications
    notificationService.scheduleRecurringNotification(reminder);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Create reminder data
      const reminderData = {
        title: formData.medicineName,
        time: formData.startDate + 'T' + formData.times[0] + ':00Z', // Convert to ISO format
        dosage: formData.dosage,
        frequency: formData.frequency,
        times: formData.times.filter(time => time.trim() !== ''),
        startDate: formData.startDate,
        endDate: formData.endDate,
        notes: formData.notes
      };

      // Send to backend for email/SMS notifications
      try {
        const response = await fetch('http://localhost:8000/api/reminders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}` // Add auth token
          },
          body: JSON.stringify(reminderData)
        });

        if (response.ok) {
          console.log('Reminder sent to backend for notifications');
        } else {
          console.warn('Backend notification setup failed, using local notifications only');
        }
      } catch (backendError) {
        console.warn('Backend unavailable, using local notifications only:', backendError);
      }

      // Create local reminder for UI
      const newReminder = {
        id: Date.now(),
        ...formData,
        times: formData.times.filter(time => time.trim() !== ''),
        createdAt: new Date().toISOString()
      };
      
      // Schedule local notification as fallback
      scheduleNotification(newReminder);
      onReminderAdded && onReminderAdded(newReminder);
      setSuccess(true);
      setIsLoading(false);

      // Reset form
      setTimeout(() => {
        setFormData({
          medicineName: '',
          dosage: '',
          frequency: '',
          times: [''],
          startDate: '',
          endDate: '',
          notes: ''
        });
        setSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Error creating reminder:', error);
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-8 text-center">
        <CheckCircle className="h-12 w-12 text-success-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-neutral-900 mb-2">Reminder Created!</h3>
        <p className="text-subtleAccent">Your medication reminder has been set up successfully.</p>
      </div>
    );
  }

  return (
    <div className="bg-neutral-100 rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-primary p-2 rounded-lg">
          <Plus className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-900">Add New Reminder</h3>
          <p className="text-subtleAccent">Set up a medication reminder schedule</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Medicine Name *
            </label>
            <div className="relative">
              <Pill className="absolute left-3 top-3 h-5 w-5 text-subtleAccent" />
              <input
                type="text"
                name="medicineName"
                value={formData.medicineName}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                placeholder="e.g., Aspirin, Vitamin D"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Dosage *
            </label>
            <input
              type="text"
              name="dosage"
              value={formData.dosage}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="e.g., 100mg, 1 tablet, 2 capsules"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-900 mb-2">
            Frequency *
          </label>
          <select
            name="frequency"
            value={formData.frequency}
            onChange={handleChange}
            required
          className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
          >
            <option value="">Select frequency</option>
            {frequencies.map((freq) => (
              <option key={freq.value} value={freq.value}>
                {freq.label}
              </option>
            ))}
          </select>
        </div>

        {formData.frequency && (
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-3">
              Reminder Times *
            </label>
            <div className="space-y-3">
              {formData.times.map((time, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="flex-1 relative">
                    <Clock className="absolute left-3 top-3 h-5 w-5 text-subtleAccent" />
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => updateTime(index, e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                    />
                  </div>
                  {formData.frequency === 'custom' && formData.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTime(index)}
                    className="p-2 text-accent hover:bg-accent/10 rounded-lg transition-colors duration-200"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            {formData.frequency === 'custom' && (
              <button
                type="button"
                onClick={addTime}
                className="mt-3 flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                <span className="text-sm font-medium">Add another time</span>
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Start Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-5 w-5 text-subtleAccent" />
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              End Date (Optional)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-5 w-5 text-subtleAccent" />
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                min={formData.startDate || new Date().toISOString().split('T')[0]}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-900 mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
          className="w-full px-4 py-3 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            placeholder="Any special instructions or notes..."
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary text-white py-3 px-6 rounded-lg hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Creating Reminder...</span>
            </>
          ) : (
            <>
              <Plus className="h-5 w-5" />
              <span>Create Reminder</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ReminderForm;