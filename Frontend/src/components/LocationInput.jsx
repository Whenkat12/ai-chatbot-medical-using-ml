import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Loader2, AlertCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const LocationInput = ({ onLocationChange, currentLocation }) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [manualLocation, setManualLocation] = useState('');
  const [locationError, setLocationError] = useState('');
  const [inputMode, setInputMode] = useState('auto'); // 'auto' or 'manual'

  const indianCities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
    'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal',
    'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana',
    'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivali', 'Vasai-Virar',
    'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad'
  ];

  const detectCurrentLocation = () => {
    setIsDetecting(true);
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Reverse geocoding to get city name (mock implementation)
        // In real app, you'd use Google Maps Geocoding API
        const mockCity = 'Mumbai, Maharashtra'; // This would be fetched from API
        
        onLocationChange({
          lat: latitude,
          lng: longitude,
          city: mockCity,
          type: 'gps'
        });
        
        toast.success('Location detected successfully!');
        setIsDetecting(false);
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location services.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        setLocationError(errorMessage);
        toast.error(errorMessage);
        setIsDetecting(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleManualLocationSubmit = (e) => {
    e.preventDefault();
    if (!manualLocation.trim()) {
      toast.error('Please enter a city name or pincode');
      return;
    }

    // Mock geocoding - in real app, you'd use Google Maps Geocoding API
    const mockCoordinates = {
      lat: 19.0760 + (Math.random() - 0.5) * 0.1,
      lng: 72.8777 + (Math.random() - 0.5) * 0.1
    };

    onLocationChange({
      ...mockCoordinates,
      city: manualLocation,
      type: 'manual'
    });

    toast.success(`Location set to ${manualLocation}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-sky-500/20"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-emerald-500/20 p-2 rounded-lg">
          <MapPin className="h-5 w-5 text-emerald-400" />
        </div>
        <h3 className="text-lg font-bold text-white">Your Location</h3>
      </div>

      {/* Mode Toggle */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setInputMode('auto')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            inputMode === 'auto'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
          }`}
        >
          Auto Detect
        </button>
        <button
          onClick={() => setInputMode('manual')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            inputMode === 'manual'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
          }`}
        >
          Enter Manually
        </button>
      </div>

      {inputMode === 'auto' ? (
        <div>
          {!currentLocation ? (
            <div className="text-center p-6 border-2 border-dashed border-slate-600 rounded-xl">
              <Navigation className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-cool-gray mb-4">
                We need your location to find nearby hospitals
              </p>
              <button
                onClick={detectCurrentLocation}
                disabled={isDetecting}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
              >
                {isDetecting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Detecting Location...</span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-5 w-5" />
                    <span>Get My Location</span>
                  </>
                )}
              </button>
              
              {locationError && (
                <div className="mt-4 flex items-center space-x-2 text-warm-coral text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>{locationError}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-emerald-900/20 border border-emerald-700 rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-emerald-500/20 p-2 rounded-lg">
                  <MapPin className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <p className="font-medium text-emerald-300">Location Detected</p>
                  <p className="text-sm text-emerald-400">{currentLocation.city}</p>
                </div>
              </div>
              <button
                onClick={detectCurrentLocation}
                className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors duration-200"
              >
                Update Location
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleManualLocationSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Enter City Name or Pincode
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                placeholder="e.g., Mumbai, Delhi, 400001"
                list="indian-cities"
                className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-white placeholder-slate-400"
              />
              <datalist id="indian-cities">
                {indianCities.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>
          </div>
          
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-3 px-6 rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Set Location
          </button>
        </form>
      )}

      {/* Quick Location Buttons */}
      <div className="mt-6">
        <p className="text-sm font-medium text-white mb-3">Quick Select</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {['Mumbai', 'Delhi', 'Bangalore', 'Chennai'].map((city) => (
            <button
              key={city}
              onClick={() => {
                onLocationChange({
                  lat: 19.0760 + (Math.random() - 0.5) * 0.1,
                  lng: 72.8777 + (Math.random() - 0.5) * 0.1,
                  city: city,
                  type: 'quick'
                });
                toast.success(`Location set to ${city}`);
              }}
              className="px-3 py-2 bg-slate-700 text-cool-gray rounded-lg hover:bg-slate-600 hover:text-white transition-all duration-200 text-sm"
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default LocationInput;