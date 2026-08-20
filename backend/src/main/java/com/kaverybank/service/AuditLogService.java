package com.kaverybank.service;

import com.kaverybank.entity.AuditLog;

public interface AuditLogService {

    void createLog(Long userId, String userEmail, String userRole, String action,
                   String entityType, Long entityId, String ipAddress,
                   String description, AuditLog.AuditResult result,
                   String oldValue, String newValue);

    void createLog(Long userId, String userEmail, String userRole, String action,
                   String entityType, Long entityId, String ipAddress,
                   String description, AuditLog.AuditResult result);
}
