package com.kaverybank.dto.account;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountResponse {

    private Long id;
    private String accountNumber;
    private Long customerId;
    private String customerName;
    private String accountType;
    private BigDecimal balance;
    private BigDecimal availableBalance;
    private String ifscCode;
    private String branchName;
    private String status;
    private LocalDate openedDate;
    private LocalDateTime lastTransactionDate;
}
