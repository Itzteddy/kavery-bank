import React, { useEffect, useState, useCallback } from 'react';
import { customerService } from '../../services/customerService';
import { Customer, CustomerUpdateRequest } from '../../types';
import { FormInput, TextAreaInput } from '../../components/ui/FormInput';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { User, Edit2, Save, X, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/formatters';

const ProfilePage: React.FC = () => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<CustomerUpdateRequest>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customerService.getProfile();
      setCustomer(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const startEditing = () => {
    if (!customer) return;
    setFormData({
      fullName: customer.fullName,
      mobileNumber: customer.mobileNumber,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      occupation: customer.occupation,
      monthlyIncome: customer.monthlyIncome,
    });
    setFormErrors({});
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setFormData({});
    setFormErrors({});
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.fullName?.trim()) errors.fullName = 'Name is required';
    if (!formData.mobileNumber?.trim()) errors.mobileNumber = 'Mobile number is required';
    else if (!/^\d{10}$/.test(formData.mobileNumber)) errors.mobileNumber = 'Invalid mobile number';
    if (!formData.address?.trim()) errors.address = 'Address is required';
    if (!formData.city?.trim()) errors.city = 'City is required';
    if (!formData.state?.trim()) errors.state = 'State is required';
    if (!formData.pincode?.trim()) errors.pincode = 'Pincode is required';
    else if (!/^\d{6}$/.test(formData.pincode)) errors.pincode = 'Invalid pincode';
    if (formData.monthlyIncome !== undefined && formData.monthlyIncome < 0) {
      errors.monthlyIncome = 'Income cannot be negative';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormChange = (field: keyof CustomerUpdateRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      const updated = await customerService.updateProfile(formData);
      setCustomer(updated);
      setEditing(false);
      setFormData({});
      toast.success('Profile updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((n) => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (error || !customer) {
    return <ErrorState message={error || 'Profile not found'} onRetry={fetchProfile} />;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
        {!editing ? (
          <button onClick={startEditing} className="btn-primary flex items-center gap-2">
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={cancelEditing} className="btn-secondary flex items-center gap-2" disabled={saving}>
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button onClick={handleSave} className="btn-primary flex items-center gap-2" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/20 rounded-full flex items-center justify-center text-primary-600 dark:text-primary-400 text-2xl font-bold">
            {getInitials(customer.fullName)}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{customer.fullName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{customer.email}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mt-1">ID: {customer.customerId}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personal Information</h3>
        {editing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              value={formData.fullName || ''}
              onChange={(e) => handleFormChange('fullName', e.target.value)}
              error={formErrors.fullName}
            />
            <FormInput
              label="Mobile Number"
              value={formData.mobileNumber || ''}
              onChange={(e) => handleFormChange('mobileNumber', e.target.value)}
              error={formErrors.mobileNumber}
              placeholder="10-digit mobile number"
            />
            <TextAreaInput
              label="Address"
              value={formData.address || ''}
              onChange={(e) => handleFormChange('address', e.target.value)}
              error={formErrors.address}
              rows={2}
            />
            <FormInput
              label="City"
              value={formData.city || ''}
              onChange={(e) => handleFormChange('city', e.target.value)}
              error={formErrors.city}
            />
            <FormInput
              label="State"
              value={formData.state || ''}
              onChange={(e) => handleFormChange('state', e.target.value)}
              error={formErrors.state}
            />
            <FormInput
              label="Pincode"
              value={formData.pincode || ''}
              onChange={(e) => handleFormChange('pincode', e.target.value)}
              error={formErrors.pincode}
              placeholder="6-digit pincode"
            />
            <FormInput
              label="Occupation"
              value={formData.occupation || ''}
              onChange={(e) => handleFormChange('occupation', e.target.value)}
            />
            <FormInput
              label="Monthly Income (₹)"
              type="number"
              value={formData.monthlyIncome?.toString() || ''}
              onChange={(e) => handleFormChange('monthlyIncome', parseFloat(e.target.value) || 0)}
              error={formErrors.monthlyIncome}
              min="0"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Full Name" value={customer.fullName} />
            <InfoRow label="Mobile Number" value={customer.mobileNumber} />
            <InfoRow label="Address" value={customer.address} />
            <InfoRow label="City" value={customer.city} />
            <InfoRow label="State" value={customer.state} />
            <InfoRow label="Pincode" value={customer.pincode} />
            <InfoRow label="Occupation" value={customer.occupation || '-'} />
            <InfoRow
              label="Monthly Income"
              value={customer.monthlyIncome ? `₹${customer.monthlyIncome.toLocaleString('en-IN')}` : '-'}
            />
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Identity Details</h3>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Lock className="w-3 h-3" />
            Restricted editing
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoRow label="Email" value={customer.email} />
          <InfoRow label="Date of Birth" value={formatDate(customer.dateOfBirth)} />
          <InfoRow label="Gender" value={customer.gender} />
          <InfoRow label="PAN Number" value={customer.panNumber} masked />
          <InfoRow label="Aadhaar Number" value={customer.aadhaarNumber} masked />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
          To update email, date of birth, PAN, or Aadhaar, please visit your nearest branch with valid ID proof.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Account Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoRow label="Customer ID" value={customer.customerId} />
          <InfoRow
            label="Member Since"
            value={formatDate(customer.createdAt)}
          />
        </div>
      </div>
    </div>
  );
};

const InfoRow: React.FC<{ label: string; value: string; masked?: boolean }> = ({ label, value, masked }) => (
  <div className="py-2">
    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-900 dark:text-white">
      {masked ? maskValue(value) : value}
    </p>
  </div>
);

function maskValue(value: string): string {
  if (!value || value.length < 4) return '****';
  return '*'.repeat(value.length - 4) + value.slice(-4);
}

export default ProfilePage;
