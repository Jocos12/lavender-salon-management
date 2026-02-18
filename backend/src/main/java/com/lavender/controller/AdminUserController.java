package com.lavender.controller;

import com.lavender.dto.CreateUserRequest;
import com.lavender.dto.UserDto;
import com.lavender.security.AuthHelper;
import com.lavender.service.AdminUserService;
import com.lavender.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final NotificationService notificationService;
    private final AuthHelper authHelper;

    public AdminUserController(AdminUserService adminUserService, NotificationService notificationService, AuthHelper authHelper) {
        this.adminUserService = adminUserService;
        this.notificationService = notificationService;
        this.authHelper = authHelper;
    }

    @PostMapping
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserDto created = adminUserService.createUser(request);
        Long adminId = authHelper.getCurrentUserId();
        if (adminId != null) {
            notificationService.createForUser(adminId, "New User Created",
                "User " + created.getFirstName() + " " + created.getLastName() + " (" + created.getEmail() + ") has been added as " + created.getRole() + ".",
                "user");
        }
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        return ResponseEntity.ok(adminUserService.updateUser(id, payload));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        adminUserService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
