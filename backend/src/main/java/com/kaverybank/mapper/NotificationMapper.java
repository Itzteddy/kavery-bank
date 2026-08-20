package com.kaverybank.mapper;

import com.kaverybank.dto.notification.NotificationResponse;
import com.kaverybank.entity.Notification;

public class NotificationMapper {

    private NotificationMapper() {
    }

    public static NotificationResponse toResponse(Notification notification) {
        if (notification == null) {
            return null;
        }

        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .notificationType(
                        notification.getNotificationType() != null
                                ? notification.getNotificationType().name()
                                : null
                )
                .isRead(notification.isRead())
                .entityType(notification.getEntityType())
                .entityId(notification.getEntityId())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
