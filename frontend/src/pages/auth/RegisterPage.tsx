import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { FormInput, PasswordInput } from '../../components/ui/FormInput';
import {
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Lock,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Briefcase,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface FormData {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  mobileNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  panNumber: string;
  aadhaarNumber: string;
  occupation: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
}

interface FormErrors {
  [key: string]: string;
}

const initialData: FormData = {
  fullName: '',
  dateOfBirth: '',
  gender: '',
  email: '',
  mobileNumber: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  panNumber: '',
  aadhaarNumber: '',
  occupation: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
};

const steps = [
  { label: 'Personal Info', icon: <User className="w-4 h-4" /> },
  { label: 'Address & Identity', icon: <MapPin className="w-4 h-4" /> },
  { label: 'Security', icon: <Lock className="w-4 h-4" /> },
];

const RegisterPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};

    if (step === 0) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.gender) newErrors.gender = 'Gender is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        newErrors.email = 'Invalid email address';
      if (!formData.mobileNumber.trim()) newErrors.mobileNumber = 'Mobile number is required';
      else if (!/^[6-9]\d{9}$/.test(formData.mobileNumber))
        newErrors.mobileNumber = 'Mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9';
    }

    if (step === 1) {
      if (!formData.address.trim()) newErrors.address = 'Address is required';
      if (!formData.city.trim()) newErrors.city = 'City is required';
      if (!formData.state.trim()) newErrors.state = 'State is required';
      if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required';
      else if (!/^\d{6}$/.test(formData.pincode))
        newErrors.pincode = 'Pincode must be 6 digits';
      if (!formData.panNumber.trim()) newErrors.panNumber = 'PAN number is required';
      else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.panNumber))
        newErrors.panNumber = 'Invalid PAN number (e.g., ABCDE1234F)';
      if (!formData.aadhaarNumber.trim()) newErrors.aadhaarNumber = 'Aadhaar number is required';
      else if (!/^\d{12}$/.test(formData.aadhaarNumber))
        newErrors.aadhaarNumber = 'Aadhaar number must be 12 digits';
      if (!formData.occupation.trim()) newErrors.occupation = 'Occupation is required';
    }

    if (step === 2) {
      if (!formData.password) newErrors.password = 'Password is required';
      else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
      else if (formData.password !== formData.confirmPassword)
        newErrors.confirmPassword = 'Passwords do not match';
      if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setLoading(true);
    try {
      const { agreeTerms, ...submitData } = formData;
      await authService.register({
        ...submitData,
        gender: submitData.gender as 'MALE' | 'FEMALE' | 'OTHER',
      });
      toast.success('Registration successful! Please log in.');
      navigate('/login');
    } catch (error: any) {
      if (error.response?.data?.data && typeof error.response.data.data === 'object') {
        const fieldErrors = error.response.data.data;
        setErrors(fieldErrors);
        const firstErrorKey = Object.keys(fieldErrors)[0];
        toast.error(fieldErrors[firstErrorKey] || 'Registration failed');
      } else {
        toast.error(error.response?.data?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderFieldError = (field: string) => {
    if (errors[field]) {
      return <p className="text-xs text-red-500 mt-1">{errors[field]}</p>;
    }
    return null;
  };

  const renderStep0 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personal Information</h3>
      <div>
        <FormInput
          label="Full Name"
          type="text"
          icon={<User className="w-4 h-4" />}
          value={formData.fullName}
          onChange={(e) => handleChange('fullName', e.target.value)}
          placeholder="Enter your full name"
          required
        />
        {renderFieldError('fullName')}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Date of Birth
          </label>
          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleChange('dateOfBirth', e.target.value)}
            required
            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          />
          {renderFieldError('dateOfBirth')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Gender
          </label>
          <select
            value={formData.gender}
            onChange={(e) => handleChange('gender', e.target.value)}
            required
            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          >
            <option value="">Select Gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
          {renderFieldError('gender')}
        </div>
      </div>
      <div>
        <FormInput
          label="Email Address"
          type="email"
          icon={<Mail className="w-4 h-4" />}
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="Enter your email"
          required
        />
        {renderFieldError('email')}
      </div>
      <div>
        <FormInput
          label="Mobile Number"
          type="tel"
          icon={<Phone className="w-4 h-4" />}
          value={formData.mobileNumber}
          onChange={(e) => handleChange('mobileNumber', e.target.value)}
          placeholder="Enter 10-digit mobile number"
          required
        />
        {renderFieldError('mobileNumber')}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Address & Identity</h3>
      <div>
        <FormInput
          label="Address"
          type="text"
          icon={<MapPin className="w-4 h-4" />}
          value={formData.address}
          onChange={(e) => handleChange('address', e.target.value)}
          placeholder="Enter your full address"
          required
        />
        {renderFieldError('address')}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <FormInput
            label="City"
            type="text"
            value={formData.city}
            onChange={(e) => handleChange('city', e.target.value)}
            placeholder="City"
            required
          />
          {renderFieldError('city')}
        </div>
        <div>
          <FormInput
            label="State"
            type="text"
            value={formData.state}
            onChange={(e) => handleChange('state', e.target.value)}
            placeholder="State"
            required
          />
          {renderFieldError('state')}
        </div>
      </div>
      <div>
        <FormInput
          label="Pincode"
          type="text"
          value={formData.pincode}
          onChange={(e) => handleChange('pincode', e.target.value)}
          placeholder="6-digit pincode"
          required
        />
        {renderFieldError('pincode')}
      </div>
      <hr className="border-gray-200 dark:border-gray-700 my-4" />
      <div>
        <FormInput
          label="PAN Number"
          type="text"
          icon={<CreditCard className="w-4 h-4" />}
          value={formData.panNumber}
          onChange={(e) => handleChange('panNumber', e.target.value.toUpperCase())}
          placeholder="e.g., ABCDE1234F"
          required
        />
        {renderFieldError('panNumber')}
      </div>
      <div>
        <FormInput
          label="Aadhaar Number"
          type="text"
          icon={<CreditCard className="w-4 h-4" />}
          value={formData.aadhaarNumber}
          onChange={(e) => handleChange('aadhaarNumber', e.target.value)}
          placeholder="12-digit Aadhaar number"
          required
        />
        {renderFieldError('aadhaarNumber')}
      </div>
      <div>
        <FormInput
          label="Occupation"
          type="text"
          icon={<Briefcase className="w-4 h-4" />}
          value={formData.occupation}
          onChange={(e) => handleChange('occupation', e.target.value)}
          placeholder="e.g., Software Engineer"
          required
        />
        {renderFieldError('occupation')}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security</h3>
      <div>
        <PasswordInput
          label="Password"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          placeholder="Minimum 8 characters"
          required
        />
        {renderFieldError('password')}
      </div>
      <div>
        <PasswordInput
          label="Confirm Password"
          value={formData.confirmPassword}
          onChange={(e) => handleChange('confirmPassword', e.target.value)}
          placeholder="Re-enter your password"
          required
        />
        {renderFieldError('confirmPassword')}
      </div>
      <div className="pt-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.agreeTerms}
            onChange={(e) => handleChange('agreeTerms', e.target.checked)}
            className="mt-1 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            I agree to the{' '}
            <span className="text-primary-500 hover:underline cursor-pointer">Terms of Service</span>{' '}
            and{' '}
            <span className="text-primary-500 hover:underline cursor-pointer">Privacy Policy</span>
          </span>
        </label>
        {renderFieldError('agreeTerms')}
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderStep0();
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-primary-800 items-center justify-center p-12">
        <div className="text-center text-white max-w-md">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl font-bold">KB</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">KAVERY BANK</h1>
          <p className="text-xl text-white/80 mb-8">Open your account in minutes</p>
          <div className="space-y-4 text-left text-white/70">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
              <span>Quick and easy digital onboarding</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
              <span>No minimum balance required</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
              <span>Instant access to digital banking</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
              <span>Secure and encrypted platform</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-8">
        <div className="w-full max-w-lg">
          <div className="lg:hidden text-center mb-6">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-lg">KB</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">KAVERY BANK</h1>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create Account</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Step {currentStep + 1} of {steps.length} — {steps[currentStep].label}
          </p>

          {/* Step Indicator */}
          <div className="flex items-center mb-8">
            {steps.map((step, index) => (
              <React.Fragment key={index}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                      index < currentStep
                        ? 'bg-green-500 text-white'
                        : index === currentStep
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {index < currentStep ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span
                    className={`hidden sm:inline text-sm font-medium ${
                      index <= currentStep
                        ? 'text-gray-900 dark:text-white'
                        : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 ${
                      index < currentStep
                        ? 'bg-green-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
              {renderCurrentStep()}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center gap-3">
              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 py-3 px-4 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              {currentStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 py-3 px-4 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    <>
                      Create Account
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          <p className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600 font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
