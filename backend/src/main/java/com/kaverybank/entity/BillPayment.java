package com.kaverybank.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bill_payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id", nullable = false)
    private Transaction transaction;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private BillCategory category;

    @Column(name = "provider", nullable = false)
    private String provider;

    @Column(name = "consumer_number", nullable = false)
    private String consumerNumber;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private BillStatus status = BillStatus.PENDING;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum BillCategory {
        ELECTRICITY,
        WATER,
        INTERNET,
        MOBILE_RECHARGE,
        DTH,
        INSURANCE,
        CREDIT_CARD
    }

    public enum BillStatus {
        PENDING,
        SUCCESS,
        FAILED
    }
}
