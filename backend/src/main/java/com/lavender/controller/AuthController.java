package com.lavender.controller;

import com.lavender.dto.LoginRequest;
import com.lavender.dto.LoginResponse;
import com.lavender.dto.RegisterRequest;
import com.lavender.dto.SetPasswordRequest;
import com.lavender.dto.VerifyOtpRequest;
import com.lavender.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** Debug endpoint: returns current auth state. Use to verify JWT and role. */
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> body = new HashMap<>();
        body.put("authenticated", auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal()));
        if (auth != null && auth.getPrincipal() != null) {
            body.put("principal", auth.getName());
            body.put("authorities", auth.getAuthorities().stream()
                    .map(Object::toString)
                    .collect(Collectors.toList()));
        }
        return ResponseEntity.ok(body);
    }

    /** Step 1: Validate credentials and send OTP to email. */
    @PostMapping("/request-otp")
    public ResponseEntity<Map<String, Object>> requestOtp(@Valid @RequestBody LoginRequest request) {
        authService.requestLoginOtp(request);
        return ResponseEntity.ok(Map.of("sent", true, "message", "Verification code sent to your email"));
    }

    /** Step 2: Verify OTP and return JWT tokens. */
    @PostMapping("/verify-otp")
    public ResponseEntity<LoginResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.verifyLoginOtp(request));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        authService.requestLoginOtp(request);
        return ResponseEntity.ok(Map.of("sent", true, "message", "Verification code sent to your email"));
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/set-password")
    public ResponseEntity<Map<String, String>> setPassword(@Valid @RequestBody SetPasswordRequest request) {
        authService.setPassword(request.getToken(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password set successfully"));
    }
}
