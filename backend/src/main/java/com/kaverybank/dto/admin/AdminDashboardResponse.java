package com.kaverybank.dto.admin;

import com.kaverybank.dto.transaction.TransactionResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardResponse {

    private long totalCustomers;
    private long activeCustomers;
    private long blockedCustomers;
    private long totalAccounts;
    private long activeAccounts;
    private BigDecimal totalBalance;
    private long totalTransactions;
    private long todayTransactions;
    private long failedTransactions;
    private long pendingTransactions;
    private List<TransactionResponse> recentTransactions;
}
