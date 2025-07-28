import React from 'react';
import { Toaster } from 'react-hot-toast';

const Toast = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--toast-bg)',
          color: 'var(--toast-color)',
          border: '1px solid var(--toast-border)',
          borderRadius: '12px',
          padding: '16px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        },
        success: {
          iconTheme: {
            primary: '#1DBF73',
            secondary: '#ffffff',
          },
        },
        error: {
          iconTheme: {
            primary: '#FF5252',
            secondary: '#ffffff',
          },
        },
        loading: {
          iconTheme: {
            primary: '#0D6EFD',
            secondary: '#ffffff',
          },
        },
      }}
    />
  );
};

export default Toast;