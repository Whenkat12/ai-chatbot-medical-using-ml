import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const BackButton = ({ className = '', position = 'relative' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show back button on these pages
  const excludedPaths = ['/home', '/login', '/register', '/dashboard', '/'];

  // Check if current path should show back button
  const shouldShowBackButton = !excludedPaths.includes(location.pathname);

  if (!shouldShowBackButton) {
    return null;
  }

  const handleGoBack = () => {
    navigate(-1);
  };

  const positionClasses = {
    fixed: 'fixed top-20 left-4 z-40',
    sticky: 'sticky top-4 z-30 mb-4',
    relative: 'mb-6'
  };

  return (
    <motion.button
      onClick={handleGoBack}
      className={`
        ${positionClasses[position]}
        flex items-center space-x-2 
        text-primary-600 dark:text-primary-400 
        hover:text-primary-700 dark:hover:text-primary-300
        hover:bg-primary-50 dark:hover:bg-primary-900/20
        px-3 py-2 rounded-lg 
        transition-all duration-200 
        font-medium text-sm
        border border-transparent
        hover:border-primary-200 dark:hover:border-primary-800
        hover:shadow-sm
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
        dark:focus:ring-offset-neutral-900
        ${className}
      `}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      title="Go back to previous page"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>Back</span>
    </motion.button>
  );
};

export default BackButton;