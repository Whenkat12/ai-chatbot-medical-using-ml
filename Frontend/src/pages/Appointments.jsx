import React, { useEffect, useState } from 'react';
import AppointmentForm from '../components/AppointmentForm';
import BackButton from '../components/BackButton';
import { getAppointments, bookAppointment, deleteAppointment } from '../services/api';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await getAppointments();
        setAppointments(data);
      } catch (error) {
        // handle error
      }
    };
    fetchAppointments();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <BackButton />
      <AppointmentForm />
    </div>
  );
};

export default Appointments;