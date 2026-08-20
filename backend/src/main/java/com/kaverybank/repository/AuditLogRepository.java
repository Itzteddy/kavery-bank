package com.kaverybank.repository;

import com.kaverybank.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<AuditLog> findByUserEmail(String userEmail);

    Page<AuditLog> findByUserEmail(String userEmail, Pageable pageable);

    List<AuditLog> findByAction(String action);

    Page<AuditLog> findByAction(String action, Pageable pageable);

    List<AuditLog> findByEntityTypeAndEntityId(String entityType, Long entityId);

    List<AuditLog> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    Page<AuditLog> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);

    long countByActionAndCreatedAtBetween(String action, LocalDateTime start, LocalDateTime end);

    @Query("SELECT a.userEmail, COUNT(a) FROM AuditLog a WHERE a.createdAt BETWEEN :start AND :end GROUP BY a.userEmail")
    List<Object[]> countByUserEmailBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
