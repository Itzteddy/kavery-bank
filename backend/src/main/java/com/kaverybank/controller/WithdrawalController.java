package com.kaverybank.controller;

import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.withdrawal.WithdrawalRequest;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.WithdrawalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/withdrawals")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class WithdrawalController {

    private final WithdrawalService withdrawalService;
    private final UserContext userContext;

    @PostMapping
    public ResponseEntity<ApiResponse<TransactionResponse>> processWithdrawal(
            @Valid @RequestBody WithdrawalRequest request) {
        Long userId = userContext.getCurrentUserId();
        TransactionResponse response = withdrawalService.processWithdrawal(request, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Withdrawal processed successfully"));
    }
}
