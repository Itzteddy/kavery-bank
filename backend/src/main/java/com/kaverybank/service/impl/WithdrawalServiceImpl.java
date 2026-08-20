package com.kaverybank.service.impl;

import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.withdrawal.WithdrawalRequest;
import com.kaverybank.entity.*;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.Transaction.TransactionStatus;
import com.kaverybank.entity.Transaction.TransactionType;
import com.kaverybank.exception.*;
import com.kaverybank.repository.AccountRepository;
import com.kaverybank.repository.TransactionRepository;
import com.kaverybank.repository.UserRepository;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.NotificationService;
import com.kaverybank.service.WithdrawalService;
import com.kaverybank.util.TransactionReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class WithdrawalServiceImpl implements WithdrawalService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public TransactionResponse processWithdrawal(WithdrawalRequest request, Long userId) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", request.getAccountNumber()));

        if (!account.getCustomer().getUser().getId().equals(userId)) {
            throw new InvalidTransactionException("Account does not belong to the user");
        }
        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Account is not active");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Withdrawal amount must be greater than zero");
        }
        if (account.getAvailableBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient balance in account");
        }

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        account.setAvailableBalance(account.getAvailableBalance().subtract(request.getAmount()));
        account.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(account);

        String transactionReference = TransactionReferenceGenerator.generateTransactionReference();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Transaction transaction = Transaction.builder()
                .transactionReference(transactionReference)
                .senderAccount(account)
                .amount(request.getAmount())
                .transactionType(TransactionType.WITHDRAWAL)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null ? request.getDescription() : "Account withdrawal")
                .createdBy(user)
                .build();
        transaction = transactionRepository.save(transaction);

        auditLogService.createLog(userId, user.getEmail(), user.getRole().name(),
                "WITHDRAWAL", "Transaction", transaction.getId(), null,
                "Withdrawal of " + request.getAmount() + " from account " + account.getAccountNumber(),
                AuditResult.SUCCESS);

        notificationService.createNotification(
                account.getCustomer().getUser().getId(),
                "Withdrawal Successful",
                "Rs. " + request.getAmount() + " withdrawn from account " + account.getAccountNumber()
                        + ". Transaction reference: " + transactionReference,
                Notification.NotificationType.WITHDRAWAL,
                "Transaction", transaction.getId());

        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .senderAccountNumber(account.getAccountNumber())
                .receiverAccountNumber(null)
                .amount(transaction.getAmount())
                .transactionType(transaction.getTransactionType().name())
                .status(transaction.getStatus().name())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
