package com.kaverybank.service.impl;

import com.kaverybank.dto.deposit.DepositRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.entity.*;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.Transaction.TransactionStatus;
import com.kaverybank.entity.Transaction.TransactionType;
import com.kaverybank.exception.*;
import com.kaverybank.repository.AccountRepository;
import com.kaverybank.repository.TransactionRepository;
import com.kaverybank.repository.UserRepository;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.DepositService;
import com.kaverybank.service.NotificationService;
import com.kaverybank.util.TransactionReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DepositServiceImpl implements DepositService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public TransactionResponse processDeposit(DepositRequest request, Long userId) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", request.getAccountNumber()));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Account is not active");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Deposit amount must be greater than zero");
        }

        account.setBalance(account.getBalance().add(request.getAmount()));
        account.setAvailableBalance(account.getAvailableBalance().add(request.getAmount()));
        account.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(account);

        String transactionReference = TransactionReferenceGenerator.generateTransactionReference();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Transaction transaction = Transaction.builder()
                .transactionReference(transactionReference)
                .receiverAccount(account)
                .amount(request.getAmount())
                .transactionType(TransactionType.DEPOSIT)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null ? request.getDescription() : "Account deposit")
                .createdBy(user)
                .build();
        transaction = transactionRepository.save(transaction);

        auditLogService.createLog(userId, user.getEmail(), user.getRole().name(),
                "DEPOSIT", "Transaction", transaction.getId(), null,
                "Deposit of " + request.getAmount() + " to account " + account.getAccountNumber(),
                AuditResult.SUCCESS);

        notificationService.createNotification(
                account.getCustomer().getUser().getId(),
                "Deposit Successful",
                "Rs. " + request.getAmount() + " deposited to account " + account.getAccountNumber()
                        + ". Transaction reference: " + transactionReference,
                Notification.NotificationType.DEPOSIT,
                "Transaction", transaction.getId());

        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .senderAccountNumber(null)
                .receiverAccountNumber(account.getAccountNumber())
                .amount(transaction.getAmount())
                .transactionType(transaction.getTransactionType().name())
                .status(transaction.getStatus().name())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
