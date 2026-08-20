import React from 'react';
import { Shield, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="bg-gray-900 text-gray-300">
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">KB</span>
            </div>
            <span className="font-bold text-white">KAVERY BANK</span>
          </div>
          <p className="text-sm text-gray-400">
            Secure Banking. Smarter Future.
          </p>
          <div className="flex items-center gap-2 mt-3 text-sm">
            <Shield className="w-4 h-4 text-green-500" />
            <span>256-bit SSL Encrypted</span>
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="/" className="hover:text-white transition-colors">
                Home
              </a>
            </li>
            <li>
              <a href="/login" className="hover:text-white transition-colors">
                Login
              </a>
            </li>
            <li>
              <a href="/register" className="hover:text-white transition-colors">
                Open Account
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-4">Legal</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <span className="hover:text-white transition-colors cursor-pointer">
                Privacy Policy
              </span>
            </li>
            <li>
              <span className="hover:text-white transition-colors cursor-pointer">
                Terms of Service
              </span>
            </li>
            <li>
              <span className="hover:text-white transition-colors cursor-pointer">
                Security
              </span>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-4">Contact</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4" /> 1800-XXX-XXXX
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4" /> support@kaverybank.com
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Bangalore, India
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} KAVERY BANK. All rights reserved.
        Secure Banking. Smarter Future.
      </div>
    </div>
  </footer>
);
