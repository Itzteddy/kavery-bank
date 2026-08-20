package com.kaverybank.repository;

import com.kaverybank.entity.BillPayment;
import com.kaverybank.entity.BillPayment.BillCategory;
import com.kaverybank.entity.BillPayment.BillStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillPaymentRepository extends JpaRepository<BillPayment, Long> {

    Optional<BillPayment> findByTransactionId(Long transactionId);

    List<BillPayment> findByCategory(BillCategory category);

    Page<BillPayment> findByCategory(BillCategory category, Pageable pageable);

    List<BillPayment> findByStatus(BillStatus status);

    Page<BillPayment> findByStatus(BillStatus status, Pageable pageable);

    long countByStatus(BillStatus status);
}
