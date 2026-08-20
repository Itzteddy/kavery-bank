package com.kaverybank.mapper;

import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.entity.Customer;

import java.time.format.DateTimeFormatter;

public class CustomerMapper {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private CustomerMapper() {
    }

    public static CustomerResponse toResponse(Customer customer) {
        if (customer == null) {
            return null;
        }

        return CustomerResponse.builder()
                .id(customer.getId())
                .customerId(customer.getCustomerId())
                .fullName(customer.getFullName())
                .email(customer.getUser() != null ? customer.getUser().getEmail() : null)
                .dateOfBirth(customer.getDateOfBirth() != null ? customer.getDateOfBirth().format(DATE_FORMATTER) : null)
                .gender(customer.getGender() != null ? customer.getGender().name() : null)
                .mobileNumber(customer.getMobileNumber())
                .address(customer.getAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .pincode(customer.getPincode())
                .panNumber(customer.getPanNumber())
                .aadhaarNumber(maskAadhaar(customer.getAadhaarNumber()))
                .occupation(customer.getOccupation())
                .monthlyIncome(customer.getMonthlyIncome())
                .profilePicture(customer.getProfilePicture())
                .blocked(customer.getUser() != null && !customer.getUser().isEnabled())
                .createdAt(customer.getCreatedAt())
                .build();
    }

    private static String maskAadhaar(String aadhaarNumber) {
        if (aadhaarNumber == null || aadhaarNumber.length() < 4) {
            return aadhaarNumber;
        }
        return "XXXX-XXXX-" + aadhaarNumber.substring(aadhaarNumber.length() - 4);
    }
}
