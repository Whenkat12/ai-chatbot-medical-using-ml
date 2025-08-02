import React, { useState } from 'react';
import { Pill, Clock, Calendar, Edit2, Trash2, Bell, BellOff, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const ReminderList = ({ reminders, onEdit, onDelete, onToggle }) => {
  const [filter, setFilter] = useState('all');
  const [loadingActions, setLoadingActions] = useState({});

  const handleTakeMedication = async (reminderId) => {
    setLoadingActions(prev => ({ ...prev, [reminderId]: true }));
    
    try {
      const response = await fetch('http://localhost:8000/api/reminders/mark-taken', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          reminderId: reminderId,
          action: 'take'
        })
      });

      if (response.ok) {
        toast.success('Medication marked as taken!');
        // Refresh reminders or update local state
      } else {
        toast.error('Failed to mark medication as taken');
      }
    } catch (error) {
      console.error('Error marking medication as taken:', error);
      toast.error('Failed to mark medication as taken');
    } finally {
      setLoadingActions(prev => ({ ...prev, [reminderId]: false }));
    }
  };

  const handleSnoozeReminder = async (reminderId) => {
    setLoadingActions(prev => ({ ...prev, [reminderId]: true }));
    
    try {
      const response = await fetch('http://localhost:8000/api/reminders/snooze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          reminderId: reminderId,
          action: 'snooze',
          snoozeMinutes: 15
        })
      });

      if (response.ok) {
        toast.success('Reminder snoozed for 15 minutes');
      } else {
        toast.error('Failed to snooze reminder');
      }
    } catch (error) {
      console.error('Error snoozing reminder:', error);
      toast.error('Failed to snooze reminder');
    } finally {
      setLoadingActions(prev => ({ ...prev, [reminderId]: false }));
    }
  };

  const filteredReminders = reminders.filter(reminder => {
    if (filter === 'active') return reminder.isActive !== false;
    if (filter === 'inactive') return reminder.isActive === false;
    return true;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTimes = (times) => {
    return times.map(time => {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    }).join(', ');
  };

  const getFrequencyLabel = (frequency) => {
    const labels = {
      once: 'Once daily',
      twice: 'Twice daily',
      three: 'Three times daily',
      four: 'Four times daily',
      custom: 'Custom schedule'
    };
    return labels[frequency] || frequency;
  };

  const isExpired = (endDate) => {
    if (!endDate) return false;
    const endDateTime = new Date(endDate);
    const now = new Date();
    
    // If end date is in the future, it's not expired
    if (endDateTime > now) return false;
    
    // If end date is today, check if the time has passed
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDateOnly = new Date(endDate);
    endDateOnly.setHours(0, 0, 0, 0);
    
    // If end date is today, it's not expired until the end of the day
    if (endDateOnly.getTime() === today.getTime()) {
      return false; // Don't mark as expired on the end date
    }
    
    // Only mark as expired if end date has completely passed
    return endDateTime < now;
  };

  const isDue = (reminder) => {
    if (!reminder.isActive) return false;
    
    const now = new Date();
    const times = reminder.times || [];
    
    for (const time of times) {
      const [hours, minutes] = time.split(':');
      const reminderTime = new Date();
      reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      // Check if it's within 30 minutes of the scheduled time
      const timeDiff = Math.abs(reminderTime.getTime() - now.getTime());
      const thirtyMinutes = 30 * 60 * 1000;
      
      if (timeDiff <= thirtyMinutes) {
        return true;
      }
    }
    
    return false;
  };

  if (reminders.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <div className="bg-neutral-200 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <Pill className="h-8 w-8 text-subtleAccent" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-900 mb-2">No Reminders Yet</h3>
        <p className="text-subtleAccent">
          Create your first medication reminder to get started with tracking your health routine.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">Your Medication Reminders</h3>
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
            {reminders.length} reminder{reminders.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'inactive', label: 'Inactive' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                filter === tab.key
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reminders List */}
      <div className="space-y-4">
        {filteredReminders.map((reminder) => (
          <div
            key={reminder.id}
            className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition-all duration-200 hover:shadow-md ${
              reminder.isActive === false ? 'opacity-60' : ''
            } ${isExpired(reminder.endDate) ? 'border-orange-200 bg-orange-50' : ''}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`p-2 rounded-lg ${
                    reminder.isActive === false 
                      ? 'bg-gray-100' 
                      : isExpired(reminder.endDate)
                        ? 'bg-orange-100'
                        : 'bg-teal-100'
                  }`}>
                    <Pill className={`h-5 w-5 ${
                      reminder.isActive === false 
                        ? 'text-gray-500' 
                        : isExpired(reminder.endDate)
                          ? 'text-orange-600'
                          : 'text-teal-600'
                    }`} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800">
                      {reminder.medicineName}
                    </h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center space-x-1">
                        <span className="font-medium">Dosage:</span>
                        <span>{reminder.dosage}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span className="font-medium">Frequency:</span>
                        <span>{getFrequencyLabel(reminder.frequency)}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span><strong>Times:</strong> {formatTimes(reminder.times)}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>
                      <strong>Duration:</strong> {formatDate(reminder.startDate)}
                      {reminder.endDate && ` - ${formatDate(reminder.endDate)}`}
                    </span>
                  </div>
                </div>

                {reminder.notes && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-4">
                    <p className="text-sm text-gray-700">
                      <strong>Notes:</strong> {reminder.notes}
                    </p>
                  </div>
                )}

                {isExpired(reminder.endDate) && (
                  <div className="bg-orange-100 border border-orange-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-orange-800 font-medium">
                      This reminder has expired and is no longer active.
                    </p>
                  </div>
                )}

                {isDue(reminder) && reminder.isActive && (
                  <div className="bg-green-100 border border-green-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-5 w-5 text-green-600" />
                        <p className="text-sm text-green-800 font-medium">
                          Time to take your medication!
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleTakeMedication(reminder.id)}
                          disabled={loadingActions[reminder.id]}
                          className="bg-green-600 text-white px-3 py-1 rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors duration-200 flex items-center space-x-1"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Take Now</span>
                        </button>
                        <button
                          onClick={() => handleSnoozeReminder(reminder.id)}
                          disabled={loadingActions[reminder.id]}
                          className="bg-gray-600 text-white px-3 py-1 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors duration-200"
                        >
                          Snooze
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => onToggle && onToggle(reminder.id)}
                  className={`p-2 rounded-lg transition-colors duration-200 ${
                    reminder.isActive === false
                      ? 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                      : 'text-teal-600 hover:bg-teal-50'
                  }`}
                  title={reminder.isActive === false ? 'Enable reminder' : 'Disable reminder'}
                >
                  {reminder.isActive === false ? (
                    <BellOff className="h-5 w-5" />
                  ) : (
                    <Bell className="h-5 w-5" />
                  )}
                </button>

                <button
                  onClick={() => onEdit && onEdit(reminder)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                  title="Edit reminder"
                >
                  <Edit2 className="h-5 w-5" />
                </button>

                <button
                  onClick={() => onDelete && onDelete(reminder.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  title="Delete reminder"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredReminders.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="bg-gray-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Pill className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              No {filter} reminders found
            </h3>
            <p className="text-gray-600">
              {filter === 'active' 
                ? 'All your reminders are currently inactive.'
                : filter === 'inactive'
                  ? 'You don\'t have any inactive reminders.'
                  : 'No reminders match your current filter.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReminderList;