package com.kaverybank.service.impl;

import com.kaverybank.entity.AuditLog;
import com.kaverybank.repository.AuditLogRepository;
import com.kaverybank.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    public void createLog(Long userId, String userEmail, String userRole, String action,
                          String entityType, Long entityId, String ipAddress,
                          String description, AuditLog.AuditResult result,
                          String oldValue, String newValue) {
        AuditLog auditLog = AuditLog.builder()
                .userId(userId)
                .userEmail(userEmail)
                .userRole(userRole)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .ipAddress(ipAddress)
                .description(description)
                .result(result)
                .oldValue(oldValue)
                .newValue(newValue)
                .build();
        auditLogRepository.save(auditLog);
    }

    @Override
    public void createLog(Long userId, String userEmail, String userRole, String action,
                          String entityType, Long entityId, String ipAddress,
                          String description, AuditLog.AuditResult result) {
        createLog(userId, userEmail, userRole, action, entityType, entityId,
                ipAddress, description, result, null, null);
    }
}
