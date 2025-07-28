import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Loader2, 
  MapPin,
  Heart,
  Upload,
  List,
  Map as MapIcon,
  Filter,
  Star,
  Globe,
  Phone,
  MessageCircle
} from 'lucide-react';
import BackButton from '../components/BackButton';
import HospitalCard from '../components/HospitalCard';
import HospitalFilters from '../components/HospitalFilters';
import LocationInput from '../components/LocationInput';
import UploadDocumentModal from '../components/UploadDocumentModal';
import toast from 'react-hot-toast';

const HospitalFinder = () => {
  const [location, setLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [language, setLanguage] = useState('en'); // 'en' or 'hi'
  const [filters, setFilters] = useState({
    type: '',
    rating: '',
    distance: '',
    services: [],
    ayushmanBharat: false,
    emergency24x7: false,
    trusted: false
  });

  // Mock hospital data for Indian context
  const mockHospitals = [
    {
      id: 1,
      name: 'Apollo Hospital',
      address: 'Sarita Vihar, New Delhi, Delhi 110076',
      phone: '+91-11-2692-5858',
      whatsapp: '+91-98765-43210',
      distance: '2.3 km',
      rating: 4.5,
      type: 'Private',
      specialties: ['Cardiology', 'Neurology', 'Oncology'],
      services: ['emergency', 'icu', 'blood-bank', 'pharmacy', 'lab', 'ambulance'],
      languages: ['Hindi', 'English', 'Punjabi'],
      estimatedCost: '₹500-1500',
      consultationHours: 'Mon-Sat: 9:00 AM - 8:00 PM, Sun: 10:00 AM - 6:00 PM',
      emergency24x7: true,
      ayushmanBharat: true,
      trusted: true,
      coordinates: { lat: 28.5355, lng: 77.2090 }
    },
    {
      id: 2,
      name: 'AIIMS Delhi',
      address: 'Sri Aurobindo Marg, Ansari Nagar, New Delhi, Delhi 110029',
      phone: '+91-11-2658-8500',
      whatsapp: '+91-98765-43211',
      distance: '4.1 km',
      rating: 4.8,
      type: 'Government',
      specialties: ['All Specialties', 'Research', 'Teaching'],
      services: ['emergency', 'icu', 'blood-bank', 'pharmacy', 'lab', 'ambulance'],
      languages: ['Hindi', 'English'],
      estimatedCost: '₹50-200',
      consultationHours: 'Mon-Fri: 8:00 AM - 2:00 PM, Emergency: 24x7',
      emergency24x7: true,
      ayushmanBharat: true,
      trusted: true,
      coordinates: { lat: 28.5672, lng: 77.2100 }
    },
    {
      id: 3,
      name: 'Fortis Hospital',
      address: 'Sector 62, Noida, Uttar Pradesh 201301',
      phone: '+91-120-500-4444',
      whatsapp: '+91-98765-43212',
      distance: '5.8 km',
      rating: 4.3,
      type: 'Private',
      specialties: ['Orthopedics', 'Gastroenterology', 'Urology'],
      services: ['emergency', 'icu', 'blood-bank', 'pharmacy', 'lab'],
      languages: ['Hindi', 'English', 'Bengali'],
      estimatedCost: '₹800-2000',
      consultationHours: 'Mon-Sun: 9:00 AM - 9:00 PM',
      emergency24x7: true,
      ayushmanBharat: false,
      trusted: true,
      coordinates: { lat: 28.6139, lng: 77.3910 }
    },
    {
      id: 4,
      name: 'Max Super Speciality Hospital',
      address: 'Press Enclave Road, Saket, New Delhi, Delhi 110017',
      phone: '+91-11-2651-5050',
      whatsapp: '+91-98765-43213',
      distance: '3.7 km',
      rating: 4.4,
      type: 'Private',
      specialties: ['Cardiology', 'Neurosurgery', 'Transplant'],
      services: ['emergency', 'icu', 'blood-bank', 'pharmacy', 'lab', 'ambulance'],
      languages: ['Hindi', 'English', 'Urdu'],
      estimatedCost: '₹600-1800',
      consultationHours: 'Mon-Sat: 8:00 AM - 8:00 PM, Sun: 9:00 AM - 5:00 PM',
      emergency24x7: true,
      ayushmanBharat: true,
      trusted: true,
      coordinates: { lat: 28.5244, lng: 77.2066 }
    },
    {
      id: 5,
      name: 'Safdarjung Hospital',
      address: 'Ansari Nagar West, New Delhi, Delhi 110029',
      phone: '+91-11-2673-0000',
      whatsapp: '+91-98765-43214',
      distance: '6.2 km',
      rating: 3.9,
      type: 'Government',
      specialties: ['General Medicine', 'Surgery', 'Pediatrics'],
      services: ['emergency', 'icu', 'blood-bank', 'pharmacy', 'lab'],
      languages: ['Hindi', 'English'],
      estimatedCost: '₹30-150',
      consultationHours: 'Mon-Fri: 8:00 AM - 2:00 PM, Emergency: 24x7',
      emergency24x7: true,
      ayushmanBharat: true,
      trusted: true,
      coordinates: { lat: 28.5665, lng: 77.2085 }
    }
  ];

  const translations = {
    en: {
      title: 'Find Nearby Hospitals',
      subtitle: 'Locate the best healthcare facilities near you with real-time information',
      searchButton: 'Search Hospitals',
      listView: 'List View',
      mapView: 'Map View',
      uploadDocs: 'Upload Documents',
      favorites: 'Favorites',
      noResults: 'No hospitals found',
      adjustFilters: 'Try adjusting your filters or expanding your search criteria.'
    },
    hi: {
      title: 'नजदीकी अस्पताल खोजें',
      subtitle: 'वास्तविक समय की जानकारी के साथ अपने पास के सर्वोत्तम स्वास्थ्य सुविधाओं का पता लगाएं',
      searchButton: 'अस्पताल खोजें',
      listView: 'सूची दृश्य',
      mapView: 'मानचित्र दृश्य',
      uploadDocs: 'दस्तावेज़ अपलोड करें',
      favorites: 'पसंदीदा',
      noResults: 'कोई अस्पताल नहीं मिला',
      adjustFilters: 'अपने फ़िल्टर को समायोजित करने या अपने खोज मानदंड का विस्तार करने का प्रयास करें।'
    }
  };

  const t = translations[language];

  useEffect(() => {
    applyFilters();
  }, [hospitals, filters]);

  const applyFilters = () => {
    let filtered = [...hospitals];

    // Type filter
    if (filters.type) {
      filtered = filtered.filter(h => h.type.toLowerCase() === filters.type.toLowerCase());
    }

    // Rating filter
    if (filters.rating) {
      const minRating = parseFloat(filters.rating);
      filtered = filtered.filter(h => h.rating >= minRating);
    }

    // Distance filter
    if (filters.distance) {
      const maxDistance = parseFloat(filters.distance);
      filtered = filtered.filter(h => parseFloat(h.distance) <= maxDistance);
    }

    // Services filter
    if (filters.services.length > 0) {
      filtered = filtered.filter(h => 
        filters.services.every(service => h.services.includes(service))
      );
    }

    // Special features
    if (filters.ayushmanBharat) {
      filtered = filtered.filter(h => h.ayushmanBharat);
    }

    if (filters.emergency24x7) {
      filtered = filtered.filter(h => h.emergency24x7);
    }

    if (filters.trusted) {
      filtered = filtered.filter(h => h.trusted);
    }

    setFilteredHospitals(filtered);
  };

  const handleSearch = () => {
    if (!location) {
      toast.error('Please set your location first');
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setHospitals(mockHospitals);
      setSearchPerformed(true);
      setIsLoading(false);
      toast.success(`Found ${mockHospitals.length} hospitals near you`);
    }, 2000);
  };

  const handleLocationChange = (newLocation) => {
    setLocation(newLocation);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      rating: '',
      distance: '',
      services: [],
      ayushmanBharat: false,
      emergency24x7: false,
      trusted: false
    });
  };

  const toggleFavorite = (hospitalId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(hospitalId)) {
        newFavorites.delete(hospitalId);
        toast.success('Removed from favorites');
      } else {
        newFavorites.add(hospitalId);
        toast.success('Added to favorites');
      }
      return newFavorites;
    });
  };

  const handleDocumentUpload = (documents) => {
    setUploadedDocuments(prev => [...prev, ...documents]);
    toast.success('Documents processed successfully!');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen bg-midnight-navy">
      <div className="max-w-7xl mx-auto space-y-8 p-4">
        <BackButton />
        
        {/* Header */}
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1">
              <div className="inline-flex items-center space-x-3 bg-emerald-500/20 text-emerald-300 px-6 py-3 rounded-full text-sm font-medium mb-6">
                <Heart className="h-5 w-5" />
                <span>{t.title}</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                {t.title.split(' ').map((word, index) => (
                  <span key={index} className={index === 1 ? 'text-emerald-400' : ''}>
                    {word}{' '}
                  </span>
                ))}
              </h1>
              
              <p className="text-xl text-cool-gray max-w-3xl mx-auto">
                {t.subtitle}
              </p>
            </div>

            {/* Language Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  language === 'en' 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  language === 'hi' 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
                }`}
              >
                हिं
              </button>
            </div>
          </div>
        </motion.div>

        {/* Location Input */}
        <LocationInput 
          onLocationChange={handleLocationChange}
          currentLocation={location}
        />

        {/* Action Bar */}
        <motion.div 
          className="flex flex-wrap items-center justify-between gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center space-x-4">
            <button
              onClick={handleSearch}
              disabled={!location || isLoading}
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-8 py-4 rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="h-6 w-6" />
                  <span>{t.searchButton}</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-4 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-2"
            >
              <Upload className="h-5 w-5" />
              <span>{t.uploadDocs}</span>
            </button>
          </div>

          {searchPerformed && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  viewMode === 'list' 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
                }`}
              >
                <List className="h-4 w-4" />
                <span>{t.listView}</span>
              </button>
              
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  viewMode === 'map' 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-700 text-cool-gray hover:bg-slate-600'
                }`}
              >
                <MapIcon className="h-4 w-4" />
                <span>{t.mapView}</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Filters */}
        {searchPerformed && (
          <HospitalFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={clearFilters}
          />
        )}

        {/* Results */}
        <AnimatePresence>
          {searchPerformed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {filteredHospitals.length === 0 ? (
                <div className="bg-slate-800 rounded-2xl p-8 shadow-xl border border-sky-500/20 text-center">
                  <MapPin className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">
                    {t.noResults}
                  </h3>
                  <p className="text-cool-gray">
                    {t.adjustFilters}
                  </p>
                </div>
              ) : (
                <motion.div 
                  className="space-y-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-white">
                      Found {filteredHospitals.length} Hospital{filteredHospitals.length !== 1 ? 's' : ''} Near You
                    </h2>
                    <div className="flex items-center space-x-2 text-sm text-cool-gray">
                      <Filter className="h-4 w-4" />
                      <span>Sorted by distance</span>
                    </div>
                  </div>

                  {viewMode === 'list' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {filteredHospitals.map((hospital) => (
                        <motion.div key={hospital.id} variants={itemVariants}>
                          <HospitalCard
                            hospital={hospital}
                            onFavorite={toggleFavorite}
                            isFavorited={favorites.has(hospital.id)}
                          />
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-slate-800 rounded-2xl p-8 shadow-xl border border-sky-500/20">
                      <div className="text-center">
                        <MapIcon className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">Map View</h3>
                        <p className="text-cool-gray mb-4">
                          Interactive map with hospital locations would be displayed here
                        </p>
                        <div className="bg-slate-700 rounded-xl h-96 flex items-center justify-center">
                          <p className="text-cool-gray">Google Maps integration would go here</p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Emergency Tips */}
        <motion.div 
          className="bg-gradient-to-r from-warm-coral/20 to-emerald-500/20 rounded-2xl p-8 border border-warm-coral/30"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-warm-coral/20 p-2 rounded-lg">
              <Heart className="h-5 w-5 text-warm-coral" />
            </div>
            <h3 className="text-lg font-semibold text-white">Emergency Tips for India</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-cool-gray">
            <div>
              <p className="font-medium mb-1 text-warm-coral">🚨 For Life-Threatening Emergencies:</p>
              <p>Call 108 (National Ambulance Service) or 102 (Medical Emergency) immediately.</p>
            </div>
            <div>
              <p className="font-medium mb-1 text-warm-coral">📱 WhatsApp Support:</p>
              <p>Many hospitals offer WhatsApp booking and consultation services.</p>
            </div>
            <div>
              <p className="font-medium mb-1 text-warm-coral">💳 Ayushman Bharat:</p>
              <p>Check if the hospital accepts PM-JAY for cashless treatment.</p>
            </div>
            <div>
              <p className="font-medium mb-1 text-warm-coral">🗣️ Language Support:</p>
              <p>Most hospitals have Hindi and English speaking staff available.</p>
            </div>
          </div>
        </motion.div>

        {/* Upload Modal */}
        <UploadDocumentModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onUpload={handleDocumentUpload}
        />
      </div>
    </div>
  );
};

export default HospitalFinder;