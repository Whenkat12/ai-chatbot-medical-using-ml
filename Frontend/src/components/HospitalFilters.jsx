import React from 'react';
import { motion } from 'framer-motion';
import { Filter, X, Star, Clock, Shield, Heart } from 'lucide-react';

const HospitalFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const hospitalTypes = [
    { value: '', label: 'All Types' },
    { value: 'government', label: 'Government' },
    { value: 'private', label: 'Private' },
    { value: 'clinic', label: 'Clinic' },
    { value: 'multi-specialty', label: 'Multi-specialty' }
  ];

  const services = [
    { value: 'emergency', label: '24x7 Emergency' },
    { value: 'icu', label: 'ICU Available' },
    { value: 'blood-bank', label: 'Blood Bank' },
    { value: 'pharmacy', label: 'Pharmacy' },
    { value: 'lab', label: 'Lab Services' },
    { value: 'ambulance', label: 'Ambulance' }
  ];

  const ratings = [
    { value: '', label: 'Any Rating' },
    { value: '3', label: '3★ & above' },
    { value: '4', label: '4★ & above' },
    { value: '4.5', label: '4.5★ & above' }
  ];

  const distances = [
    { value: '', label: 'Any Distance' },
    { value: '2', label: 'Within 2 km' },
    { value: '5', label: 'Within 5 km' },
    { value: '10', label: 'Within 10 km' }
  ];

  const handleServiceToggle = (service) => {
    const currentServices = filters.services || [];
    const newServices = currentServices.includes(service)
      ? currentServices.filter(s => s !== service)
      : [...currentServices, service];
    onFilterChange('services', newServices);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-sky-500/20"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-sky-500/20 p-2 rounded-lg">
            <Filter className="h-5 w-5 text-sky-400" />
          </div>
          <h3 className="text-lg font-bold text-white">Filter Hospitals</h3>
        </div>
        
        <button
          onClick={onClearFilters}
          className="flex items-center space-x-2 text-cool-gray hover:text-white transition-colors duration-200"
        >
          <X className="h-4 w-4" />
          <span className="text-sm">Clear All</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Hospital Type */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">Hospital Type</label>
          <select
            value={filters.type || ''}
            onChange={(e) => onFilterChange('type', e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 text-white"
          >
            {hospitalTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-white mb-3 flex items-center space-x-2">
            <Star className="h-4 w-4 text-yellow-500" />
            <span>Minimum Rating</span>
          </label>
          <select
            value={filters.rating || ''}
            onChange={(e) => onFilterChange('rating', e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 text-white"
          >
            {ratings.map((rating) => (
              <option key={rating.value} value={rating.value}>
                {rating.label}
              </option>
            ))}
          </select>
        </div>

        {/* Distance */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">Distance</label>
          <select
            value={filters.distance || ''}
            onChange={(e) => onFilterChange('distance', e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 text-white"
          >
            {distances.map((distance) => (
              <option key={distance.value} value={distance.value}>
                {distance.label}
              </option>
            ))}
          </select>
        </div>

        {/* Special Features */}
        <div>
          <label className="block text-sm font-medium text-white mb-3">Special Features</label>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={filters.ayushmanBharat || false}
                onChange={(e) => onFilterChange('ayushmanBharat', e.target.checked)}
                className="rounded border-slate-600 bg-slate-700 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-sm text-cool-gray">Ayushman Bharat</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={filters.emergency24x7 || false}
                onChange={(e) => onFilterChange('emergency24x7', e.target.checked)}
                className="rounded border-slate-600 bg-slate-700 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-sm text-cool-gray">24x7 Emergency</span>
            </label>
            
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={filters.trusted || false}
                onChange={(e) => onFilterChange('trusted', e.target.checked)}
                className="rounded border-slate-600 bg-slate-700 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-sm text-cool-gray">Verified & Trusted</span>
            </label>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="mt-6">
        <label className="block text-sm font-medium text-white mb-3">Required Services</label>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {services.map((service) => (
            <button
              key={service.value}
              onClick={() => handleServiceToggle(service.value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                (filters.services || []).includes(service.value)
                  ? 'bg-emerald-600 text-white border border-emerald-500'
                  : 'bg-slate-700 text-cool-gray border border-slate-600 hover:border-emerald-500'
              }`}
            >
              {service.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default HospitalFilters;