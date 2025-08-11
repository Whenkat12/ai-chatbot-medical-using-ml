import React, { useEffect, useState } from 'react';
import BackButton from '../components/BackButton';
import { getUserProfile } from '../services/api';
import axios from 'axios';

const Appointments = () => {
  const [userCountry, setUserCountry] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        // Try to get user country from profile
        let country = '';
        try {
          const profile = await getUserProfile();
          country = profile.country || '';
        } catch {
          const profile = JSON.parse(localStorage.getItem('mediguide_user_profile') || '{}');
          country = profile.country || '';
        }
        setUserCountry(country);
        // Fetch doctors from backend (filtered by backend)
        const res = await axios.get('/doctors');
        setDoctors(res.data);
      } catch (err) {
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <BackButton />
      <h1 className="text-3xl font-bold text-neutral-900 mb-4">Find a Doctor</h1>
      {loading ? (
        <div className="text-subtleAccent">Loading your country and doctors...</div>
      ) : userCountry ? (
        <>
          <div className="mb-4 text-lg text-neutral-900">Showing doctors in <span className="font-semibold">{userCountry}</span></div>
          {Array.isArray(doctors) && doctors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {doctors.map(doc => (
                <div key={doc.id} className="bg-neutral-100 rounded-xl shadow border border-neutral-200 p-6 flex flex-col items-start">
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">{doc.flag}</span>
                    <span className="font-bold text-lg">{doc.name}</span>
                  </div>
                  <div className="text-subtleAccent mb-1">{doc.specialty}</div>
                  <div className="text-subtleAccent text-sm">Country: {doc.country}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-blue-500 font-medium">Doctor appointment booking is coming soon! Please check back later or contact support for urgent needs.</div>
          )}
        </>
      ) : (
        <div className="text-red-500 font-medium">Could not determine your country. Please update your profile.</div>
      )}
    </div>
  );
};

export default Appointments;