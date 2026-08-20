package com.kaverybank.mapper;

import com.kaverybank.dto.audit.AuditLogResponse;
import com.kaverybank.entity.AuditLog;

public class AuditLogMapper {

    private AuditLogMapper() {
    }

    public static AuditLogResponse toResponse(AuditLog auditLog) {
        if (auditLog == null) {
            return null;
        }

        return AuditLogResponse.builder()
                .id(auditLog.getId())
                .userEmail(auditLog.getUserEmail())
                .userRole(auditLog.getUserRole())
                .action(auditLog.getAction())
                .entityType(auditLog.getEntityType())
                .entityId(auditLog.getEntityId())
                .ipAddress(auditLog.getIpAddress())
                .description(auditLog.getDescription())
                .result(
                        auditLog.getResult() != null
                                ? auditLog.getResult().name()
                                : null
                )
                .createdAt(auditLog.getCreatedAt())
                .build();
    }
}
