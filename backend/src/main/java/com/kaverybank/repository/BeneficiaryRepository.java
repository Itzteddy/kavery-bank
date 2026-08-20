package com.kaverybank.repository;

import com.kaverybank.entity.Beneficiary;
import com.kaverybank.entity.Beneficiary.BeneficiaryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {

    List<Beneficiary> findByCustomerId(Long customerId);

    List<Beneficiary> findByCustomerIdAndStatus(Long customerId, BeneficiaryStatus status);

    boolean existsByCustomerIdAndAccountNumber(Long customerId, String accountNumber);
}
