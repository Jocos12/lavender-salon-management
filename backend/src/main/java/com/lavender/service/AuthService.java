package com.lavender.service;

import com.lavender.dto.LoginRequest;
import com.lavender.dto.LoginResponse;
import com.lavender.dto.RegisterRequest;
import com.lavender.dto.VerifyOtpRequest;
import com.lavender.entity.LoginOtp;
import com.lavender.entity.PasswordResetToken;
import com.lavender.entity.User;
import com.lavender.repository.LoginOtpRepository;
import com.lavender.repository.PasswordResetTokenRepository;
import com.lavender.repository.UserRepository;
import com.lavender.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class AuthService {

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int OTP_LENGTH = 6;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final LoginOtpRepository loginOtpRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthService(UserRepository userRepository,
                       PasswordResetTokenRepository tokenRepository,
                       LoginOtpRepository loginOtpRepository,
                       EmailService emailService,
                       PasswordEncoder passwordEncoder, JwtUtil jwtUtil,
                       AuthenticationManager authenticationManager, UserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.loginOtpRepository = loginOtpRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    /** Step 1: Validate credentials and send OTP to email. */
    @Transactional
    public void requestLoginOtp(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        String email = request.getEmail().trim().toLowerCase();
        loginOtpRepository.deleteByEmail(email);

        String otp = generateOtp();
        LoginOtp entity = new LoginOtp();
        entity.setEmail(email);
        entity.setOtp(otp);
        entity.setExpiresAt(LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES));
        loginOtpRepository.save(entity);

        emailService.sendLoginOtpEmail(email, otp);
    }

    /** Step 2: Verify OTP and return JWT tokens. */
    @Transactional
    public LoginResponse verifyLoginOtp(VerifyOtpRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        String otp = request.getOtp().trim();

        LoginOtp otpEntity = loginOtpRepository
                .findByEmailAndOtpAndExpiresAtAfter(email, otp, LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("Invalid or expired verification code. Please request a new one."));

        loginOtpRepository.delete(otpEntity);

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        User user = userRepository.findByEmail(email).orElseThrow();

        String token = jwtUtil.generateToken(userDetails, user.getRole().name(), user.getId(),
                user.getFirstName(), user.getLastName(), user.getPhone());
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        LoginResponse res = new LoginResponse();
        res.setToken(token);
        res.setRefreshToken(refreshToken);
        res.setRole(user.getRole().name().toLowerCase());
        res.setUserId(user.getId());
        res.setEmail(user.getEmail());
        res.setFirstName(user.getFirstName());
        res.setLastName(user.getLastName());
        res.setPhone(user.getPhone());
        return res;
    }

    private static String generateOtp() {
        int min = (int) Math.pow(10, OTP_LENGTH - 1);
        int max = (int) Math.pow(10, OTP_LENGTH) - 1;
        return String.valueOf(ThreadLocalRandom.current().nextInt(min, max + 1));
    }

    public LoginResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhone(request.getPhone());
        user.setRole(User.Role.CUSTOMER);
        user.setStatus(User.UserStatus.ACTIVE);
        user = userRepository.save(user);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtUtil.generateToken(userDetails, user.getRole().name(), user.getId(),
                user.getFirstName(), user.getLastName(), user.getPhone());

        LoginResponse res = new LoginResponse();
        res.setToken(token);
        res.setRole("customer");
        res.setUserId(user.getId());
        res.setEmail(user.getEmail());
        res.setFirstName(user.getFirstName());
        res.setLastName(user.getLastName());
        res.setPhone(user.getPhone());
        return res;
    }

    @Transactional
    public void setPassword(String tokenValue, String newPassword) {
        PasswordResetToken token = tokenRepository
                .findByTokenAndExpiresAtAfter(tokenValue, LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));
        User user = token.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        tokenRepository.delete(token);
    }
}
