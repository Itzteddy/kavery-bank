package com.kaverybank.service;

import com.kaverybank.dto.notification.NotificationResponse;
import com.kaverybank.entity.Notification;
import java.util.List;

public interface NotificationService {
    Notification createNotification(Long userId, String title, String message, Notification.NotificationType type);
    Notification createNotification(Long userId, String title, String message, Notification.NotificationType type, String entityType, Long entityId);
    List<NotificationResponse> getUserNotifications(Long userId);
    long getUnreadCount(Long userId);
    NotificationResponse markAsRead(Long userId, Long notificationId);
    void markAllAsRead(Long userId);
    void deleteNotification(Long userId, Long notificationId);
}
