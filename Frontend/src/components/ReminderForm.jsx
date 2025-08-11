import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Pill, Clock, Calendar, Plus, Loader2, CheckCircle, Bell } from 'lucide-react';
import notificationService from '../services/notificationService';
import reminderNotificationService from '../services/reminderNotificationService';
import { createReminder } from '../services/api';

const frequencies = [
  { value: 'once', label: 'Once a day' },
  { value: 'twice', label: 'Twice a day' },
  { value: 'thrice', label: 'Thrice a day' },
  { value: 'custom', label: 'Custom' },
];

function ReminderForm({ onReminderAdded }) {
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    times: [''],
    startDate: '',
    endDate: '',
    notes: ''
  });
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const updateTime = (index, time) => {
    const newTimes = [...formData.times];
    newTimes[index] = time;
    setFormData((prev) => ({
      ...prev,
      times: newTimes,
    }));
  };

  const addTime = () => {
    setFormData((prev) => ({
      ...prev,
      times: [...prev.times, ''],
    }));
  };

  const removeTime = (index) => {
    if (formData.times.length > 1) {
      setFormData((prev) => ({
        ...prev,
        times: prev.times.filter((_, i) => i !== index),
      }));
    }
  };

  useEffect(() => {
    reminderNotificationService.initialize().then((success) => {
      if (success) {
        console.log('Reminder notification service initialized');
  toast.success('Notifications enabled! You will receive reminder notifications.');
      } else {
  toast.info('Enable browser notifications to receive medication reminders!');
      }
    });
    notificationService.initialize().then((success) => {
      if (success) {
        console.log('General notification service initialized');
      }
    });
  }, []);

  const scheduleNotification = (reminder) => {
    if (!notificationService.isNotificationEnabled()) {
  toast.info('Enable browser notifications to receive medication reminders!');
      return;
    }
    notificationService.scheduleRecurringNotification(reminder);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (!formData.medicineName.trim()) {
  toast.error('Please enter a medicine name');
        setIsLoading(false);
        return;
      }
      if (!formData.dosage.trim()) {
  toast.error('Please enter dosage information');
        setIsLoading(false);
        return;
      }
      if (!formData.frequency) {
  toast.error('Please select frequency');
        setIsLoading(false);
        return;
      }
      if (!formData.startDate) {
  toast.error('Please select a start date');
        setIsLoading(false);
        return;
      }
      if (!formData.times[0] || !formData.times[0].trim()) {
  toast.error('Please select at least one reminder time');
        setIsLoading(false);
        return;
      }

      const reminderData = {
        title: formData.medicineName,
        time: formData.startDate + 'T' + formData.times[0] + ':00Z',
        dosage: formData.dosage,
        frequency: formData.frequency,
        times: formData.times.filter((time) => time.trim() !== ''),
        startDate: formData.startDate,
        endDate: formData.endDate,
        notes: formData.notes,
        isActive: true,
      };

      let backendResponse = null;
      try {
        const response = await createReminder(reminderData);
        console.log('Reminder created successfully:', response);
        backendResponse = response;
  toast.success('Reminder created successfully!');
      } catch (backendError) {
        console.error('Backend error:', backendError);
  toast.warn('Backend unavailable, creating local reminder only');
      }

      const newReminder = {
        id: backendResponse?.reminder_id || backendResponse?._id || Date.now().toString(),
        ...formData,
        times: formData.times.filter((time) => time.trim() !== ''),
        createdAt: new Date().toISOString(),
        isActive: true,
      };

      const existingReminders = JSON.parse(localStorage.getItem('localReminders') || '[]');
      existingReminders.push(newReminder);
      localStorage.setItem('localReminders', JSON.stringify(existingReminders));

      reminderNotificationService.scheduleReminder(newReminder);
      scheduleNotification(newReminder);

      onReminderAdded && onReminderAdded(newReminder);
      setSuccess(true);
      setIsLoading(false);

      setTimeout(() => {
        setFormData({
          medicineName: '',
          dosage: '',
          frequency: '',
          times: [''],
          startDate: '',
          endDate: '',
          notes: '',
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
        <div className="flex space-x-3">
          <button
            type="button"
            onClick={() => {
              if (reminderNotificationService.sendTestNotification()) {
                toast.success('Test notification sent! Check your notifications.');
              } else {
                toast.info('Please enable notifications first');
  // ...existing code...
  // Add ToastContainer at the root of the component
  // (If already present in App.jsx, you can remove this)
  return (
    <>
      {/* ...existing form code... */}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
    </>
  );
              }
            }}
            className="flex-1 bg-accent text-white py-3 px-6 rounded-lg hover:bg-accent/80 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Bell className="h-5 w-5" />
            <span>Test Notifications</span>
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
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
        </div>
      </form>
    </div>
  );
}

export default ReminderForm;