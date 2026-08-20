package com.kaverybank.controller;

import com.kaverybank.dto.common.ApiResponse;
import com.kaverybank.dto.customer.*;
import com.kaverybank.security.UserContext;
import com.kaverybank.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class CustomerController {

    private final CustomerService customerService;
    private final UserContext userContext;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<CustomerResponse>> getProfile() {
        Long userId = userContext.getCurrentUserId();
        CustomerResponse response = customerService.getCustomerProfile(userId);
        return ResponseEntity.ok(ApiResponse.success(response, "Profile retrieved successfully"));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateProfile(
            @Valid @RequestBody CustomerUpdateRequest request) {
        Long userId = userContext.getCurrentUserId();
        CustomerResponse response = customerService.updateProfile(userId, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Profile updated successfully"));
    }
}
