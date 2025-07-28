import React, { useState } from 'react';
import { Calendar, Clock, User, Mail, CheckCircle, AlertCircle, Loader2, Phone, MapPin, Building } from 'lucide-react';
import { motion } from 'framer-motion';
import { bookAppointment } from '../services/api';
import toast from 'react-hot-toast';

const AppointmentForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    doctor: '',
    date: '',
    time: '',
    reason: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const doctors = [
    'Dr. Sarah Johnson - General Medicine',
    'Dr. Michael Chen - Cardiology',
    'Dr. Emily Rodriguez - Dermatology',
    'Dr. David Kim - Orthopedics',
    'Dr. Lisa Thompson - Pediatrics',
    'Dr. Robert Wilson - Neurology'
  ];

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  // Clinic contact information
  const clinicInfo = {
    name: 'Sri Balaji Medical Centre',
    phone: '+1 (555) 987-6543',
    email: 'appointments@sribalajimedical.com',
    address: '456 Healthcare Plaza, Suite 200, Medical District, CA 90210',
    hours: 'Monday - Saturday: 9:00 AM - 6:00 PM',
    emergencyContact: '+1 (555) 911-HELP (4357)',
    website: 'www.sribalajimedical.com'
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const required = ['name', 'email', 'phone', 'doctor', 'date', 'time', 'reason'];
    const missing = required.filter(field => !formData[field].trim());
    
    if (missing.length > 0) {
      setError(`Please fill in all required fields: ${missing.join(', ')}`);
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Please enter a valid phone number');
      return false;
    }

    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setError('Please select a future date');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call with mock response
      setTimeout(() => {
        setSuccess(true);
        setIsLoading(false);
        toast.success('Appointment booked successfully!');
        
        // Reset form after successful submission
        setTimeout(() => {
          setFormData({
            name: '',
            email: '',
            phone: '',
            doctor: '',
            date: '',
            time: '',
            reason: '',
            notes: ''
          });
          setSuccess(false);
        }, 10000); // Keep success screen longer to show clinic info
      }, 2000);

      // Uncomment below for real API integration
      // const response = await bookAppointment(formData);
      // setSuccess(true);
      // setFormData({
      //   name: '',
      //   email: '',
      //   phone: '',
      //   doctor: '',
      //   date: '',
      //   time: '',
      //   reason: '',
      //   notes: ''
      // });
    } catch (error) {
      console.error('Error booking appointment:', error);
      setError('Unable to book appointment. Please try again later.');
      toast.error('Failed to book appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const makePhoneCall = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  const sendEmail = (email) => {
    window.location.href = `mailto:${email}`;
  };

  if (success) {
    return (
      <motion.div 
        className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-8 text-white text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <CheckCircle className="h-20 w-20 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-3xl font-bold mb-2">Appointment Booked Successfully!</h2>
          <p className="text-xl opacity-90">
            Your appointment has been scheduled. You will receive a confirmation email shortly.
          </p>
        </div>

        <div className="p-8 space-y-8">
          {/* Appointment Summary */}
          <motion.div 
            className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="font-bold text-green-800 dark:text-green-200 text-lg mb-4 flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Appointment Details</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-green-700 dark:text-green-300"><strong>Doctor:</strong> {formData.doctor}</p>
                <p className="text-green-700 dark:text-green-300"><strong>Date:</strong> {new Date(formData.date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
              <div>
                <p className="text-green-700 dark:text-green-300"><strong>Time:</strong> {formData.time}</p>
                <p className="text-green-700 dark:text-green-300"><strong>Reason:</strong> {formData.reason}</p>
              </div>
            </div>
            {formData.notes && (
              <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-800">
                <p className="text-green-700 dark:text-green-300"><strong>Notes:</strong> {formData.notes}</p>
              </div>
            )}
          </motion.div>

          {/* Clinic Contact Information */}
          <motion.div 
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h3 className="font-bold text-blue-800 dark:text-blue-200 text-lg mb-6 flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Clinic Information</span>
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contact Details */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">Contact Details</h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                        <Building className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-800 dark:text-blue-200">{clinicInfo.name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                        <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mb-1">Main Phone</p>
                        <button
                          onClick={() => makePhoneCall(clinicInfo.phone)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors duration-200"
                        >
                          {clinicInfo.phone}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                        <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mb-1">Email</p>
                        <button
                          onClick={() => sendEmail(clinicInfo.email)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors duration-200"
                        >
                          {clinicInfo.email}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                        <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mb-1">Address</p>
                        <p className="text-blue-800 dark:text-blue-200 text-sm leading-relaxed">
                          {clinicInfo.address}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hours & Emergency */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">Operating Hours</h4>
                  <div className="bg-white dark:bg-neutral-700 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-blue-800 dark:text-blue-200 font-medium">Regular Hours</span>
                    </div>
                    <p className="text-blue-700 dark:text-blue-300 text-sm">{clinicInfo.hours}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-red-800 dark:text-red-200 mb-3">Emergency Contact</h4>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                    <div className="flex items-center space-x-2 mb-2">
                      <Phone className="h-4 w-4 text-red-600 dark:text-red-400" />
                      <span className="text-red-800 dark:text-red-200 font-medium">24/7 Emergency Line</span>
                    </div>
                    <button
                      onClick={() => makePhoneCall(clinicInfo.emergencyContact)}
                      className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium transition-colors duration-200"
                    >
                      {clinicInfo.emergencyContact}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 pt-6 border-t border-blue-200 dark:border-blue-800">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => makePhoneCall(clinicInfo.phone)}
                  className="bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Clinic</span>
                </button>
                
                <button
                  onClick={() => sendEmail(clinicInfo.email)}
                  className="bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send Email</span>
                </button>
                
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinicInfo.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-purple-600 text-white px-4 py-3 rounded-xl hover:bg-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Important Notes */}
          <motion.div 
            className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-3">Important Reminders</h4>
            <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-2">
              <li>• Please arrive 15 minutes early for your appointment</li>
              <li>• Bring a valid ID and your insurance card</li>
              <li>• If you need to reschedule, please call at least 24 hours in advance</li>
              <li>• For urgent medical concerns, contact our emergency line immediately</li>
              <li>• Parking is available on-site with validation at the front desk</li>
            </ul>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 p-8"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-3">Book an Appointment</h2>
        <p className="text-neutral-600 dark:text-neutral-300 text-lg">
          Schedule a consultation with one of our healthcare professionals at {clinicInfo.name}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                placeholder="Enter your email address"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            Phone Number *
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        {/* Appointment Details */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            Preferred Doctor *
          </label>
          <select
            name="doctor"
            value={formData.doctor}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
          >
            <option value="">Select a doctor</option>
            {doctors.map((doctor, index) => (
              <option key={index} value={doctor}>{doctor}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Preferred Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Preferred Time *
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <select
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
              >
                <option value="">Select a time</option>
                {timeSlots.map((time, index) => (
                  <option key={index} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            Reason for Visit *
          </label>
          <select
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
          >
            <option value="">Select reason for visit</option>
            <option value="General Checkup">General Checkup</option>
            <option value="Follow-up Appointment">Follow-up Appointment</option>
            <option value="Consultation">Consultation</option>
            <option value="Symptoms Discussion">Symptoms Discussion</option>
            <option value="Prescription Renewal">Prescription Renewal</option>
            <option value="Lab Results Review">Lab Results Review</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-3 border border-neutral-200 dark:border-neutral-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
            placeholder="Any additional information or specific concerns you'd like to mention..."
          />
        </div>

        {error && (
          <motion.div 
            className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </motion.div>
        )}

        <motion.button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
          whileTap={{ scale: 0.98 }}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Booking Appointment...</span>
            </>
          ) : (
            <>
              <Calendar className="h-5 w-5" />
              <span>Book Appointment</span>
            </>
          )}
        </motion.button>
      </form>

      <motion.div 
        className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <p className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-2">
          <strong>Note:</strong> Your appointment request will be reviewed and confirmed within 24 hours.
        </p>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          You will receive an email confirmation with further instructions and clinic details.
          For urgent matters, please call our emergency line at {clinicInfo.emergencyContact}.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default AppointmentForm;