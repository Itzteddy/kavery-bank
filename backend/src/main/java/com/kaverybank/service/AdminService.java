package com.kaverybank.service;

import com.kaverybank.dto.admin.AdminDashboardResponse;
import com.kaverybank.dto.admin.AdminDepositRequest;
import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.audit.AuditLogResponse;
import java.util.Map;

public interface AdminService {
    AdminDashboardResponse getDashboardStats();
    PagedResponse<CustomerResponse> getAllCustomers(int page, int size, String search);
    CustomerResponse getCustomerById(Long customerId);
    PagedResponse<AccountResponse> getAllAccounts(int page, int size, String search);
    void blockCustomer(Long customerId);
    void unblockCustomer(Long customerId);
    void blockAccount(Long accountId);
    void unblockAccount(Long accountId);
    PagedResponse<TransactionResponse> getAllTransactions(TransactionFilterRequest filter);
    PagedResponse<AuditLogResponse> getAuditLogs(int page, int size, String action);
    Map<String, Object> getTransactionStats();
    Map<String, Object> getMonthlyActivity();
    TransactionResponse depositToCustomerAccount(Long adminUserId, AdminDepositRequest request);
}
