package com.kaverybank.dto.customer;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerResponse {

    private Long id;
    private String customerId;
    private String fullName;
    private String email;
    private String dateOfBirth;
    private String gender;
    private String mobileNumber;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String panNumber;
    private String aadhaarNumber;
    private String occupation;
    private BigDecimal monthlyIncome;
    private String profilePicture;
    private boolean blocked;
    private LocalDateTime createdAt;
}
