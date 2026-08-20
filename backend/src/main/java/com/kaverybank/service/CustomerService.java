package com.kaverybank.service;

import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.dto.customer.CustomerUpdateRequest;

public interface CustomerService {
    CustomerResponse getCustomerProfile(Long userId);
    CustomerResponse updateProfile(Long userId, CustomerUpdateRequest request);
}
