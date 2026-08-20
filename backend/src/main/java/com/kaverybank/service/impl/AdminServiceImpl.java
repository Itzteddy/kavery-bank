package com.kaverybank.service.impl;

import com.kaverybank.dto.admin.AdminDashboardResponse;
import com.kaverybank.dto.admin.AdminDepositRequest;
import com.kaverybank.dto.audit.AuditLogResponse;
import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.entity.*;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.Transaction.TransactionStatus;
import com.kaverybank.exception.InvalidTransactionException;
import com.kaverybank.exception.ResourceNotFoundException;
import com.kaverybank.mapper.AccountMapper;
import com.kaverybank.mapper.AuditLogMapper;
import com.kaverybank.mapper.CustomerMapper;
import com.kaverybank.mapper.TransactionMapper;
import com.kaverybank.repository.*;
import com.kaverybank.service.AdminService;
import com.kaverybank.service.NotificationService;
import com.kaverybank.util.TransactionReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminServiceImpl implements AdminService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Override
    public AdminDashboardResponse getDashboardStats() {
        long totalCustomers = customerRepository.count();
        long activeCustomers = customerRepository.countByUserEnabled(true);
        long blockedCustomers = totalCustomers - activeCustomers;

        long totalAccounts = accountRepository.count();
        long activeAccounts = accountRepository.countByStatus(Account.AccountStatus.ACTIVE);
        BigDecimal totalBalance = accountRepository.sumBalanceByStatus(Account.AccountStatus.ACTIVE);
        if (totalBalance == null) totalBalance = BigDecimal.ZERO;

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        long totalTransactions = transactionRepository.count();
        long todayTransactions = transactionRepository.countByCreatedAtBetween(todayStart, todayEnd);
        long failedTransactions = transactionRepository.countByStatus(TransactionStatus.FAILED);
        long pendingTransactions = transactionRepository.countByStatus(TransactionStatus.PENDING);

        Pageable recentPageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Transaction> recentPage = transactionRepository.findAll(recentPageable);
        List<TransactionResponse> recentTransactions = recentPage.getContent().stream()
                .map(TransactionMapper::toResponse)
                .collect(Collectors.toList());

        return AdminDashboardResponse.builder()
                .totalCustomers(totalCustomers)
                .activeCustomers(activeCustomers)
                .blockedCustomers(blockedCustomers)
                .totalAccounts(totalAccounts)
                .activeAccounts(activeAccounts)
                .totalBalance(totalBalance)
                .totalTransactions(totalTransactions)
                .todayTransactions(todayTransactions)
                .failedTransactions(failedTransactions)
                .pendingTransactions(pendingTransactions)
                .recentTransactions(recentTransactions)
                .build();
    }

    @Override
    public PagedResponse<CustomerResponse> getAllCustomers(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Customer> customerPage = customerRepository.findAll(pageable);

        List<CustomerResponse> content = customerPage.getContent().stream()
                .map(CustomerMapper::toResponse)
                .collect(Collectors.toList());

        return PagedResponse.<CustomerResponse>builder()
                .content(content)
                .totalElements(customerPage.getTotalElements())
                .totalPages(customerPage.getTotalPages())
                .currentPage(customerPage.getNumber())
                .size(customerPage.getSize())
                .build();
    }

    @Override
    public CustomerResponse getCustomerById(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));
        return CustomerMapper.toResponse(customer);
    }

    @Override
    public PagedResponse<AccountResponse> getAllAccounts(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Account> accountPage = accountRepository.findAll(pageable);

        List<AccountResponse> content = accountPage.getContent().stream()
                .map(AccountMapper::toResponse)
                .collect(Collectors.toList());

        return PagedResponse.<AccountResponse>builder()
                .content(content)
                .totalElements(accountPage.getTotalElements())
                .totalPages(accountPage.getTotalPages())
                .currentPage(accountPage.getNumber())
                .size(accountPage.getSize())
                .build();
    }

    @Override
    @Transactional
    public void blockCustomer(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));

        User user = customer.getUser();
        if (!user.isEnabled()) {
            throw new InvalidTransactionException("Customer is already blocked");
        }

        user.setEnabled(false);
        userRepository.save(user);

        AuditLog auditLog = AuditLog.builder()
                .userId(user.getId())
                .userEmail(user.getEmail())
                .userRole(user.getRole().name())
                .action("BLOCK_CUSTOMER")
                .entityType("User")
                .entityId(user.getId())
                .description("Customer account blocked by admin")
                .result(AuditResult.SUCCESS)
                .build();
        auditLogRepository.save(auditLog);
    }

    @Override
    @Transactional
    public void unblockCustomer(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));

        User user = customer.getUser();
        if (user.isEnabled()) {
            throw new InvalidTransactionException("Customer is not blocked");
        }

        user.setEnabled(true);
        user.setFailedLoginAttempts(0);
        user.setAccountLocked(false);
        user.setLockTime(null);
        userRepository.save(user);

        AuditLog auditLog = AuditLog.builder()
                .userId(user.getId())
                .userEmail(user.getEmail())
                .userRole(user.getRole().name())
                .action("UNBLOCK_CUSTOMER")
                .entityType("User")
                .entityId(user.getId())
                .description("Customer account unblocked by admin")
                .result(AuditResult.SUCCESS)
                .build();
        auditLogRepository.save(auditLog);
    }

    @Override
    @Transactional
    public void blockAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));

        if (account.getStatus() == Account.AccountStatus.BLOCKED) {
            throw new InvalidTransactionException("Account is already blocked");
        }

        account.setStatus(Account.AccountStatus.BLOCKED);
        accountRepository.save(account);

        AuditLog auditLog = AuditLog.builder()
                .userId(account.getCustomer().getUser().getId())
                .userEmail(account.getCustomer().getUser().getEmail())
                .userRole(account.getCustomer().getUser().getRole().name())
                .action("BLOCK_ACCOUNT")
                .entityType("Account")
                .entityId(account.getId())
                .description("Account " + account.getAccountNumber() + " blocked by admin")
                .result(AuditResult.SUCCESS)
                .build();
        auditLogRepository.save(auditLog);
    }

    @Override
    @Transactional
    public void unblockAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));

        if (account.getStatus() != Account.AccountStatus.BLOCKED) {
            throw new InvalidTransactionException("Account is not blocked");
        }

        account.setStatus(Account.AccountStatus.ACTIVE);
        accountRepository.save(account);

        AuditLog auditLog = AuditLog.builder()
                .userId(account.getCustomer().getUser().getId())
                .userEmail(account.getCustomer().getUser().getEmail())
                .userRole(account.getCustomer().getUser().getRole().name())
                .action("UNBLOCK_ACCOUNT")
                .entityType("Account")
                .entityId(account.getId())
                .description("Account " + account.getAccountNumber() + " unblocked by admin")
                .result(AuditResult.SUCCESS)
                .build();
        auditLogRepository.save(auditLog);
    }

    @Override
    public PagedResponse<TransactionResponse> getAllTransactions(TransactionFilterRequest filter) {
        Sort sort = Sort.by(Sort.Direction.fromString(filter.getSortDirection()), filter.getSortBy());
        Pageable pageable = PageRequest.of(filter.getPage(), filter.getSize(), sort);

        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        if (filter.getStartDate() != null && !filter.getStartDate().isEmpty()) {
            startDate = LocalDate.parse(filter.getStartDate(), formatter).atStartOfDay();
        }
        if (filter.getEndDate() != null && !filter.getEndDate().isEmpty()) {
            endDate = LocalDate.parse(filter.getEndDate(), formatter).atTime(23, 59, 59);
        }

        Page<Transaction> transactionPage;
        if (startDate != null && endDate != null) {
            transactionPage = transactionRepository.findByCreatedAtBetween(startDate, endDate, pageable);
        } else {
            transactionPage = transactionRepository.findAll(pageable);
        }

        List<TransactionResponse> content = transactionPage.getContent().stream()
                .map(TransactionMapper::toResponse)
                .collect(Collectors.toList());

        return PagedResponse.<TransactionResponse>builder()
                .content(content)
                .totalElements(transactionPage.getTotalElements())
                .totalPages(transactionPage.getTotalPages())
                .currentPage(transactionPage.getNumber())
                .size(transactionPage.getSize())
                .build();
    }

    @Override
    public PagedResponse<AuditLogResponse> getAuditLogs(int page, int size, String action) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<AuditLog> auditLogPage;
        if (action != null && !action.isEmpty()) {
            auditLogPage = auditLogRepository.findByAction(action, pageable);
        } else {
            auditLogPage = auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
        }

        List<AuditLogResponse> content = auditLogPage.getContent().stream()
                .map(AuditLogMapper::toResponse)
                .collect(Collectors.toList());

        return PagedResponse.<AuditLogResponse>builder()
                .content(content)
                .totalElements(auditLogPage.getTotalElements())
                .totalPages(auditLogPage.getTotalPages())
                .currentPage(auditLogPage.getNumber())
                .size(auditLogPage.getSize())
                .build();
    }

    @Override
    public Map<String, Object> getTransactionStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalTransactions", transactionRepository.count());
        stats.put("successfulTransactions", transactionRepository.countByStatus(TransactionStatus.SUCCESS));
        stats.put("failedTransactions", transactionRepository.countByStatus(TransactionStatus.FAILED));
        stats.put("pendingTransactions", transactionRepository.countByStatus(TransactionStatus.PENDING));

        BigDecimal totalDeposited = transactionRepository.sumAmountByTypeAndStatus(
                Transaction.TransactionType.DEPOSIT, TransactionStatus.SUCCESS);
        stats.put("totalDeposited", totalDeposited != null ? totalDeposited : BigDecimal.ZERO);

        BigDecimal totalWithdrawn = transactionRepository.sumAmountByTypeAndStatus(
                Transaction.TransactionType.WITHDRAWAL, TransactionStatus.SUCCESS);
        stats.put("totalWithdrawn", totalWithdrawn != null ? totalWithdrawn : BigDecimal.ZERO);

        BigDecimal totalTransferred = transactionRepository.sumAmountByTypeAndStatus(
                Transaction.TransactionType.TRANSFER, TransactionStatus.SUCCESS);
        stats.put("totalTransferred", totalTransferred != null ? totalTransferred : BigDecimal.ZERO);

        BigDecimal totalBillPayments = transactionRepository.sumAmountByTypeAndStatus(
                Transaction.TransactionType.BILL_PAYMENT, TransactionStatus.SUCCESS);
        stats.put("totalBillPayments", totalBillPayments != null ? totalBillPayments : BigDecimal.ZERO);

        return stats;
    }

    @Override
    public Map<String, Object> getMonthlyActivity() {
        Map<String, Object> monthlyActivity = new LinkedHashMap<>();
        LocalDate now = LocalDate.now();

        for (int i = 11; i >= 0; i--) {
            LocalDate monthStart = now.minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.plusMonths(1).minusDays(1);

            LocalDateTime start = monthStart.atStartOfDay();
            LocalDateTime end = monthEnd.atTime(LocalTime.MAX);

            long count = transactionRepository.countByCreatedAtBetween(start, end);

            Map<String, Object> monthData = new HashMap<>();
            monthData.put("count", count);

            monthlyActivity.put(monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM")), monthData);
        }

        return monthlyActivity;
    }

    @Override
    @Transactional
    public TransactionResponse depositToCustomerAccount(Long adminUserId, AdminDepositRequest request) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", request.getAccountNumber()));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Target customer account is not active");
        }

        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Deposit amount must be greater than zero");
        }

        account.setBalance(account.getBalance().add(request.getAmount()));
        account.setAvailableBalance(account.getAvailableBalance().add(request.getAmount()));
        account.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(account);

        User adminUser = userRepository.findById(adminUserId).orElse(null);

        String transactionReference = TransactionReferenceGenerator.generateTransactionReference();
        Transaction transaction = Transaction.builder()
                .transactionReference(transactionReference)
                .receiverAccount(account)
                .amount(request.getAmount())
                .transactionType(Transaction.TransactionType.DEPOSIT)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null && !request.getDescription().isBlank()
                        ? request.getDescription()
                        : "Admin Direct Credit")
                .createdBy(adminUser)
                .build();
        transaction = transactionRepository.save(transaction);

        if (adminUser != null) {
            AuditLog auditLog = AuditLog.builder()
                    .userId(adminUser.getId())
                    .userEmail(adminUser.getEmail())
                    .userRole(adminUser.getRole().name())
                    .action("ADMIN_DEPOSIT")
                    .entityType("Account")
                    .entityId(account.getId())
                    .description("Admin deposited " + request.getAmount() + " to account " + account.getAccountNumber())
                    .result(AuditResult.SUCCESS)
                    .build();
            auditLogRepository.save(auditLog);
        }

        if (account.getCustomer() != null && account.getCustomer().getUser() != null) {
            notificationService.createNotification(
                    account.getCustomer().getUser().getId(),
                    "Account Credited",
                    "Rs. " + request.getAmount() + " has been credited to your account " + account.getAccountNumber() + " by Admin. Ref: " + transactionReference,
                    Notification.NotificationType.DEPOSIT,
                    "Transaction", transaction.getId());
        }

        return TransactionMapper.toResponse(transaction);
    }
}
