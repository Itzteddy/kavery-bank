package com.kaverybank.controller;

import com.kaverybank.dto.beneficiary.BeneficiaryRequest;
import com.kaverybank.dto.beneficiary.BeneficiaryResponse;
import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.BeneficiaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beneficiaries")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;
    private final UserContext userContext;

    @GetMapping
    public ResponseEntity<ApiResponse<List<BeneficiaryResponse>>> getBeneficiaries() {
        Long userId = userContext.getCurrentUserId();
        List<BeneficiaryResponse> response = beneficiaryService.getBeneficiaries(userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Beneficiaries retrieved successfully"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BeneficiaryResponse>> addBeneficiary(
            @Valid @RequestBody BeneficiaryRequest request) {
        Long userId = userContext.getCurrentUserId();
        BeneficiaryResponse response = beneficiaryService.addBeneficiary(userId, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Beneficiary added successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BeneficiaryResponse>> updateBeneficiary(
            @PathVariable Long id,
            @Valid @RequestBody BeneficiaryRequest request) {
        Long userId = userContext.getCurrentUserId();
        BeneficiaryResponse response = beneficiaryService.updateBeneficiary(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Beneficiary updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBeneficiary(@PathVariable Long id) {
        Long userId = userContext.getCurrentUserId();
        beneficiaryService.deleteBeneficiary(userId, id);
        return ResponseEntity.ok(ApiResponse.success(null, "Beneficiary deleted successfully"));
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<BeneficiaryResponse>> toggleBeneficiaryStatus(@PathVariable Long id) {
        Long userId = userContext.getCurrentUserId();
        BeneficiaryResponse response = beneficiaryService.toggleBeneficiaryStatus(userId, id);
        return ResponseEntity.ok(ApiResponse.success(response, "Beneficiary status toggled successfully"));
    }
}
