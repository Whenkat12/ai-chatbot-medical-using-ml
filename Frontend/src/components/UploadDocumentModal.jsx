import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Upload, 
  FileText, 
  CreditCard, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

const UploadDocumentModal = ({ isOpen, onClose, onUpload }) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadType, setUploadType] = useState('prescription'); // 'prescription' or 'insurance'
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const documentTypes = [
    {
      value: 'prescription',
      label: 'Prescription',
      icon: FileText,
      description: 'Upload your doctor\'s prescription to check medicine availability',
      acceptedFormats: '.pdf,.jpg,.jpeg,.png'
    },
    {
      value: 'insurance',
      label: 'Insurance Card',
      icon: CreditCard,
      description: 'Upload your insurance card to verify coverage',
      acceptedFormats: '.pdf,.jpg,.jpeg,.png'
    }
  ];

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    processFiles(files);
  };

  const processFiles = (files) => {
    const validFiles = files.filter(file => {
      const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      const isValidType = validTypes.includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      
      if (!isValidType) {
        toast.error(`${file.name}: Only PDF and image files are allowed`);
        return false;
      }
      
      if (!isValidSize) {
        toast.error(`${file.name}: File size must be less than 10MB`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles.map(file => ({
        file,
        id: Date.now() + Math.random(),
        type: uploadType,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      }))]);
      
      toast.success(`${validFiles.length} file(s) added successfully`);
    }
  };

  const removeFile = (id) => {
    setUploadedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const handleUpload = async () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please select at least one file to upload');
      return;
    }

    setIsUploading(true);

    try {
      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Process files and extract information
      const processedFiles = uploadedFiles.map(({ file, type }) => ({
        name: file.name,
        type: type,
        size: file.size,
        uploadedAt: new Date().toISOString(),
        // Mock extracted information
        extractedInfo: type === 'prescription' ? {
          medicines: ['Paracetamol 500mg', 'Amoxicillin 250mg'],
          dosage: '2 times daily',
          duration: '5 days'
        } : {
          policyNumber: 'INS123456789',
          provider: 'Star Health Insurance',
          coverage: 'Family Floater - 5 Lakhs'
        }
      }));

      onUpload(processedFiles);
      toast.success('Documents uploaded and processed successfully!');
      
      // Clean up
      uploadedFiles.forEach(({ preview }) => {
        if (preview) URL.revokeObjectURL(preview);
      });
      
      setUploadedFiles([]);
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload documents. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (file) => {
    if (file.type.includes('pdf')) return '📄';
    if (file.type.includes('image')) return '🖼️';
    return '📎';
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-sky-500/20"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-700">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-500/20 p-2 rounded-lg">
                <Upload className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Upload Documents</h2>
                <p className="text-cool-gray text-sm">Upload prescription or insurance documents</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors duration-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Document Type Selection */}
            <div>
              <label className="block text-sm font-medium text-white mb-3">Document Type</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documentTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setUploadType(type.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                        uploadType === type.value
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-600 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <Icon className={`h-5 w-5 ${
                          uploadType === type.value ? 'text-emerald-400' : 'text-slate-400'
                        }`} />
                        <span className={`font-medium ${
                          uploadType === type.value ? 'text-emerald-300' : 'text-white'
                        }`}>
                          {type.label}
                        </span>
                      </div>
                      <p className="text-sm text-cool-gray">{type.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upload Area */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-white">Upload Files</label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* File Upload */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 border-2 border-dashed border-slate-600 rounded-xl hover:border-emerald-500 transition-all duration-200 text-center group"
                >
                  <Upload className="h-8 w-8 text-slate-400 group-hover:text-emerald-400 mx-auto mb-2 transition-colors duration-200" />
                  <p className="text-white font-medium mb-1">Choose Files</p>
                  <p className="text-cool-gray text-sm">PDF, JPG, PNG up to 10MB</p>
                </button>

                {/* Camera Capture */}
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="p-6 border-2 border-dashed border-slate-600 rounded-xl hover:border-emerald-500 transition-all duration-200 text-center group"
                >
                  <Camera className="h-8 w-8 text-slate-400 group-hover:text-emerald-400 mx-auto mb-2 transition-colors duration-200" />
                  <p className="text-white font-medium mb-1">Take Photo</p>
                  <p className="text-cool-gray text-sm">Use camera to capture</p>
                </button>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={documentTypes.find(t => t.value === uploadType)?.acceptedFormats}
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-white mb-3">
                  Uploaded Files ({uploadedFiles.length})
                </label>
                <div className="space-y-3">
                  {uploadedFiles.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center space-x-3 p-3 bg-slate-700 rounded-lg"
                    >
                      {item.preview ? (
                        <img
                          src={item.preview}
                          alt="Preview"
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-slate-600 rounded-lg flex items-center justify-center">
                          <span className="text-lg">{getFileIcon(item.file)}</span>
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{item.file.name}</p>
                        <p className="text-cool-gray text-sm">
                          {item.type} • {(item.file.size / 1024).toFixed(1)}KB
                        </p>
                      </div>
                      
                      <button
                        onClick={() => removeFile(item.id)}
                        className="text-red-400 hover:text-red-300 transition-colors duration-200"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-all duration-200"
              >
                Cancel
              </button>
              
              <button
                onClick={handleUpload}
                disabled={uploadedFiles.length === 0 || isUploading}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span>Upload & Process</span>
                  </>
                )}
              </button>
            </div>

            {/* Info */}
            <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-300 font-medium mb-1">Privacy & Security</p>
                  <p className="text-blue-200 text-sm">
                    Your documents are processed securely and are not stored permanently. 
                    We only extract relevant medical information to help you find appropriate healthcare services.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UploadDocumentModal;