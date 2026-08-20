-- ============================================================================
-- Kavery Bank - Complete Database Schema
-- Version: 1.0.0
-- Description: MySQL database schema for Kavery Bank banking application
-- Compatible with: MySQL 8.0+, phpMyAdmin
-- ============================================================================

-- ============================================================================
-- DATABASE CREATION
-- ============================================================================

CREATE DATABASE IF NOT EXISTS kavery_bank
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE kavery_bank;

-- ============================================================================
-- DROP EXISTING TABLES (respecting foreign key dependencies)
-- ============================================================================

DROP TABLE IF EXISTS bank_settings;
DROP TABLE IF EXISTS bill_payments;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS refresh_tokens;
DROP TABLE IF EXISTS password_reset_tokens;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS beneficiaries;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;

-- ============================================================================
-- TABLE: users - Authentication table
-- ============================================================================

CREATE TABLE users (
    id                    BIGINT          NOT NULL AUTO_INCREMENT,
    email                 VARCHAR(255)    NOT NULL,
    password_hash         VARCHAR(255)    NOT NULL,
    role                  ENUM('ROLE_ADMIN','ROLE_CUSTOMER') NOT NULL DEFAULT 'ROLE_CUSTOMER',
    enabled               BOOLEAN         NOT NULL DEFAULT TRUE,
    account_locked        BOOLEAN         NOT NULL DEFAULT FALSE,
    failed_login_attempts INT             DEFAULT 0,
    lock_time             DATETIME        NULL,
    last_login            DATETIME        NULL,
    created_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: customers - Customer profiles
-- ============================================================================

CREATE TABLE customers (
    id                BIGINT          NOT NULL AUTO_INCREMENT,
    user_id           BIGINT          NOT NULL,
    customer_id       VARCHAR(20)     NOT NULL,
    full_name         VARCHAR(255)    NOT NULL,
    date_of_birth     DATE            NOT NULL,
    gender            ENUM('MALE','FEMALE','OTHER') NOT NULL,
    mobile_number     VARCHAR(15)     NOT NULL,
    address           TEXT            NULL,
    city              VARCHAR(100)    NULL,
    state             VARCHAR(100)    NULL,
    pincode           VARCHAR(10)     NULL,
    pan_number        VARCHAR(20)     NULL,
    aadhaar_number    VARCHAR(20)     NULL,
    occupation        VARCHAR(100)    NULL,
    profile_picture   VARCHAR(500)    NULL,
    monthly_income    DECIMAL(15,2)   DEFAULT 0.00,
    created_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_customers_user_id (user_id),
    UNIQUE KEY uk_customers_customer_id (customer_id),
    UNIQUE KEY uk_customers_mobile (mobile_number),
    UNIQUE KEY uk_customers_pan (pan_number),
    UNIQUE KEY uk_customers_aadhaar (aadhaar_number),
    INDEX idx_customers_customer_id (customer_id),
    INDEX idx_customers_mobile (mobile_number),
    CONSTRAINT fk_customers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: branches - Bank branches
-- ============================================================================

CREATE TABLE branches (
    id            BIGINT          NOT NULL AUTO_INCREMENT,
    branch_code   VARCHAR(20)     NOT NULL,
    branch_name   VARCHAR(200)    NOT NULL,
    address       TEXT            NULL,
    city          VARCHAR(100)    NULL,
    state         VARCHAR(100)    NULL,
    ifsc_prefix   VARCHAR(10)     NOT NULL,
    phone         VARCHAR(15)     NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_branches_code (branch_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: accounts - Bank accounts
-- ============================================================================

CREATE TABLE accounts (
    id                      BIGINT          NOT NULL AUTO_INCREMENT,
    account_number          VARCHAR(20)     NOT NULL,
    customer_id             BIGINT          NOT NULL,
    account_type            ENUM('SAVINGS','CURRENT') NOT NULL DEFAULT 'SAVINGS',
    balance                 DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    available_balance       DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    ifsc_code               VARCHAR(20)     NOT NULL,
    branch_id               BIGINT          NULL,
    status                  ENUM('PENDING','ACTIVE','BLOCKED','CLOSED') NOT NULL DEFAULT 'PENDING',
    opened_date             DATE            NOT NULL,
    last_transaction_date   DATETIME        NULL,
    created_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_accounts_number (account_number),
    INDEX idx_accounts_number (account_number),
    INDEX idx_accounts_customer (customer_id),
    INDEX idx_accounts_status (status),
    CONSTRAINT fk_accounts_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    CONSTRAINT fk_accounts_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: beneficiaries - Saved beneficiaries
-- ============================================================================

CREATE TABLE beneficiaries (
    id                  BIGINT          NOT NULL AUTO_INCREMENT,
    customer_id         BIGINT          NOT NULL,
    beneficiary_name    VARCHAR(255)    NOT NULL,
    account_number      VARCHAR(20)     NOT NULL,
    ifsc_code           VARCHAR(20)     NOT NULL,
    bank_name           VARCHAR(200)    NOT NULL,
    nickname            VARCHAR(100)    NULL,
    status              ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_beneficiaries_customer (customer_id),
    CONSTRAINT fk_beneficiaries_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: transactions - All financial transactions
-- ============================================================================

CREATE TABLE transactions (
    id                    BIGINT          NOT NULL AUTO_INCREMENT,
    transaction_reference VARCHAR(50)     NOT NULL,
    sender_account_id     BIGINT          NULL,
    receiver_account_id   BIGINT          NULL,
    amount                DECIMAL(15,2)   NOT NULL,
    transaction_type      ENUM('DEPOSIT','WITHDRAWAL','TRANSFER','BILL_PAYMENT','CREDIT','DEBIT','REFUND','REVERSAL') NOT NULL,
    status                ENUM('PENDING','SUCCESS','FAILED','REVERSED') NOT NULL DEFAULT 'PENDING',
    description           TEXT            NULL,
    created_by            BIGINT          NULL,
    created_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_transactions_reference (transaction_reference),
    INDEX idx_transactions_reference (transaction_reference),
    INDEX idx_transactions_sender (sender_account_id),
    INDEX idx_transactions_receiver (receiver_account_id),
    INDEX idx_transactions_type (transaction_type),
    INDEX idx_transactions_status (status),
    INDEX idx_transactions_created (created_at),
    CONSTRAINT fk_transactions_sender FOREIGN KEY (sender_account_id) REFERENCES accounts(id) ON DELETE SET NULL,
    CONSTRAINT fk_transactions_receiver FOREIGN KEY (receiver_account_id) REFERENCES accounts(id) ON DELETE SET NULL,
    CONSTRAINT fk_transactions_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: notifications - User notifications
-- ============================================================================

CREATE TABLE notifications (
    id                  BIGINT          NOT NULL AUTO_INCREMENT,
    user_id             BIGINT          NOT NULL,
    title               VARCHAR(255)    NOT NULL,
    message             TEXT            NOT NULL,
    notification_type   ENUM('LOGIN','LOGOUT','TRANSFER_SUCCESS','TRANSFER_FAILURE','DEPOSIT','WITHDRAWAL','BILL_PAYMENT','PASSWORD_CHANGED','PROFILE_CHANGED','SECURITY_ALERT','ACCOUNT_STATUS','GENERAL') NOT NULL,
    is_read             BOOLEAN         DEFAULT FALSE,
    entity_type         VARCHAR(50)     NULL,
    entity_id           BIGINT          NULL,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_notifications_user (user_id),
    INDEX idx_notifications_read (is_read),
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: password_reset_tokens - Password reset tokens
-- ============================================================================

CREATE TABLE password_reset_tokens (
    id            BIGINT          NOT NULL AUTO_INCREMENT,
    user_id       BIGINT          NOT NULL,
    token         VARCHAR(255)    NOT NULL,
    expiry_date   DATETIME        NOT NULL,
    used          BOOLEAN         DEFAULT FALSE,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_prt_token (token),
    INDEX idx_prt_token (token),
    CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: refresh_tokens - JWT refresh tokens
-- ============================================================================

CREATE TABLE refresh_tokens (
    id            BIGINT          NOT NULL AUTO_INCREMENT,
    user_id       BIGINT          NOT NULL,
    token         VARCHAR(255)    NOT NULL,
    expiry_date   DATETIME        NOT NULL,
    revoked       BOOLEAN         DEFAULT FALSE,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_rt_token (token),
    INDEX idx_rt_token (token),
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: audit_logs - Complete audit trail
-- ============================================================================

CREATE TABLE audit_logs (
    id            BIGINT          NOT NULL AUTO_INCREMENT,
    user_id       BIGINT          NULL,
    user_email    VARCHAR(255)    NULL,
    user_role     VARCHAR(50)     NULL,
    action        VARCHAR(100)    NOT NULL,
    entity_type   VARCHAR(100)    NULL,
    entity_id     BIGINT          NULL,
    ip_address    VARCHAR(45)     NULL,
    description   TEXT            NULL,
    result        ENUM('SUCCESS','FAILURE','PENDING') DEFAULT 'SUCCESS',
    old_value     TEXT            NULL,
    new_value     TEXT            NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_created (created_at),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: bill_payments - Bill payment records
-- ============================================================================

CREATE TABLE bill_payments (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    transaction_id  BIGINT          NOT NULL,
    category        ENUM('ELECTRICITY','WATER','INTERNET','MOBILE_RECHARGE','DTH','INSURANCE','CREDIT_CARD') NOT NULL,
    provider        VARCHAR(200)    NOT NULL,
    consumer_number VARCHAR(50)     NOT NULL,
    amount          DECIMAL(15,2)   NOT NULL,
    status          ENUM('PENDING','SUCCESS','FAILED') DEFAULT 'PENDING',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_billpay_transaction (transaction_id),
    CONSTRAINT fk_billpay_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TABLE: bank_settings - System configuration
-- ============================================================================

CREATE TABLE bank_settings (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    setting_key     VARCHAR(100)    NOT NULL,
    setting_value   TEXT            NOT NULL,
    description     TEXT            NULL,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_bank_settings_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ############################################################################
-- ############################################################################
--
--                         SEED DATA (Development Only)
--
-- ############################################################################
-- ############################################################################


-- ============================================================================
-- SEED: Admin User
-- ============================================================================

-- Development data: Admin user
-- Email: admin@kaverybank.com | Password: Admin@123
INSERT INTO users (email, password_hash, role, enabled, account_locked, failed_login_attempts)
VALUES ('admin@kaverybank.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_ADMIN', TRUE, FALSE, 0);

-- ============================================================================
-- SEED: Customers (must come after users)
-- ============================================================================

-- Development data: Customer 1 - John Doe
-- Email: john.doe@email.com | Password: Customer@123
INSERT INTO users (email, password_hash, role, enabled, account_locked, failed_login_attempts)
VALUES ('john.doe@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_CUSTOMER', TRUE, FALSE, 0);

-- Development data: Customer 2 - Jane Smith
-- Email: jane.smith@email.com | Password: Customer@123
INSERT INTO users (email, password_hash, role, enabled, account_locked, failed_login_attempts)
VALUES ('jane.smith@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_CUSTOMER', TRUE, FALSE, 0);

-- ============================================================================
-- SEED: Customer Profiles
-- ============================================================================

-- Development data: Customer profile for John Doe (user_id = 2)
INSERT INTO customers (user_id, customer_id, full_name, date_of_birth, gender, mobile_number, address, city, state, pincode, occupation, monthly_income)
VALUES (2, 'KB-CUST-000001', 'John Doe', '1990-05-15', 'MALE', '9876543210', '123 MG Road, Indiranagar', 'Bangalore', 'Karnataka', '560038', 'Software Engineer', 95000.00);

-- Development data: Customer profile for Jane Smith (user_id = 3)
INSERT INTO customers (user_id, customer_id, full_name, date_of_birth, gender, mobile_number, address, city, state, pincode, occupation, monthly_income)
VALUES (3, 'KB-CUST-000002', 'Jane Smith', '1985-08-22', 'FEMALE', '9876543211', '456 Brigade Road', 'Bangalore', 'Karnataka', '560001', 'Business Analyst', 110000.00);

-- ============================================================================
-- SEED: Branches
-- ============================================================================

-- Development data: Main branch
INSERT INTO branches (branch_code, branch_name, address, city, state, ifsc_prefix, phone)
VALUES ('KB001', 'KAVERY BANK Main Branch', '100 MG Road, Central Business District', 'Bangalore', 'Karnataka', 'KAVB', '080-25551234');

-- ============================================================================
-- SEED: Accounts
-- ============================================================================

-- Development data: John Doe - Savings Account (customer_id = 1)
INSERT INTO accounts (account_number, customer_id, account_type, balance, available_balance, ifsc_code, branch_id, status, opened_date, last_transaction_date)
VALUES ('1000000001', 1, 'SAVINGS', 50000.00, 50000.00, 'KAVB0001', 1, 'ACTIVE', '2023-01-15', '2026-08-19 10:30:00');

-- Development data: John Doe - Current Account (customer_id = 1)
INSERT INTO accounts (account_number, customer_id, account_type, balance, available_balance, ifsc_code, branch_id, status, opened_date, last_transaction_date)
VALUES ('1000000002', 1, 'CURRENT', 150000.00, 150000.00, 'KAVB0001', 1, 'ACTIVE', '2023-03-20', '2026-08-18 16:45:00');

-- Development data: Jane Smith - Savings Account (customer_id = 2)
INSERT INTO accounts (account_number, customer_id, account_type, balance, available_balance, ifsc_code, branch_id, status, opened_date, last_transaction_date)
VALUES ('1000000003', 2, 'SAVINGS', 75000.00, 75000.00, 'KAVB0001', 1, 'ACTIVE', '2023-02-10', '2026-08-19 09:15:00');

-- ============================================================================
-- SEED: Beneficiaries
-- ============================================================================

-- Development data: John Doe has Jane Smith as beneficiary
INSERT INTO beneficiaries (customer_id, beneficiary_name, account_number, ifsc_code, bank_name, nickname, status)
VALUES (1, 'Jane Smith', '1000000003', 'KAVB0001', 'Kavery Bank', 'Jane', 'ACTIVE');

-- ============================================================================
-- SEED: Transactions
-- ============================================================================

-- Development data: Deposit into John's savings account
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000001', NULL, 1, 25000.00, 'DEPOSIT', 'SUCCESS', 'Cash deposit at main branch', 1, '2026-08-15 10:00:00');

-- Development data: Transfer from John's savings to Jane's savings
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000002', 1, 3, 10000.00, 'TRANSFER', 'SUCCESS', 'Monthly rent payment to Jane', 2, '2026-08-16 11:30:00');

-- Development data: Withdrawal from John's current account
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000003', 2, NULL, 5000.00, 'WITHDRAWAL', 'SUCCESS', 'ATM withdrawal - Koramangala branch', 2, '2026-08-17 14:20:00');

-- Development data: Transfer from Jane to John's current account
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000004', 3, 2, 15000.00, 'TRANSFER', 'SUCCESS', 'Share of joint expense reimbursement', 3, '2026-08-18 09:45:00');

-- Development data: Deposit into Jane's savings account
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000005', NULL, 3, 50000.00, 'DEPOSIT', 'SUCCESS', 'Salary credit', 1, '2026-08-19 08:00:00');

-- Development data: Failed transfer attempt (insufficient funds scenario)
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000006', 1, 3, 200000.00, 'TRANSFER', 'FAILED', 'Transfer failed - amount exceeds available balance', 2, '2026-08-19 09:30:00');

-- Development data: Bill payment from John's savings account
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000007', 1, NULL, 2500.00, 'BILL_PAYMENT', 'SUCCESS', 'Electricity bill payment - BESCOM', 2, '2026-08-19 10:30:00');

-- Development data: Refund transaction
INSERT INTO transactions (transaction_reference, sender_account_id, receiver_account_id, amount, transaction_type, status, description, created_by, created_at)
VALUES ('TXN-20260819-000008', NULL, 2, 1200.00, 'REFUND', 'SUCCESS', 'Refund for reversed transaction TXN-20260815-000099', 1, '2026-08-19 11:00:00');

-- ============================================================================
-- SEED: Bill Payments
-- ============================================================================

-- Development data: Bill payment record for the bill payment transaction (transaction_id = 7)
INSERT INTO bill_payments (transaction_id, category, provider, consumer_number, amount, status, created_at)
VALUES (7, 'ELECTRICITY', 'BESCOM (Bangalore Electric Supply Company)', 'BW-9876543210', 2500.00, 'SUCCESS', '2026-08-19 10:30:00');

-- ============================================================================
-- SEED: Notifications
-- ============================================================================

-- Development data: Notifications for John Doe (user_id = 2)
INSERT INTO notifications (user_id, title, message, notification_type, is_read, created_at)
VALUES (2, 'Deposit Successful', 'Your savings account (1000000001) has been credited with INR 25,000.00', 'DEPOSIT', TRUE, '2026-08-15 10:01:00');

INSERT INTO notifications (user_id, title, message, notification_type, is_read, created_at)
VALUES (2, 'Transfer Successful', 'INR 10,000.00 transferred from your savings account (1000000001) to Jane Smith (1000000003)', 'TRANSFER_SUCCESS', TRUE, '2026-08-16 11:31:00');

INSERT INTO notifications (user_id, title, message, notification_type, is_read, created_at)
VALUES (2, 'Transfer Failed', 'Your transfer of INR 2,00,000.00 to Jane Smith failed due to insufficient funds', 'TRANSFER_FAILURE', FALSE, '2026-08-19 09:31:00');

-- Development data: Notifications for Jane Smith (user_id = 3)
INSERT INTO notifications (user_id, title, message, notification_type, is_read, created_at)
VALUES (3, 'Deposit Successful', 'Your savings account (1000000003) has been credited with INR 50,000.00 (Salary Credit)', 'DEPOSIT', FALSE, '2026-08-19 08:01:00');

INSERT INTO notifications (user_id, title, message, notification_type, is_read, created_at)
VALUES (3, 'Transfer Received', 'INR 15,000.00 received from John Doe (1000000002) into your savings account', 'TRANSFER_SUCCESS', FALSE, '2026-08-18 09:46:00');

-- ============================================================================
-- SEED: Bank Settings
-- ============================================================================

-- Development data: System configuration
INSERT INTO bank_settings (setting_key, setting_value, description)
VALUES ('min_transfer_amount', '1.00', 'Minimum amount allowed per transfer in INR');

INSERT INTO bank_settings (setting_key, setting_value, description)
VALUES ('max_transfer_amount', '500000.00', 'Maximum amount allowed per transfer in INR');

INSERT INTO bank_settings (setting_key, setting_value, description)
VALUES ('daily_transfer_limit', '1000000.00', 'Maximum total transfer amount per day in INR');

INSERT INTO bank_settings (setting_key, setting_value, description)
VALUES ('max_login_attempts', '5', 'Number of failed login attempts before account is locked');

INSERT INTO bank_settings (setting_key, setting_value, description)
VALUES ('account_lock_duration_minutes', '30', 'Duration in minutes for which account remains locked after max failed attempts');


-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
