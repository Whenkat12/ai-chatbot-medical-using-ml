import React, { useState, useEffect } from 'react';
import { Pill, Clock, Calendar, Edit2, Trash2, Bell, BellOff, Plus, Save, X } from 'lucide-react';
import BackButton from '../components/BackButton';

const EditReminders = () => {
  const [reminders, setReminders] = useState([]);
  const [editingReminder, setEditingReminder] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Mock data for reminders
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

  const frequencies = [
    { value: 'once', label: 'Once daily' },
    { value: 'twice', label: 'Twice daily' },
    { value: 'three', label: 'Three times daily' },
    { value: 'four', label: 'Four times daily' },
    { value: 'custom', label: 'Custom schedule' }
  ];

  const getFrequencyLabel = (frequency) => {
    const freq = frequencies.find(f => f.value === frequency);
    return freq ? freq.label : frequency;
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

  const handleEdit = (reminder) => {
    setEditingReminder({ ...reminder });
    setShowAddForm(false);
  };

  const handleSave = () => {
    if (editingReminder.id) {
      // Update existing reminder
      setReminders(prev => 
        prev.map(r => r.id === editingReminder.id ? editingReminder : r)
      );
    } else {
      // Add new reminder
      const newReminder = {
        ...editingReminder,
        id: Date.now(),
        createdAt: new Date().toISOString()
      };
      setReminders(prev => [newReminder, ...prev]);
    }
    setEditingReminder(null);
    setShowAddForm(false);
  };

  const handleCancel = () => {
    setEditingReminder(null);
    setShowAddForm(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this reminder?')) {
      setReminders(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleToggle = (id) => {
    setReminders(prev => 
      prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r)
    );
  };

  const handleAddNew = () => {
    setEditingReminder({
      medicineName: '',
      dosage: '',
      frequency: '',
      times: [''],
      startDate: '',
      endDate: '',
      notes: '',
      isActive: true
    });
    setShowAddForm(true);
  };

  const updateEditingField = (field, value) => {
    setEditingReminder(prev => ({
      ...prev,
      [field]: value
    }));

    // Update times array based on frequency
    if (field === 'frequency') {
      let timesCount = 1;
      switch (value) {
        case 'twice': timesCount = 2; break;
        case 'three': timesCount = 3; break;
        case 'four': timesCount = 4; break;
        case 'custom': timesCount = editingReminder.times.length; break;
      }
      
      const newTimes = Array.from({ length: timesCount }, (_, i) => 
        editingReminder.times[i] || ''
      );
      
      setEditingReminder(prev => ({
        ...prev,
        times: newTimes
      }));
    }
  };

  const updateTime = (index, time) => {
    const newTimes = [...editingReminder.times];
    newTimes[index] = time;
    setEditingReminder(prev => ({
      ...prev,
      times: newTimes
    }));
  };

  const addTime = () => {
    setEditingReminder(prev => ({
      ...prev,
      times: [...prev.times, '']
    }));
  };

  const removeTime = (index) => {
    if (editingReminder.times.length > 1) {
      setEditingReminder(prev => ({
        ...prev,
        times: prev.times.filter((_, i) => i !== index)
      }));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <BackButton />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Reminders</h1>
          <p className="text-gray-600 mt-2">Manage your medication reminder schedule</p>
        </div>
        
        <button
          onClick={handleAddNew}
          className="flex items-center space-x-2 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Reminder</span>
        </button>
      </div>

      {/* Edit Form */}
      {(editingReminder || showAddForm) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">
              {editingReminder?.id ? 'Edit Reminder' : 'Add New Reminder'}
            </h3>
            <div className="flex space-x-3">
              <button
                onClick={handleCancel}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSave}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-200"
              >
                <Save className="h-4 w-4" />
                <span>Save</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Medicine Name</label>
              <input
                type="text"
                value={editingReminder.medicineName}
                onChange={(e) => updateEditingField('medicineName', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., Aspirin, Vitamin D"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dosage</label>
              <input
                type="text"
                value={editingReminder.dosage}
                onChange={(e) => updateEditingField('dosage', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., 100mg, 1 tablet"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
              <select
                value={editingReminder.frequency}
                onChange={(e) => updateEditingField('frequency', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Select frequency</option>
                {frequencies.map((freq) => (
                  <option key={freq.value} value={freq.value}>
                    {freq.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={editingReminder.startDate}
                onChange={(e) => updateEditingField('startDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date (Optional)</label>
              <input
                type="date"
                value={editingReminder.endDate}
                onChange={(e) => updateEditingField('endDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            {editingReminder.frequency && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Reminder Times</label>
                <div className="space-y-3">
                  {editingReminder.times.map((time, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => updateTime(index, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      />
                      {editingReminder.frequency === 'custom' && editingReminder.times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTime(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {editingReminder.frequency === 'custom' && (
                  <button
                    type="button"
                    onClick={addTime}
                    className="mt-3 flex items-center space-x-2 text-teal-600 hover:text-teal-700 transition-colors duration-200"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="text-sm font-medium">Add another time</span>
                  </button>
                )}
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
              <textarea
                value={editingReminder.notes}
                onChange={(e) => updateEditingField('notes', e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                placeholder="Any special instructions or notes..."
              />
            </div>
          </div>
        </div>
      )}

      {/* Reminders List */}
      <div className="space-y-4">
        {reminders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <Pill className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Reminders Yet</h3>
            <p className="text-gray-600">Create your first medication reminder to get started.</p>
          </div>
        ) : (
          reminders.map((reminder) => (
            <div
              key={reminder.id}
              className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition-all duration-200 hover:shadow-md ${
                reminder.isActive === false ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`p-2 rounded-lg ${
                      reminder.isActive === false ? 'bg-gray-100' : 'bg-teal-100'
                    }`}>
                      <Pill className={`h-5 w-5 ${
                        reminder.isActive === false ? 'text-gray-500' : 'text-teal-600'
                      }`} />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">{reminder.medicineName}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span><strong>Dosage:</strong> {reminder.dosage}</span>
                        <span><strong>Frequency:</strong> {getFrequencyLabel(reminder.frequency)}</span>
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
                        <strong>Duration:</strong> {new Date(reminder.startDate).toLocaleDateString()}
                        {reminder.endDate && ` - ${new Date(reminder.endDate).toLocaleDateString()}`}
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
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleToggle(reminder.id)}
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
                    onClick={() => handleEdit(reminder)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                    title="Edit reminder"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>

                  <button
                    onClick={() => handleDelete(reminder.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title="Delete reminder"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EditReminders;