import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatFeedback = ({ messageId, onFeedback }) => {
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFeedback = (type) => {
    setFeedback(type);
    setSubmitted(true);
    onFeedback && onFeedback(messageId, type);
    
    // Auto-hide after 2 seconds
    setTimeout(() => {
      setSubmitted(false);
    }, 2000);
  };

  return (
    <div className="flex items-center justify-center mt-3">
      <AnimatePresence mode="wait">
        {!submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center space-x-3 bg-neutral-50 dark:bg-neutral-800 rounded-full px-4 py-2 border border-neutral-200 dark:border-neutral-700"
          >
            <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">
              Was this helpful?
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleFeedback('positive')}
                className="p-1.5 rounded-full hover:bg-success-100 dark:hover:bg-success-900/20 text-neutral-500 hover:text-success-600 dark:hover:text-success-400 transition-all duration-200 hover:scale-110"
                title="Helpful"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleFeedback('negative')}
                className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 text-neutral-500 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200 hover:scale-110"
                title="Not helpful"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center space-x-2 bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 rounded-full px-4 py-2 border border-success-200 dark:border-success-800"
          >
            <Check className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Thank you for your feedback!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatFeedback;