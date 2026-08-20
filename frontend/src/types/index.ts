// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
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
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  role: string;
  userId: number;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Customer types
export interface Customer {
  id: number;
  customerId: string;
  fullName: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  mobileNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  panNumber: string;
  aadhaarNumber: string;
  occupation: string;
  monthlyIncome: number;
  profilePicture: string;
  blocked?: boolean;
  createdAt: string;
}

export interface CustomerUpdateRequest {
  fullName?: string;
  mobileNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  occupation?: string;
  monthlyIncome?: number;
}

// Account types
export interface Account {
  id: number;
  accountNumber: string;
  customerId: number;
  customerName: string;
  accountType: 'SAVINGS' | 'CURRENT';
  balance: number;
  availableBalance: number;
  ifscCode: string;
  branchName: string;
  status: 'PENDING' | 'ACTIVE' | 'BLOCKED' | 'CLOSED';
  openedDate: string;
  lastTransactionDate: string;
}

// Transaction types
export interface Transaction {
  id: number;
  transactionReference: string;
  senderAccountNumber: string;
  receiverAccountNumber: string;
  amount: number;
  transactionType: string;
  status: string;
  description: string;
  createdAt: string;
}

export interface TransferRequest {
  senderAccountId: number;
  receiverAccountNumber: string;
  amount: number;
  description: string;
}

export interface TransferResponse {
  id: number;
  transactionReference: string;
  senderAccountNumber: string;
  receiverAccountNumber: string;
  amount: number;
  status: string;
  description: string;
  createdAt: string;
}

export interface TransactionFilterRequest {
  page?: number;
  size?: number;
  accountId?: number;
  transactionType?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  sortBy?: string;
  sortDirection?: string;
}

// Deposit/Withdrawal
export interface DepositRequest {
  accountNumber: string;
  amount: number;
  description: string;
}

export interface WithdrawalRequest {
  accountNumber: string;
  amount: number;
  description: string;
}

// Beneficiary
export interface Beneficiary {
  id: number;
  beneficiaryName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  nickname: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface BeneficiaryRequest {
  beneficiaryName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  nickname: string;
}

// Bill Payment
export interface BillPaymentRequest {
  accountNumber: string;
  category: string;
  provider: string;
  consumerNumber: string;
  amount: number;
  description: string;
}

// Notification
export interface Notification {
  id: number;
  title: string;
  message: string;
  notificationType: string;
  isRead: boolean;
  entityType: string;
  entityId: number;
  createdAt: string;
}

// Admin
export interface AdminDashboard {
  totalCustomers: number;
  activeCustomers: number;
  blockedCustomers: number;
  totalAccounts: number;
  activeAccounts: number;
  totalBalance: number;
  totalTransactions: number;
  todayTransactions: number;
  failedTransactions: number;
  pendingTransactions: number;
  recentTransactions: Transaction[];
}

// Audit
export interface AuditLog {
  id: number;
  userEmail: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: number;
  ipAddress: string;
  description: string;
  result: string;
  createdAt: string;
}

// Common
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errorCode: string;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  size: number;
}

// User
export interface User {
  id: number;
  email: string;
  role: string;
}
