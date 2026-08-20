package com.kaverybank.service;

import com.kaverybank.dto.bill.BillPaymentRequest;
import com.kaverybank.dto.transaction.TransactionResponse;
import java.util.List;

public interface BillPaymentService {
    TransactionResponse processBillPayment(BillPaymentRequest request, Long userId);
    List<TransactionResponse> getBillPayments(Long userId);
}
