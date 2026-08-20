import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  CreditCard,
  History,
  Receipt,
  BarChart3,
  Lock,
  CheckCircle,
  Phone,
  Globe,
  Eye,
  Database,
  Users,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Secure Transfers',
    description: 'Send and receive money with bank-grade encryption and multi-layer security protocols.',
  },
  {
    icon: <CreditCard className="w-6 h-6" />,
    title: 'Account Management',
    description: 'Manage savings, current, and fixed deposit accounts from a single dashboard.',
  },
  {
    icon: <History className="w-6 h-6" />,
    title: 'Transaction Tracking',
    description: 'Real-time tracking of all transactions with detailed history and exportable statements.',
  },
  {
    icon: <Receipt className="w-6 h-6" />,
    title: 'Bill Payments',
    description: 'Pay utility bills, credit cards, and subscriptions seamlessly from your account.',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Smart Analytics',
    description: 'Gain insights into your spending patterns with intelligent financial analytics.',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Security Alerts',
    description: 'Instant notifications for suspicious activity and unauthorized access attempts.',
  },
];

const securityFeatures = [
  {
    icon: <Lock className="w-5 h-5" />,
    title: 'Secure Authentication',
    description: 'Multi-factor authentication with OTP verification and biometric support.',
  },
  {
    icon: <Eye className="w-5 h-5" />,
    title: 'Encrypted Communication',
    description: 'End-to-end AES-256 encryption for all data in transit and at rest.',
  },
  {
    icon: <CheckCircle className="w-5 h-5" />,
    title: 'Transaction Verification',
    description: 'Dual authorization and real-time fraud detection for every transaction.',
  },
  {
    icon: <Database className="w-5 h-5" />,
    title: 'Audit Logging',
    description: 'Comprehensive activity logs with tamper-proof audit trails for compliance.',
  },
];

const stats = [
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Trusted by thousands',
    description: 'A growing community of customers who rely on Kavery Bank for their daily banking needs.',
  },
  {
    icon: <Lock className="w-6 h-6" />,
    title: 'Secure transactions',
    description: 'Industry-standard security measures to protect every transaction you make.',
  },
  {
    icon: <Phone className="w-6 h-6" />,
    title: '24/7 support',
    description: 'Round-the-clock customer support to assist you whenever you need help.',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Accessible anywhere',
    description: 'Bank from anywhere with our responsive platform accessible on all devices.',
  },
];

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-8">
              <Shield className="w-4 h-4 text-green-300" />
              <span className="text-sm font-medium text-white/90">Secure Banking Platform</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Banking Made <span className="text-green-300">Smarter</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-4 max-w-2xl mx-auto">
              KAVERY BANK — Secure Banking. Smarter Future.
            </p>
            <p className="text-base text-white/60 mb-10 max-w-xl mx-auto">
              Experience modern banking with powerful features designed to give you full control over your finances.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-white text-primary-700 hover:bg-gray-100 font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-black/10"
              >
                Login
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border-2 border-white/30 text-white hover:bg-white/10 font-semibold px-8 py-3.5 rounded-xl transition-all duration-200"
              >
                Open Account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-gray-950 to-transparent" />
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Features</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-3 mb-4">
              Everything you need to bank smarter
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Our platform provides all the tools you need to manage your finances effectively and securely.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-200"
              >
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 md:py-28 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Security</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-3 mb-6">
                Your security is our top priority
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
                We employ industry-leading security measures to ensure your money and data remain protected at all times.
              </p>
              <div className="space-y-5">
                {securityFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      {feature.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{feature.title}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-3xl p-8 md:p-12">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                      <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">Security Status</p>
                      <p className="text-xs text-green-600 dark:text-green-400">All systems protected</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {['256-bit Encryption', 'Multi-Factor Authentication', 'Real-time Fraud Detection', 'Secure Socket Layer'].map(
                      (item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          {item}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 md:py-28 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-3 mb-4">
              Built for your financial success
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              We combine modern technology with trusted banking practices to deliver an experience you can count on.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center mx-auto mb-4">
                  {stat.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{stat.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{stat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to start?</h2>
          <p className="text-lg text-white/80 mb-10 max-w-xl mx-auto">
            Open your account today and experience banking the way it should be — simple, secure, and smart.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary-700 hover:bg-gray-100 font-semibold px-10 py-4 rounded-xl transition-all duration-200 shadow-lg text-lg"
          >
            Open Account
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">KB</span>
              </div>
              <div>
                <p className="text-white font-semibold">KAVERY BANK</p>
                <p className="text-xs text-gray-500">Secure Banking. Smarter Future.</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link to="/login" className="hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
              <span className="text-gray-600">&copy; {new Date().getFullYear()} Kavery Bank. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
