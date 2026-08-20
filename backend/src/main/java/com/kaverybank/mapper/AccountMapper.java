package com.kaverybank.mapper;

import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.entity.Account;

public class AccountMapper {

    private AccountMapper() {
    }

    public static AccountResponse toResponse(Account account) {
        if (account == null) {
            return null;
        }

        return AccountResponse.builder()
                .id(account.getId())
                .accountNumber(account.getAccountNumber())
                .customerId(account.getCustomer() != null ? account.getCustomer().getId() : null)
                .customerName(account.getCustomer() != null ? account.getCustomer().getFullName() : null)
                .accountType(account.getAccountType() != null ? account.getAccountType().name() : null)
                .balance(account.getBalance())
                .availableBalance(account.getAvailableBalance())
                .ifscCode(account.getIfscCode())
                .branchName(account.getBranch() != null ? account.getBranch().getBranchName() : null)
                .status(account.getStatus() != null ? account.getStatus().name() : null)
                .openedDate(account.getOpenedDate())
                .lastTransactionDate(account.getLastTransactionDate())
                .build();
    }
}
