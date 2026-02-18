package com.lavender.controller;

import com.lavender.dto.UserDto;
import com.lavender.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserDto>> getAll(@RequestParam(required = false) String role) {
        if (role != null && !role.isBlank()) {
            return ResponseEntity.ok(userService.getByRole(role));
        }
        return ResponseEntity.ok(userService.getAll());
    }

    @GetMapping("/stylists")
    public ResponseEntity<List<UserDto>> getStylists() {
        return ResponseEntity.ok(userService.getStylists());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getById(id));
    }
}
