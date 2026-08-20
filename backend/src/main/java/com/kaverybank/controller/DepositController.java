package com.kaverybank.controller;

import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.deposit.DepositRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.DepositService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/deposits")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DepositController {

    private final DepositService depositService;
    private final UserContext userContext;

    @PostMapping
    public ResponseEntity<ApiResponse<TransactionResponse>> processDeposit(
            @Valid @RequestBody DepositRequest request) {
        Long userId = userContext.getCurrentUserId();
        TransactionResponse response = depositService.processDeposit(request, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Deposit processed successfully"));
    }
}
