package com.lavender.dto;

public class LoginResponse {

    private String token;
    private String refreshToken;
    private String role;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;

    public LoginResponse() {}

    public LoginResponse(String token, String refreshToken, String role, Long userId, String email, String firstName, String lastName, String phone) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.role = role;
        this.userId = userId;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}
