package com.kaverybank.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "branches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Branch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "branch_code", nullable = false, unique = true)
    private String branchCode;

    @Column(name = "branch_name", nullable = false)
    private String branchName;

    @Column(columnDefinition = "TEXT")
    private String address;

    private String city;

    private String state;

    @Column(name = "ifsc_prefix", nullable = false)
    private String ifscPrefix;

    private String phone;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
