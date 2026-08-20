package com.kaverybank.service.impl;

import com.kaverybank.dto.bill.BillPaymentRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.entity.*;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.Transaction.TransactionStatus;
import com.kaverybank.entity.Transaction.TransactionType;
import com.kaverybank.exception.InvalidTransactionException;
import com.kaverybank.exception.ResourceNotFoundException;
import com.kaverybank.repository.AccountRepository;
import com.kaverybank.repository.BillPaymentRepository;
import com.kaverybank.repository.TransactionRepository;
import com.kaverybank.repository.UserRepository;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.BillPaymentService;
import com.kaverybank.service.NotificationService;
import com.kaverybank.util.TransactionReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BillPaymentServiceImpl implements BillPaymentService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final BillPaymentRepository billPaymentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public TransactionResponse processBillPayment(BillPaymentRequest request, Long userId) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", request.getAccountNumber()));

        if (!account.getCustomer().getUser().getId().equals(userId)) {
            throw new InvalidTransactionException("Account does not belong to the user");
        }
        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Account is not active");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Payment amount must be greater than zero");
        }
        if (account.getAvailableBalance().compareTo(request.getAmount()) < 0) {
            throw new InvalidTransactionException("Insufficient balance in account");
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
                .transactionType(TransactionType.BILL_PAYMENT)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null ? request.getDescription() :
                        "Bill payment - " + request.getCategory() + " (" + request.getProvider() + ")")
                .createdBy(user)
                .build();
        transaction = transactionRepository.save(transaction);

        BillPayment billPayment = BillPayment.builder()
                .transaction(transaction)
                .category(BillPayment.BillCategory.valueOf(request.getCategory()))
                .provider(request.getProvider())
                .consumerNumber(request.getConsumerNumber())
                .amount(request.getAmount())
                .status(BillPayment.BillStatus.SUCCESS)
                .build();
        billPaymentRepository.save(billPayment);

        auditLogService.createLog(userId, user.getEmail(), user.getRole().name(),
                "BILL_PAYMENT", "Transaction", transaction.getId(), null,
                "Bill payment of " + request.getAmount() + " from account " + account.getAccountNumber()
                        + " for " + request.getCategory() + " (" + request.getProvider() + ")",
                AuditResult.SUCCESS);

        notificationService.createNotification(
                account.getCustomer().getUser().getId(),
                "Bill Payment Successful",
                "Rs. " + request.getAmount() + " paid for " + request.getCategory()
                        + " (" + request.getProvider() + ") from account " + account.getAccountNumber()
                        + ". Transaction reference: " + transactionReference,
                Notification.NotificationType.BILL_PAYMENT,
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

    @Override
    public List<TransactionResponse> getBillPayments(Long userId) {
        List<Transaction> transactions = transactionRepository.findByCreatedById(userId);
        return transactions.stream()
                .filter(t -> t.getTransactionType() == TransactionType.BILL_PAYMENT)
                .map(t -> TransactionResponse.builder()
                        .id(t.getId())
                        .transactionReference(t.getTransactionReference())
                        .senderAccountNumber(t.getSenderAccount() != null
                                ? t.getSenderAccount().getAccountNumber() : null)
                        .receiverAccountNumber(null)
                        .amount(t.getAmount())
                        .transactionType(t.getTransactionType().name())
                        .status(t.getStatus().name())
                        .description(t.getDescription())
                        .createdAt(t.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }
}

