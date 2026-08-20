package com.kaverybank.dto.customer;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerUpdateRequest {

    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
    private String fullName;

    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please provide a valid 10-digit Indian mobile number")
    private String mobileNumber;

    @Size(max = 500, message = "Address must not exceed 500 characters")
    private String address;

    private String city;

    private String state;

    @Pattern(regexp = "^\\d{6}$", message = "Pincode must be a 6-digit number")
    private String pincode;

    private String occupation;

    @Positive(message = "Monthly income must be positive")
    private BigDecimal monthlyIncome;
}
