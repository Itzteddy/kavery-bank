package com.kaverybank.service;

import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.withdrawal.WithdrawalRequest;

public interface WithdrawalService {
    TransactionResponse processWithdrawal(WithdrawalRequest request, Long userId);
}
