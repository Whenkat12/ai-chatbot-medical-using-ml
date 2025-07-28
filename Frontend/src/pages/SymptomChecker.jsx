import React from 'react';
import SymptomForm from '../components/SymptomForm';
import BackButton from '../components/BackButton';

const SymptomChecker = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <BackButton />
      <SymptomForm />
    </div>
  );
};

export default SymptomChecker;