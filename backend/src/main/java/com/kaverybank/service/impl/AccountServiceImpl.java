package com.kaverybank.service.impl;

import com.kaverybank.dto.account.AccountCreateRequest;
import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.entity.*;
import com.kaverybank.exception.AuthenticationException;
import com.kaverybank.exception.ResourceNotFoundException;
import com.kaverybank.repository.AccountRepository;
import com.kaverybank.repository.BranchRepository;
import com.kaverybank.repository.CustomerRepository;
import com.kaverybank.service.AccountService;
import com.kaverybank.util.AccountNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final BranchRepository branchRepository;

    @Override
    public List<AccountResponse> getCustomerAccounts(Long userId) {
        if (userId == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }
        List<Account> accounts = accountRepository.findByCustomerUserId(userId);
        return accounts.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public AccountResponse getAccountById(Long accountId, Long userId) {
        if (userId == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));

        if (account.getCustomer() == null || account.getCustomer().getUser() == null || !account.getCustomer().getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Account", "id", accountId);
        }

        return mapToResponse(account);
    }

    @Override
    public AccountResponse getAccountByNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "accountNumber", accountNumber));
        return mapToResponse(account);
    }

    @Override
    @Transactional
    public AccountResponse createAccount(Long userId, AccountCreateRequest request) {
        if (userId == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        Branch branch;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Branch", "id", request.getBranchId()));
        } else {
            branch = branchRepository.findByBranchCode("KB001")
                    .orElseGet(() -> branchRepository.save(Branch.builder()
                            .branchCode("KB001")
                            .branchName("KAVERY BANK Main Branch")
                            .address("100 MG Road, Central Business District")
                            .city("Bangalore")
                            .state("Karnataka")
                            .ifscPrefix("KAVB")
                            .phone("080-25551234")
                            .build()));
        }

        String accountNumber = AccountNumberGenerator.generateAccountNumber();
        String branchDigits = branch.getBranchCode().replaceAll("[^0-9]", "");
        if (branchDigits.length() < 4) {
            branchDigits = String.format("%04d", branchDigits.isEmpty() ? 1 : Integer.parseInt(branchDigits));
        } else if (branchDigits.length() > 4) {
            branchDigits = branchDigits.substring(branchDigits.length() - 4);
        }

        Account account = Account.builder()
                .accountNumber(accountNumber)
                .customer(customer)
                .accountType(Account.AccountType.valueOf(request.getAccountType()))
                .balance(java.math.BigDecimal.ZERO)
                .availableBalance(java.math.BigDecimal.ZERO)
                .ifscCode(branch.getIfscPrefix() + branchDigits)
                .branch(branch)
                .status(Account.AccountStatus.ACTIVE)
                .openedDate(LocalDate.now())
                .build();

        account = accountRepository.save(account);

        return mapToResponse(account);
    }

    private AccountResponse mapToResponse(Account account) {
        return AccountResponse.builder()
                .id(account.getId())
                .accountNumber(account.getAccountNumber())
                .customerId(account.getCustomer() != null ? account.getCustomer().getId() : null)
                .customerName(account.getCustomer() != null ? account.getCustomer().getFullName() : "Customer")
                .accountType(account.getAccountType() != null ? account.getAccountType().name() : "SAVINGS")
                .balance(account.getBalance() != null ? account.getBalance() : java.math.BigDecimal.ZERO)
                .availableBalance(account.getAvailableBalance() != null ? account.getAvailableBalance() : java.math.BigDecimal.ZERO)
                .ifscCode(account.getIfscCode() != null ? account.getIfscCode() : "KAVB0001")
                .branchName(account.getBranch() != null ? account.getBranch().getBranchName() : "KAVERY BANK Main Branch")
                .status(account.getStatus() != null ? account.getStatus().name() : "ACTIVE")
                .openedDate(account.getOpenedDate())
                .lastTransactionDate(account.getLastTransactionDate())
                .build();
    }
}
