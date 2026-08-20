package com.kaverybank.dto.notification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {

    private Long id;
    private String title;
    private String message;
    private String notificationType;
    private boolean isRead;
    private String entityType;
    private Long entityId;
    private LocalDateTime createdAt;
}
