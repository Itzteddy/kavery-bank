import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  CreditCard,
  ArrowLeftRight,
  History,
  Users,
  Receipt,
  Settings,
  Bell,
  Shield,
  User,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  role: 'customer' | 'admin';
}

const customerLinks = [
  { to: '/customer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customer/accounts', icon: CreditCard, label: 'Accounts' },
  { to: '/customer/transfer', icon: ArrowLeftRight, label: 'Transfer Money' },
  { to: '/customer/transactions', icon: History, label: 'Transactions' },
  { to: '/customer/beneficiaries', icon: Users, label: 'Beneficiaries' },
  { to: '/customer/bills', icon: Receipt, label: 'Bill Payments' },
  { to: '/customer/profile', icon: User, label: 'Profile' },
  { to: '/customer/security', icon: Shield, label: 'Security' },
  { to: '/customer/notifications', icon: Bell, label: 'Notifications' },
];

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/accounts', icon: CreditCard, label: 'Accounts' },
  { to: '/admin/transactions', icon: History, label: 'Transactions' },
  { to: '/admin/reports', icon: Receipt, label: 'Reports' },
  { to: '/admin/audit-logs', icon: Shield, label: 'Audit Logs' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, role }) => {
  const { logout } = useAuth();
  const links = role === 'admin' ? adminLinks : customerLinks;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 transform transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">KB</span>
            </div>
            <div>
              <h1 className="font-bold text-sm text-gray-900 dark:text-white">
                KAVERY BANK
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {role === 'admin' ? 'Admin Panel' : 'Customer Portal'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100%-8rem)]">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <link.icon className="w-5 h-5" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={logout}
            className="sidebar-link w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
