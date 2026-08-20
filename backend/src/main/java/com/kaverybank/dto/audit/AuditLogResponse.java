package com.kaverybank.dto.audit;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogResponse {

    private Long id;
    private String userEmail;
    private String userRole;
    private String action;
    private String entityType;
    private Long entityId;
    private String ipAddress;
    private String description;
    private String result;
    private LocalDateTime createdAt;
}
