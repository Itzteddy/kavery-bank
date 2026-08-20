package com.kaverybank.controller;

import com.kaverybank.dto.account.AccountResponse;
import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;
    private final UserContext userContext;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getCustomerAccounts() {
        Long userId = userContext.getCurrentUserId();
        List<AccountResponse> response = accountService.getCustomerAccounts(userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Accounts retrieved successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccountById(@PathVariable Long id) {
        Long userId = userContext.getCurrentUserId();
        AccountResponse response = accountService.getAccountById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Account retrieved successfully"));
    }
}
