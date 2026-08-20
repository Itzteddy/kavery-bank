package com.kaverybank.service;

import com.kaverybank.dto.account.AccountCreateRequest;
import com.kaverybank.dto.account.AccountResponse;

import java.util.List;

public interface AccountService {
    List<AccountResponse> getCustomerAccounts(Long userId);
    AccountResponse getAccountById(Long accountId, Long userId);
    AccountResponse getAccountByNumber(String accountNumber);
    AccountResponse createAccount(Long userId, AccountCreateRequest request);
}
