import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Plus, X } from 'lucide-react';
import { checkSymptoms } from '../services/api';

const SymptomForm = () => {
  const [symptoms, setSymptoms] = useState(['']);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const addSymptom = () => {
    setSymptoms([...symptoms, '']);
  };

  const removeSymptom = (index) => {
    if (symptoms.length > 1) {
      setSymptoms(symptoms.filter((_, i) => i !== index));
    }
  };

  const updateSymptom = (index, value) => {
    const newSymptoms = [...symptoms];
    newSymptoms[index] = value;
    setSymptoms(newSymptoms);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validSymptoms = symptoms.filter(symptom => symptom.trim() !== '');
    
    if (validSymptoms.length === 0) {
      setError('Please enter at least one symptom');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      // Simulate API call with mock response
      setTimeout(() => {
        const mockResult = {
          assessment: 'Based on your symptoms, here are some general observations:',
          recommendations: [
            'Stay hydrated and get plenty of rest',
            'Monitor your symptoms for any changes',
            'Consider consulting with a healthcare provider if symptoms persist',
            'Seek immediate medical attention if symptoms worsen'
          ],
          urgency: validSymptoms.some(s => 
            s.toLowerCase().includes('chest pain') || 
            s.toLowerCase().includes('difficulty breathing') ||
            s.toLowerCase().includes('severe')
          ) ? 'high' : 'low',
          disclaimer: 'This assessment is for informational purposes only and should not replace professional medical advice.'
        };
        setResult(mockResult);
        setIsLoading(false);
      }, 2000);

      // Uncomment below for real API integration
      // const response = await checkSymptoms(validSymptoms);
      // setResult(response);
    } catch (error) {
      console.error('Error checking symptoms:', error);
      setError('Unable to process your symptoms. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSymptoms(['']);
    setResult(null);
    setError('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Symptom Checker</h2>
        <p className="text-gray-600">
          Enter your symptoms and get general health information. This tool provides educational content only.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What symptoms are you experiencing?
          </label>
          
          <div className="space-y-3">
            {symptoms.map((symptom, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="flex-1">
                  <input
                    type="text"
                    value={symptom}
                    onChange={(e) => updateSymptom(index, e.target.value)}
                    placeholder={`Symptom ${index + 1} (e.g., headache, fever, cough)`}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                
                {symptoms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSymptom(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addSymptom}
            className="mt-3 flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors duration-200"
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm font-medium">Add another symptom</span>
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analyzing symptoms...</span>
              </>
            ) : (
              <span>Check Symptoms</span>
            )}
          </button>

          {result && (
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
            >
              Start Over
            </button>
          )}
        </div>
      </form>

      {result && (
        <div className="mt-8 space-y-6">
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center space-x-2 mb-4">
              <CheckCircle className="h-6 w-6 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-800">Assessment Results</h3>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <p className="text-gray-700 leading-relaxed">{result.assessment}</p>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-800">General Recommendations:</h4>
              <ul className="space-y-2">
                {result.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {result.urgency === 'high' && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <p className="font-medium text-red-800">Important Notice</p>
                </div>
                <p className="text-red-700 mt-2">
                  Some of your symptoms may require immediate medical attention. Please consider contacting a healthcare provider promptly.
                </p>
              </div>
            )}

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Disclaimer:</strong> {result.disclaimer}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomForm;