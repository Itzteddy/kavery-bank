package com.kaverybank.service;

import com.kaverybank.dto.deposit.DepositRequest;
import com.kaverybank.dto.transaction.TransactionResponse;

public interface DepositService {
    TransactionResponse processDeposit(DepositRequest request, Long userId);
}
