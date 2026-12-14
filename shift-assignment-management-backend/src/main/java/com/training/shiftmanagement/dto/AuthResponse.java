package com.training.shiftmanagement.dto;

public record AuthResponse(String token, String userId, String fullName, String email, String role) {}
