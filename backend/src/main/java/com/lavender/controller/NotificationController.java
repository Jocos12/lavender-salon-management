package com.lavender.controller;

import com.lavender.dto.NotificationDto;
import com.lavender.security.AuthHelper;
import com.lavender.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final AuthHelper authHelper;

    public NotificationController(NotificationService notificationService, AuthHelper authHelper) {
        this.notificationService = notificationService;
        this.authHelper = authHelper;
    }

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getMyNotifications() {
        Long userId = authHelper.getCurrentUserId();
        if (userId == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(notificationService.getForUser(userId));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        Long userId = authHelper.getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAsRead(id, userId);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        Long userId = authHelper.getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Long userId = authHelper.getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.delete(id, userId);
        return ResponseEntity.noContent().build();
    }
}
