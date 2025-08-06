import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Edit2, Save, X, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import BackButton from '../components/BackButton';
import { toast } from 'react-toastify';

const initialProfileState = {
  full_name: '',
  email: '',
  phone_number: '',
  date_of_birth: '',
  address: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  blood_type: '',
  insurance_provider: '',
  medical_conditions: '',
  allergies: '',
  medications: ''
};

const Profile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(initialProfileState);

  // Fetch user profile on component mount
  useEffect(() => {
    fetchUserProfile();
    // eslint-disable-next-line
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/user/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.profile) {
          setProfileData(data.profile);
        } else {
          toast.error('Profile not found.');
        }
      } else {
        toast.error('Failed to load profile data');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Error loading profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Basic validation example
  const isSaveDisabled = saving || (
    isEditing &&
    (
      !profileData.full_name ||
      !profileData.phone_number ||
      !profileData.date_of_birth ||
      !profileData.address
    )
  );

  // Helper to format date output as YYYY-MM-DD
  const toISODate = (val) => {
    if (!val) return '';
    // If already YYYY-MM-DD, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    try {
      // Try parse and format
      const date = new Date(val);
      if (!isNaN(date.getTime())) {
        // timezone correction for input value
        const offset = date.getTimezoneOffset();
        const correctedDate = new Date(date.getTime() - offset * 60 * 1000);
        return correctedDate.toISOString().split('T')[0];
      }
    } catch (e) { }
    return val; // fallback (might error on server)
  };

  const cleanProfileData = (data) =>
    Object.fromEntries(
      Object.entries(data).filter(
        ([_, v]) => v !== '' && v !== null && v !== undefined
      )
    );

  const handleSave = async () => {
    if (isSaveDisabled) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      setSaving(true);
      const token = localStorage.getItem('token');

      // Format date and clean payload
      const dataToSend = cleanProfileData({
        ...profileData,
        date_of_birth: toISODate(profileData.date_of_birth)
      });

      const response = await fetch('http://localhost:8000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      let data = {};
      try {
        data = await response.json();
      } catch (e) { }

      if (response.ok && data.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        toast.error((data && data.message) || `Failed to update profile (${response.status})`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error updating profile: ' + (error?.message || 'Unknown error'));
    } finally {
      setSaving(false);
      fetchUserProfile();
    }
  };

  const handleCancel = () => {
    fetchUserProfile();
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <BackButton />
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <span className="text-gray-600">Loading profile...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <BackButton />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your personal information and medical details</p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex space-x-3">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              disabled={isSaveDisabled}
              className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Picture & Basic Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-12 w-12 text-blue-600" />
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-1">
                {profileData.full_name || 'Your Name'}
              </h3>
              <p className="text-gray-600 mb-4">{profileData.email}</p>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                </div>
                {profileData.address && (
                  <div className="flex items-center justify-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>{profileData.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Editable Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name<span className="text-red-500">*</span></label>
                {isEditing ? (
                  <input
                    type="text"
                    name="full_name"
                    value={profileData.full_name}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.full_name || 'Not provided'}</p>
                )}
              </div>
              {/* Email (read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <p className="text-gray-900">{profileData.email}</p>
              </div>
              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number<span className="text-red-500">*</span></label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone_number"
                    value={profileData.phone_number}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.phone_number || 'Not provided'}</p>
                )}
              </div>
              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth<span className="text-red-500">*</span></label>
                {isEditing ? (
                  <input
                    type="date"
                    name="date_of_birth"
                    value={toISODate(profileData.date_of_birth)} // always display as yyyy-mm-dd
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.date_of_birth || 'Not provided'}</p>
                )}
              </div>
              {/* Address */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address<span className="text-red-500">*</span></label>
                {isEditing ? (
                  <textarea
                    name="address"
                    value={profileData.address}
                    onChange={handleChange}
                    required
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.address || 'Not provided'}</p>
                )}
              </div>
              {/* Emergency Contact */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      name="emergency_contact_name"
                      value={profileData.emergency_contact_name}
                      onChange={handleChange}
                      placeholder="Contact Name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="tel"
                      name="emergency_contact_phone"
                      value={profileData.emergency_contact_phone}
                      onChange={handleChange}
                      placeholder="Contact Phone"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ) : (
                  <p className="text-gray-900">
                    {profileData.emergency_contact_name && profileData.emergency_contact_phone
                      ? `${profileData.emergency_contact_name} - ${profileData.emergency_contact_phone}`
                      : 'Not provided'
                    }
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Medical Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Blood Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Blood Type</label>
                {isEditing ? (
                  <select
                    name="blood_type"
                    value={profileData.blood_type}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                ) : (
                  <p className="text-gray-900">{profileData.blood_type || 'Not provided'}</p>
                )}
              </div>
              {/* Insurance Provider */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Insurance Provider</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="insurance_provider"
                    value={profileData.insurance_provider}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.insurance_provider || 'Not provided'}</p>
                )}
              </div>

              {/* Medical Conditions */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions</label>
                {isEditing ? (
                  <textarea
                    name="medical_conditions"
                    value={profileData.medical_conditions}
                    onChange={handleChange}
                    rows={2}
                    placeholder="List any medical conditions..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.medical_conditions || 'None'}</p>
                )}
              </div>
              {/* Allergies */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                {isEditing ? (
                  <textarea
                    name="allergies"
                    value={profileData.allergies}
                    onChange={handleChange}
                    rows={2}
                    placeholder="List any allergies..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.allergies || 'None'}</p>
                )}
              </div>
              {/* Medications */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                {isEditing ? (
                  <textarea
                    name="medications"
                    value={profileData.medications}
                    onChange={handleChange}
                    rows={2}
                    placeholder="List current medications..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <p className="text-gray-900">{profileData.medications || 'None'}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
