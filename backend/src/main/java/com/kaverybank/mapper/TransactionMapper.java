package com.kaverybank.mapper;

import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.entity.Transaction;

public class TransactionMapper {

    private TransactionMapper() {
    }

    public static TransactionResponse toResponse(Transaction transaction) {
        if (transaction == null) {
            return null;
        }

        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .senderAccountNumber(
                        transaction.getSenderAccount() != null
                                ? transaction.getSenderAccount().getAccountNumber()
                                : null
                )
                .receiverAccountNumber(
                        transaction.getReceiverAccount() != null
                                ? transaction.getReceiverAccount().getAccountNumber()
                                : null
                )
                .amount(transaction.getAmount())
                .transactionType(
                        transaction.getTransactionType() != null
                                ? transaction.getTransactionType().name()
                                : null
                )
                .status(
                        transaction.getStatus() != null
                                ? transaction.getStatus().name()
                                : null
                )
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
