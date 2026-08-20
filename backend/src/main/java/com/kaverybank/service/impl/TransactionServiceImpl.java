package com.kaverybank.service.impl;

import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.transfer.TransferRequest;
import com.kaverybank.dto.transfer.TransferResponse;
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
import com.kaverybank.service.TransactionService;
import com.kaverybank.util.TransactionReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public TransferResponse processTransfer(TransferRequest request, Long userId) {
        Account senderAccount = accountRepository.findById(request.getSenderAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", request.getSenderAccountId()));

        if (!senderAccount.getCustomer().getUser().getId().equals(userId)) {
            throw new InvalidTransactionException("Sender account does not belong to the user");
        }

        Account receiverAccount = accountRepository.findByAccountNumber(request.getReceiverAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", request.getReceiverAccountNumber()));

        if (senderAccount.getId().equals(receiverAccount.getId())) {
            throw new InvalidTransactionException("Cannot transfer to the same account");
        }
        if (senderAccount.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Sender account is not active");
        }
        if (receiverAccount.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidTransactionException("Receiver account is not active");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Transfer amount must be greater than zero");
        }
        if (senderAccount.getAvailableBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient balance in sender account");
        }

        senderAccount.setBalance(senderAccount.getBalance().subtract(request.getAmount()));
        senderAccount.setAvailableBalance(senderAccount.getAvailableBalance().subtract(request.getAmount()));
        senderAccount.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(senderAccount);

        receiverAccount.setBalance(receiverAccount.getBalance().add(request.getAmount()));
        receiverAccount.setAvailableBalance(receiverAccount.getAvailableBalance().add(request.getAmount()));
        receiverAccount.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(receiverAccount);

        String transactionReference = TransactionReferenceGenerator.generateTransactionReference();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Transaction transaction = Transaction.builder()
                .transactionReference(transactionReference)
                .senderAccount(senderAccount)
                .receiverAccount(receiverAccount)
                .amount(request.getAmount())
                .transactionType(TransactionType.TRANSFER)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null ? request.getDescription() : "Fund transfer")
                .createdBy(user)
                .build();
        transaction = transactionRepository.save(transaction);

        auditLogService.createLog(userId, user.getEmail(), user.getRole().name(),
                "TRANSFER", "Transaction", transaction.getId(), null,
                "Transfer of " + request.getAmount() + " from " + senderAccount.getAccountNumber()
                        + " to " + receiverAccount.getAccountNumber(), AuditResult.SUCCESS);

        notificationService.createNotification(
                senderAccount.getCustomer().getUser().getId(),
                "Transfer Successful",
                "Rs. " + request.getAmount() + " transferred to account " + receiverAccount.getAccountNumber()
                        + ". Transaction reference: " + transactionReference,
                Notification.NotificationType.TRANSFER_SUCCESS,
                "Transaction", transaction.getId());

        notificationService.createNotification(
                receiverAccount.getCustomer().getUser().getId(),
                "Amount Received",
                "Rs. " + request.getAmount() + " received from account " + senderAccount.getAccountNumber()
                        + ". Transaction reference: " + transactionReference,
                Notification.NotificationType.TRANSFER_SUCCESS,
                "Transaction", transaction.getId());

        return TransferResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .senderAccountNumber(senderAccount.getAccountNumber())
                .receiverAccountNumber(receiverAccount.getAccountNumber())
                .amount(transaction.getAmount())
                .status(transaction.getStatus().name())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }

    @Override
    public List<TransactionResponse> getCustomerTransactions(Long userId, TransactionFilterRequest filter) {
        List<Account> accounts = accountRepository.findByCustomerUserId(userId);
        if (accounts.isEmpty()) {
            return List.of();
        }

        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        if (filter.getStartDate() != null && !filter.getStartDate().isEmpty()) {
            startDate = LocalDate.parse(filter.getStartDate(), formatter).atStartOfDay();
        }
        if (filter.getEndDate() != null && !filter.getEndDate().isEmpty()) {
            endDate = LocalDate.parse(filter.getEndDate(), formatter).atTime(23, 59, 59);
        }

        List<Transaction> transactions;
        for (Account account : accounts) {
            if (startDate != null && endDate != null) {
                transactions = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountIdAndCreatedAtBetween(
                                account.getId(), account.getId(), startDate, endDate);
            } else {
                transactions = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountId(account.getId(), account.getId());
            }
            return transactions.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }
        return List.of();
    }

    @Override
    public TransactionResponse getTransactionById(Long transactionId, Long userId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", transactionId));

        boolean isSender = transaction.getSenderAccount() != null
                && transaction.getSenderAccount().getCustomer().getUser().getId().equals(userId);
        boolean isReceiver = transaction.getReceiverAccount() != null
                && transaction.getReceiverAccount().getCustomer().getUser().getId().equals(userId);

        if (!isSender && !isReceiver) {
            throw new ResourceNotFoundException("Transaction", "id", transactionId);
        }

        return mapToResponse(transaction);
    }

    @Override
    public PagedResponse<TransactionResponse> getTransactionsPaginated(Long userId, TransactionFilterRequest filter) {
        List<Account> accounts = accountRepository.findByCustomerUserId(userId);
        if (accounts.isEmpty()) {
            return PagedResponse.<TransactionResponse>builder()
                    .content(List.of())
                    .totalElements(0)
                    .totalPages(0)
.currentPage(filter.getPage())
                    .size(filter.getSize())
                    .build();
        }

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
        Account firstAccount = accounts.get(0);

        if (filter.getAccountId() != null) {
            Account specifiedAccount = accountRepository.findById(filter.getAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException("Account", "id", filter.getAccountId()));
            if (!specifiedAccount.getCustomer().getUser().getId().equals(userId)) {
                throw new ResourceNotFoundException("Account", "id", filter.getAccountId());
            }
            if (startDate != null && endDate != null) {
                transactionPage = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountIdAndCreatedAtBetween(
                                specifiedAccount.getId(), specifiedAccount.getId(), startDate, endDate, pageable);
            } else {
                transactionPage = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountId(
                                specifiedAccount.getId(), specifiedAccount.getId(), pageable);
            }
        } else {
            if (startDate != null && endDate != null) {
                transactionPage = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountIdAndCreatedAtBetween(
                                firstAccount.getId(), firstAccount.getId(), startDate, endDate, pageable);
            } else {
                transactionPage = transactionRepository
                        .findBySenderAccountIdOrReceiverAccountId(
                                firstAccount.getId(), firstAccount.getId(), pageable);
            }
        }

        List<TransactionResponse> content = transactionPage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PagedResponse.<TransactionResponse>builder()
                .content(content)
                .totalElements(transactionPage.getTotalElements())
                .totalPages(transactionPage.getTotalPages())
                .currentPage(transactionPage.getNumber())
                .size(transactionPage.getSize())
                .build();
    }

    private TransactionResponse mapToResponse(Transaction transaction) {
        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .senderAccountNumber(transaction.getSenderAccount() != null
                        ? transaction.getSenderAccount().getAccountNumber() : null)
                .receiverAccountNumber(transaction.getReceiverAccount() != null
                        ? transaction.getReceiverAccount().getAccountNumber() : null)
                .amount(transaction.getAmount())
                .transactionType(transaction.getTransactionType().name())
                .status(transaction.getStatus().name())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}

