import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, Phone, Mail, Filter, Download, Eye } from 'lucide-react';
import BackButton from '../components/BackButton';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Mock data for appointment history
  useEffect(() => {
    const mockAppointments = [
      {
        id: 1,
        date: '2024-01-20',
        time: '10:00 AM',
        doctor: 'Dr. Sarah Johnson - General Medicine',
        reason: 'Annual Checkup',
        status: 'upcoming',
        location: 'Medical Center - Room 205',
        notes: 'Bring previous lab results',
        duration: '30 minutes',
        type: 'In-person',
        bookedOn: '2024-01-10'
      },
      {
        id: 2,
        date: '2024-01-15',
        time: '2:30 PM',
        doctor: 'Dr. Michael Chen - Cardiology',
        reason: 'Follow-up Appointment',
        status: 'completed',
        location: 'Cardiology Wing - Room 301',
        notes: 'Blood pressure check and medication review',
        duration: '45 minutes',
        type: 'In-person',
        bookedOn: '2024-01-05',
        summary: 'Blood pressure stable. Continue current medication. Next follow-up in 3 months.'
      },
      {
        id: 3,
        date: '2024-01-08',
        time: '11:15 AM',
        doctor: 'Dr. Emily Rodriguez - Dermatology',
        reason: 'Skin Consultation',
        status: 'completed',
        location: 'Dermatology Clinic - Room 102',
        notes: 'Mole examination',
        duration: '20 minutes',
        type: 'In-person',
        bookedOn: '2023-12-28',
        summary: 'All moles appear normal. Recommended annual skin check.'
      },
      {
        id: 4,
        date: '2023-12-20',
        time: '9:00 AM',
        doctor: 'Dr. David Kim - Orthopedics',
        reason: 'Knee Pain Consultation',
        status: 'completed',
        location: 'Orthopedic Center - Room 150',
        notes: 'X-rays required',
        duration: '60 minutes',
        type: 'In-person',
        bookedOn: '2023-12-10',
        summary: 'Minor cartilage wear. Prescribed physical therapy and anti-inflammatory medication.'
      },
      {
        id: 5,
        date: '2024-01-18',
        time: '3:00 PM',
        doctor: 'Dr. Lisa Thompson - Pediatrics',
        reason: 'Consultation',
        status: 'cancelled',
        location: 'Pediatric Wing - Room 210',
        notes: 'Cancelled due to scheduling conflict',
        duration: '30 minutes',
        type: 'In-person',
        bookedOn: '2024-01-12'
      }
    ];
    setAppointments(mockAppointments);
  }, []);

  const filteredAppointments = appointments.filter(appointment => {
    if (filter === 'all') return true;
    return appointment.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const exportAppointments = () => {
    const content = filteredAppointments.map(apt => 
      `Date: ${new Date(apt.date).toLocaleDateString()} at ${apt.time}\n` +
      `Doctor: ${apt.doctor}\n` +
      `Reason: ${apt.reason}\n` +
      `Status: ${apt.status}\n` +
      `Location: ${apt.location}\n` +
      `Notes: ${apt.notes}\n` +
      (apt.summary ? `Summary: ${apt.summary}\n` : '') +
      '\n---\n\n'
    ).join('');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointment-history-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <BackButton />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Appointment History</h1>
          <p className="text-gray-600 mt-2">View and manage your past and upcoming appointments</p>
        </div>
        
        <button
          onClick={exportAppointments}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
        >
          <Download className="h-4 w-4" />
          <span>Export History</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">Your Appointments</h3>
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
            {filteredAppointments.length} appointment{filteredAppointments.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { key: 'all', label: 'All' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'completed', label: 'Completed' },
            { key: 'cancelled', label: 'Cancelled' }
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

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No appointments found</h3>
            <p className="text-gray-600">
              {filter === 'all' 
                ? 'You haven\'t booked any appointments yet.'
                : `No ${filter} appointments found.`
              }
            </p>
          </div>
        ) : (
          filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">{appointment.reason}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{new Date(appointment.date).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span>{appointment.time} ({appointment.duration})</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <span>{appointment.doctor}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span>{appointment.location}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">Type:</span>
                          <span>{appointment.type}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">Booked:</span>
                          <span>{new Date(appointment.bookedOn).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {appointment.notes && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-sm text-gray-700">
                        <strong>Notes:</strong> {appointment.notes}
                      </p>
                    </div>
                  )}

                  {appointment.summary && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-sm text-green-800">
                        <strong>Visit Summary:</strong> {appointment.summary}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => setSelectedAppointment(appointment)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                    title="View details"
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Appointment Detail Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Appointment Details</h2>
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                  <p className="text-gray-800">{new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <p className="text-gray-800">{selectedAppointment.duration}</p>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                  <p className="text-gray-800">{selectedAppointment.doctor}</p>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Visit</label>
                  <p className="text-gray-800">{selectedAppointment.reason}</p>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <p className="text-gray-800">{selectedAppointment.location}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <p className="text-gray-800">{selectedAppointment.type}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedAppointment.status)}`}>
                    {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                  </span>
                </div>
              </div>
              
              {selectedAppointment.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-700">{selectedAppointment.notes}</p>
                  </div>
                </div>
              )}
              
              {selectedAppointment.summary && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Visit Summary</label>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-green-800">{selectedAppointment.summary}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentHistory;