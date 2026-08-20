import React, { useState } from 'react';
import { authService } from '../../services/authService';
import { PasswordInput } from '../../components/ui/FormInput';
import { Shield, Key, Clock, Monitor, AlertTriangle, Lock, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const SecurityPage: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validatePassword = (pw: string): string[] => {
    const issues: string[] = [];
    if (pw.length < 8) issues.push('At least 8 characters');
    if (!/[A-Z]/.test(pw)) issues.push('One uppercase letter');
    if (!/[a-z]/.test(pw)) issues.push('One lowercase letter');
    if (!/[0-9]/.test(pw)) issues.push('One digit');
    return issues;
  };

  const handleChangePassword = async () => {
    const newErrors: Record<string, string> = {};

    if (!currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else {
      const issues = validatePassword(newPassword);
      if (issues.length > 0) {
        newErrors.newPassword = `Password must contain: ${issues.join(', ')}`;
      }
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (currentPassword && newPassword && currentPassword === newPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setLoading(true);
      await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const clearErrors = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Security Settings</h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Change Password</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Update your account password regularly</p>
          </div>
        </div>

        <div className="max-w-md space-y-1">
          <PasswordInput
            label="Current Password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              clearErrors('currentPassword');
            }}
            error={errors.currentPassword}
            placeholder="Enter current password"
          />
          <PasswordInput
            label="New Password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              clearErrors('newPassword');
            }}
            error={errors.newPassword}
            placeholder="Enter new password"
          />
          <PasswordInput
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearErrors('confirmPassword');
            }}
            error={errors.confirmPassword}
            placeholder="Re-enter new password"
          />

          {newPassword && (
            <div className="mt-2 mb-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Password strength:</p>
              <div className="space-y-1">
                {[
                  { label: 'At least 8 characters', met: newPassword.length >= 8 },
                  { label: 'One uppercase letter', met: /[A-Z]/.test(newPassword) },
                  { label: 'One lowercase letter', met: /[a-z]/.test(newPassword) },
                  { label: 'One digit', met: /[0-9]/.test(newPassword) },
                ].map((rule) => (
                  <div key={rule.label} className="flex items-center gap-2 text-xs">
                    <div className={`w-1.5 h-1.5 rounded-full ${rule.met ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
                    <span className={rule.met ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}>
                      {rule.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={handleChangePassword} className="btn-primary mt-4" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center text-purple-600">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Transaction PIN</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Additional security for transactions</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
          <Info className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Transaction PIN feature is coming soon. You will be able to set a 4-digit PIN for added security on all transfers and bill payments.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center text-green-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Login Activity</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Monitor your account access</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-200 dark:border-green-800">
            <Monitor className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">Current Session</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Active now - This browser</p>
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-100 dark:bg-green-900/20 px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <Monitor className="w-5 h-5 text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">Session Management</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">View and manage all active sessions</p>
            </div>
            <span className="text-xs text-gray-400">Coming soon</span>
          </div>
        </div>
        <button className="btn-secondary mt-4 opacity-50 cursor-not-allowed" disabled title="Coming soon">
          Log Out All Sessions
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-lg flex items-center justify-center text-amber-600">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Security Tips</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Keep your account safe</p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            'Use a strong, unique password that you don\'t use on other websites.',
            'Change your password every 90 days for better security.',
            'Never share your OTP, password, or PIN with anyone.',
            'Always log out after using internet banking on shared devices.',
            'Be cautious of phishing emails or links claiming to be from the bank.',
            'Enable two-factor authentication when available.',
            'Keep your registered mobile number and email updated.',
          ].map((tip, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700 dark:text-gray-300">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SecurityPage;
