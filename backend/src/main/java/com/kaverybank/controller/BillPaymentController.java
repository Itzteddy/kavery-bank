package com.kaverybank.controller;

import com.kaverybank.dto.bill.BillPaymentRequest;
import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.BillPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class BillPaymentController {

    private final BillPaymentService billPaymentService;
    private final UserContext userContext;

    @PostMapping("/pay")
    public ResponseEntity<ApiResponse<TransactionResponse>> processBillPayment(
            @Valid @RequestBody BillPaymentRequest request) {
        Long userId = userContext.getCurrentUserId();
        TransactionResponse response = billPaymentService.processBillPayment(request, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Bill payment processed successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TransactionResponse>>> getBillPayments() {
        Long userId = userContext.getCurrentUserId();
        List<TransactionResponse> response = billPaymentService.getBillPayments(userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Bill payments retrieved successfully"));
    }
}
