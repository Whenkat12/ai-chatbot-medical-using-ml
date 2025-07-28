import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Phone, 
  MessageCircle, 
  MapPin, 
  Clock, 
  Star, 
  Heart,
  Shield,
  Navigation,
  Share2,
  ExternalLink,
  Award,
  Users,
  Stethoscope,
  Activity
} from 'lucide-react';

const HospitalCard = ({ hospital, onFavorite, isFavorited }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'government': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'private': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'clinic': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const makePhoneCall = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  const openWhatsApp = (phone) => {
    const message = encodeURIComponent(`Hi, I found your hospital on MediGuide. I would like to inquire about your services.`);
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  const shareHospital = () => {
    const message = encodeURIComponent(`Check out ${hospital.name} - ${hospital.address}. Found on MediGuide app.`);
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const getDirections = () => {
    const query = encodeURIComponent(`${hospital.name} ${hospital.address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-sky-500/20 hover:border-sky-500/40 transition-all duration-300 hover:shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Stethoscope className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{hospital.name}</h3>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getTypeColor(hospital.type)}`}>
                  {hospital.type}
                </span>
                {hospital.ayushmanBharat && (
                  <span className="bg-orange-100 text-orange-800 border-orange-200 px-3 py-1 rounded-full text-xs font-medium border">
                    Ayushman Bharat
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <button
          onClick={() => onFavorite(hospital.id)}
          className={`p-2 rounded-lg transition-all duration-200 ${
            isFavorited 
              ? 'text-red-500 bg-red-100' 
              : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
          }`}
        >
          <Heart className={`h-5 w-5 ${isFavorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4 text-sky-400" />
          <span className="text-sm text-cool-gray">{hospital.distance}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Star className="h-4 w-4 text-yellow-500 fill-current" />
          <span className="text-sm text-cool-gray">{hospital.rating}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Clock className="h-4 w-4 text-emerald-400" />
          <span className="text-sm text-cool-gray">{hospital.waitTime}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Activity className="h-4 w-4 text-warm-coral" />
          <span className="text-sm text-cool-gray">
            {hospital.emergency24x7 ? '24x7' : 'Limited'}
          </span>
        </div>
      </div>

      {/* Address */}
      <p className="text-cool-gray text-sm mb-4">{hospital.address}</p>

      {/* Services & Languages */}
      <div className="space-y-3 mb-4">
        <div>
          <h4 className="text-sm font-medium text-white mb-2">Services</h4>
          <div className="flex flex-wrap gap-2">
            {hospital.services.slice(0, isExpanded ? hospital.services.length : 3).map((service, index) => (
              <span
                key={index}
                className="bg-slate-700 text-cool-gray px-2 py-1 rounded-lg text-xs"
              >
                {service}
              </span>
            ))}
            {hospital.services.length > 3 && !isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="text-sky-400 text-xs hover:text-sky-300 transition-colors duration-200"
              >
                +{hospital.services.length - 3} more
              </button>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-white mb-2">Languages</h4>
          <div className="flex flex-wrap gap-2">
            {hospital.languages.map((language, index) => (
              <span
                key={index}
                className="bg-emerald-900/30 text-emerald-300 px-2 py-1 rounded-lg text-xs border border-emerald-700"
              >
                {language}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Consultation Hours */}
      <div className="bg-slate-700/50 rounded-lg p-3 mb-4">
        <h4 className="text-sm font-medium text-white mb-2 flex items-center space-x-2">
          <Clock className="h-4 w-4 text-emerald-400" />
          <span>Consultation Hours</span>
        </h4>
        <p className="text-cool-gray text-sm">{hospital.consultationHours}</p>
        {hospital.emergency24x7 && (
          <p className="text-emerald-400 text-xs mt-1">🚨 Emergency services available 24x7</p>
        )}
      </div>

      {/* Estimated Cost */}
      <div className="bg-emerald-900/20 border border-emerald-700 rounded-lg p-3 mb-4">
        <h4 className="text-sm font-medium text-emerald-300 mb-1">Estimated Consultation Cost</h4>
        <p className="text-lg font-bold text-emerald-400">{hospital.estimatedCost}</p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => makePhoneCall(hospital.phone)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">Call</span>
        </button>
        
        <button
          onClick={() => openWhatsApp(hospital.whatsapp)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
        
        <button
          onClick={getDirections}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <Navigation className="h-4 w-4" />
          <span className="hidden sm:inline">Directions</span>
        </button>
        
        <button
          onClick={shareHospital}
          className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>

      {/* Trusted Badge */}
      {hospital.trusted && (
        <div className="mt-4 flex items-center justify-center space-x-2 bg-blue-900/30 border border-blue-700 rounded-lg p-2">
          <Shield className="h-4 w-4 text-blue-400" />
          <span className="text-blue-300 text-sm font-medium">Verified & Trusted</span>
        </div>
      )}
    </motion.div>
  );
};

export default HospitalCard;