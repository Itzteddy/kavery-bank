package com.kaverybank.repository;

import com.kaverybank.entity.Transaction;
import com.kaverybank.entity.Transaction.TransactionStatus;
import com.kaverybank.entity.Transaction.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findBySenderAccountIdOrReceiverAccountId(Long senderAccountId, Long receiverAccountId);

    Page<Transaction> findBySenderAccountIdOrReceiverAccountId(Long senderAccountId, Long receiverAccountId, Pageable pageable);

    Optional<Transaction> findByTransactionReference(String transactionReference);

    List<Transaction> findByStatus(TransactionStatus status);

    List<Transaction> findByTransactionType(TransactionType transactionType);

    List<Transaction> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    Page<Transaction> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);

    List<Transaction> findBySenderAccountIdOrReceiverAccountIdAndCreatedAtBetween(
            Long senderAccountId, Long receiverAccountId, LocalDateTime start, LocalDateTime end);

    Page<Transaction> findBySenderAccountIdOrReceiverAccountIdAndCreatedAtBetween(
            Long senderAccountId, Long receiverAccountId, LocalDateTime start, LocalDateTime end, Pageable pageable);

    long countByStatus(TransactionStatus status);

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.transactionType = :type AND t.status = :status")
    BigDecimal sumAmountByTypeAndStatus(@Param("type") TransactionType type, @Param("status") TransactionStatus status);

    List<Transaction> findByCreatedById(Long userId);

    Page<Transaction> findByCreatedById(Long userId, Pageable pageable);
}
