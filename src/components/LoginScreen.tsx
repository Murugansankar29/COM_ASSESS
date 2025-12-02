import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, User, BookOpen, Building2, AlertCircle } from 'lucide-react';

interface LoginData {
  name: string;
  registerNumber: string;
  department: string;
}

interface LoginScreenProps {
  onLogin: (data: LoginData) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState<LoginData>({
    name: '',
    registerNumber: '',
    department: ''
  });
  const [errors, setErrors] = useState<Partial<LoginData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    if (!formData.registerNumber.trim()) {
      newErrors.registerNumber = 'Register number is required';
    } else if (formData.registerNumber.trim().length < 3) {
      newErrors.registerNumber = 'Register number must be at least 3 characters';
    }

    if (!formData.department) {
      newErrors.department = 'Department is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name as keyof LoginData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onLogin(formData);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 flex items-center justify-center" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="w-full max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent mb-2">
            AptitudeGuru
          </h1>
          <p className="text-yellow-300 text-sm">Assessment Platform</p>
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-yellow-400 mb-6 flex items-center gap-2">
            <LogIn className="w-6 h-6" />
            Get Started
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-yellow-300 font-semibold mb-2 text-sm">
                <span className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Full Name
                </span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={`w-full px-4 py-3 bg-gray-900/50 border rounded-lg text-yellow-100 placeholder-yellow-700/50 focus:outline-none transition-all ${
                  errors.name
                    ? 'border-red-500/50 focus:border-red-500'
                    : 'border-yellow-500/30 focus:border-yellow-500'
                }`}
              />
              {errors.name && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Register Number Field */}
            <div>
              <label htmlFor="registerNumber" className="block text-yellow-300 font-semibold mb-2 text-sm">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Register Number
                </span>
              </label>
              <input
                type="text"
                id="registerNumber"
                name="registerNumber"
                value={formData.registerNumber}
                onChange={handleChange}
                placeholder="e.g., REG2024001"
                className={`w-full px-4 py-3 bg-gray-900/50 border rounded-lg text-yellow-100 placeholder-yellow-700/50 focus:outline-none transition-all ${
                  errors.registerNumber
                    ? 'border-red-500/50 focus:border-red-500'
                    : 'border-yellow-500/30 focus:border-yellow-500'
                }`}
              />
              {errors.registerNumber && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.registerNumber}
                </p>
              )}
            </div>

            {/* Department Field */}
            <div>
              <label htmlFor="department" className="block text-yellow-300 font-semibold mb-2 text-sm">
                <span className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Department
                </span>
              </label>
              <input
                type="text"
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g., Computer Science & Engineering"
                className={`w-full px-4 py-3 bg-gray-900/50 border rounded-lg text-yellow-100 placeholder-yellow-700/50 focus:outline-none transition-all ${
                  errors.department
                    ? 'border-red-500/50 focus:border-red-500'
                    : 'border-yellow-500/30 focus:border-yellow-500'
                }`}
              />
              {errors.department && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.department}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-bold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Starting Assessment...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Start Assessment
                </>
              )}
            </motion.button>
          </form>

          {/* Info Text */}
          <p className="text-yellow-200/70 text-xs text-center mt-6">
            Your information will be used to track your assessment progress and generate personalized feedback.
          </p>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mt-8"
        >
          <p className="text-yellow-300/50 text-sm">
            © 2024 AptitudeGuruHem. All rights reserved.
          </p>
        </motion.div>
      </div>
    </div>
  );
};
