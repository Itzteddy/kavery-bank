package com.kaverybank.controller;

import com.kaverybank.dto.admin.AdminDashboardResponse;
import com.kaverybank.dto.admin.AdminDepositRequest;
import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.audit.AuditLogResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final AdminService adminService;
    private final UserContext userContext;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDashboardStats(), "Dashboard stats retrieved"));
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<PagedResponse<CustomerResponse>>> getCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllCustomers(page, size, search), "Customers retrieved"));
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getCustomerById(id), "Customer retrieved"));
    }

    @GetMapping("/accounts")
    public ResponseEntity<ApiResponse<PagedResponse<AccountResponse>>> getAccounts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllAccounts(page, size, search), "Accounts retrieved"));
    }

    @PutMapping("/customers/{id}/block")
    public ResponseEntity<ApiResponse<Void>> blockCustomer(@PathVariable Long id) {
        adminService.blockCustomer(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Customer blocked successfully"));
    }

    @PutMapping("/customers/{id}/unblock")
    public ResponseEntity<ApiResponse<Void>> unblockCustomer(@PathVariable Long id) {
        adminService.unblockCustomer(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Customer unblocked successfully"));
    }

    @PutMapping("/accounts/{id}/block")
    public ResponseEntity<ApiResponse<Void>> blockAccount(@PathVariable Long id) {
        adminService.blockAccount(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Account blocked successfully"));
    }

    @PutMapping("/accounts/{id}/unblock")
    public ResponseEntity<ApiResponse<Void>> unblockAccount(@PathVariable Long id) {
        adminService.unblockAccount(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Account unblocked successfully"));
    }

    @PostMapping("/deposit")
    public ResponseEntity<ApiResponse<TransactionResponse>> depositToAccount(
            @Valid @RequestBody AdminDepositRequest request) {
        Long adminUserId = userContext.getCurrentUserId();
        TransactionResponse response = adminService.depositToCustomerAccount(adminUserId, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Funds credited to customer account successfully"));
    }

    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponse>>> getTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) String transactionType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection) {
        TransactionFilterRequest filter = new TransactionFilterRequest();
        filter.setPage(page);
        filter.setSize(size);
        filter.setAccountId(accountId);
        filter.setTransactionType(transactionType);
        filter.setStatus(status);
        filter.setStartDate(startDate);
        filter.setEndDate(endDate);
        filter.setSortBy(sortBy != null ? sortBy : "createdAt");
        filter.setSortDirection(sortDirection);
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllTransactions(filter), "Transactions retrieved"));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<PagedResponse<AuditLogResponse>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String action) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAuditLogs(page, size, action), "Audit logs retrieved"));
    }

    @GetMapping("/reports/transactions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTransactionStats() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getTransactionStats(), "Transaction stats retrieved"));
    }

    @GetMapping("/reports/monthly")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMonthlyActivity() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getMonthlyActivity(), "Monthly activity retrieved"));
    }
}
