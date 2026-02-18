package com.lavender.service;

import com.lavender.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String frontendBaseUrl;
    private final String fromEmail;

    public EmailService(JavaMailSender mailSender,
                        @Value("${app.frontend.url:http://localhost:3000}") String frontendBaseUrl,
                        @Value("${spring.mail.username:}") String fromEmail) {
        this.mailSender = mailSender;
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/") ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1) : frontendBaseUrl;
        this.fromEmail = fromEmail;
    }

    public void sendWelcomeEmail(User user, String setPasswordToken) {
        String setPasswordLink = frontendBaseUrl + "/auth/set-password?token=" + setPasswordToken;
        String firstName = user.getFirstName() != null ? user.getFirstName() : "Guest";

        String subject = "Welcome to Lavender Salon - Set Your Password";
        String body = "Hello " + firstName + ",\n\n"
                + "Welcome to Lavender Salon! We're excited to have you on board.\n\n"
                + "Your account has been created. To get started, please set your password by clicking the link below:\n\n"
                + setPasswordLink + "\n\n"
                + "This link will expire in 24 hours. If you didn't request this account, please ignore this email.\n\n"
                + "Best regards,\n"
                + "The Lavender Salon Team";

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail.isEmpty() ? "noreply@lavendersalon.com" : fromEmail);
            message.setTo(user.getEmail());
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(EmailService.class).warn("Failed to send welcome email: {}", e.getMessage());
        }
    }

    public void sendBookingConfirmationEmail(String customerEmail, String customerName, String serviceName,
                                             String stylistName, String date, String timeSlot) {
        String subject = "Lavender Salon - Booking Confirmed";
        String body = "Hello " + (customerName != null ? customerName : "Customer") + ",\n\n"
                + "Your appointment has been confirmed!\n\n"
                + "Details:\n"
                + "- Service: " + (serviceName != null ? serviceName : "N/A") + "\n"
                + "- Stylist: " + (stylistName != null ? stylistName : "N/A") + "\n"
                + "- Date: " + (date != null ? date : "N/A") + "\n"
                + "- Time: " + (timeSlot != null ? timeSlot : "N/A") + "\n\n"
                + "We look forward to seeing you!\n\n"
                + "Best regards,\n"
                + "The Lavender Salon Team";

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail.isEmpty() ? "noreply@lavendersalon.com" : fromEmail);
            message.setTo(customerEmail);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(EmailService.class).warn("Failed to send booking confirmation email: {}", e.getMessage());
        }
    }

    public void sendLoginOtpEmail(String email, String otp) {
        String subject = "Lavender Salon - Your Login Verification Code";
        String body = "Hello,\n\n"
                + "Your one-time verification code for login is:\n\n"
                + "  " + otp + "\n\n"
                + "This code expires in 5 minutes. Do not share it with anyone.\n\n"
                + "If you did not request this login, please ignore this email.\n\n"
                + "Best regards,\n"
                + "The Lavender Salon Team";

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail.isEmpty() ? "noreply@lavendersalon.com" : fromEmail);
            message.setTo(email);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(EmailService.class).warn("Failed to send login OTP email: {}", e.getMessage());
            throw new RuntimeException("Failed to send verification email. Please try again.");
        }
    }
}
