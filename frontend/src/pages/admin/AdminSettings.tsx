import React from 'react';
import { Settings, Shield, CreditCard, Mail, Clock, Info, Lock } from 'lucide-react';

const settingsBlocks: {
  icon: React.ReactNode;
  title: string;
  description: string;
  items: { label: string; value: string }[];
}[] = [
  {
    icon: <CreditCard className="w-5 h-5 text-primary-500" />,
    title: 'Transaction Limits',
    description: 'Configure per-transaction and daily transfer limits (managed in database bank_settings table).',
    items: [
      { label: 'Minimum Transfer', value: '₹1.00' },
      { label: 'Maximum Transfer', value: '₹5,00,000.00' },
      { label: 'Daily Transfer Limit', value: '₹10,00,000.00' },
    ],
  },
  {
    icon: <Lock className="w-5 h-5 text-orange-500" />,
    title: 'Account Lockout Policy',
    description: 'Security policy for failed login attempts and account protection.',
    items: [
      { label: 'Max Failed Attempts', value: '5' },
      { label: 'Lock Duration', value: '30 minutes' },
      { label: 'Auto Unlock', value: 'Enabled' },
    ],
  },
  {
    icon: <Mail className="w-5 h-5 text-green-500" />,
    title: 'Email Notifications',
    description: 'Configuration for system emails such as password reset and security alerts.',
    items: [
      { label: 'SMTP Host', value: 'localhost' },
      { label: 'Port', value: '587' },
      { label: 'From Address', value: 'noreply@kaverybank.com' },
    ],
  },
  {
    icon: <Clock className="w-5 h-5 text-blue-500" />,
    title: 'Session & Token Settings',
    description: 'Authentication and token expiry configuration.',
    items: [
      { label: 'Access Token Expiry', value: '15 minutes' },
      { label: 'Refresh Token Expiry', value: '7 days' },
      { label: 'Session Type', value: 'Stateless (JWT)' },
    ],
  },
];

export const AdminSettings: React.FC = () => {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
          <Settings className="w-5 h-5 text-primary-500" />
        </div>
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Bank configuration and system policies</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {settingsBlocks.map((block) => (
          <div key={block.title} className="card">
            <div className="flex items-center gap-3 mb-4">
              {block.icon}
              <h2 className="font-semibold text-gray-900 dark:text-white">{block.title}</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{block.description}</p>
            <div className="space-y-3">
              {block.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2 px-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <span className="text-sm text-gray-600 dark:text-gray-300">{item.label}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Info className="w-5 h-5 text-blue-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">System Information</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Shield className="w-4 h-4 text-green-500" />
            Authentication: JWT + Spring Security
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <CreditCard className="w-4 h-4 text-green-500" />
            Database: MySQL 8+
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Lock className="w-4 h-4 text-green-500" />
            Password Hashing: BCrypt
          </div>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
          Setting values are managed in the database (bank_settings table) and environment configuration. No production
          secrets are stored in this panel.
        </p>
      </div>
    </div>
  );
};