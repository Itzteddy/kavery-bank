package com.kaverybank.controller;

import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.common.PagedResponse;
import com.kaverybank.dto.transaction.TransactionFilterRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import com.kaverybank.dto.transfer.TransferRequest;
import com.kaverybank.dto.transfer.TransferResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserContext userContext;

    @PostMapping("/transfers")
    public ResponseEntity<ApiResponse<TransferResponse>> processTransfer(
            @Valid @RequestBody TransferRequest request) {
        Long userId = userContext.getCurrentUserId();
        TransferResponse response = transactionService.processTransfer(request, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Transfer processed successfully"));
    }

    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponse>>> getTransactionsPaginated(
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) String transactionType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) BigDecimal minAmount,
            @RequestParam(required = false) BigDecimal maxAmount,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection) {
        Long userId = userContext.getCurrentUserId();

        TransactionFilterRequest filter = TransactionFilterRequest.builder()
                .accountId(accountId)
                .transactionType(transactionType)
                .status(status)
                .startDate(startDate)
                .endDate(endDate)
                .minAmount(minAmount)
                .maxAmount(maxAmount)
                .page(page)
                .size(size)
                .sortBy(sortBy)
                .sortDirection(sortDirection)
                .build();

        PagedResponse<TransactionResponse> response = transactionService.getTransactionsPaginated(userId, filter);
        return ResponseEntity.ok(ApiResponse.success(response, "Transactions retrieved successfully"));
    }

    @GetMapping("/transactions/{id}")
    public ResponseEntity<ApiResponse<TransactionResponse>> getTransactionById(@PathVariable Long id) {
        Long userId = userContext.getCurrentUserId();
        TransactionResponse response = transactionService.getTransactionById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Transaction retrieved successfully"));
    }
}
