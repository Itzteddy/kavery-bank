package com.kaverybank.service;

import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.transfer.TransferRequest;
import com.kaverybank.dto.transfer.TransferResponse;

import java.util.List;

public interface TransactionService {
    TransferResponse processTransfer(TransferRequest request, Long userId);
    List<TransactionResponse> getCustomerTransactions(Long userId, TransactionFilterRequest filter);
    TransactionResponse getTransactionById(Long transactionId, Long userId);
    PagedResponse<TransactionResponse> getTransactionsPaginated(Long userId, TransactionFilterRequest filter);
}
