package com.training.shiftmanagement.service;

import com.training.shiftmanagement.dto.*;
import com.training.shiftmanagement.model.AppUser;
import com.training.shiftmanagement.model.Role;
import com.training.shiftmanagement.repository.UserRepository;
import com.training.shiftmanagement.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }

    public AuthResponse register(RegisterRequest request) {
        if (users.existsByEmailIgnoreCase(request.email()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        AppUser user = users.save(new AppUser(request.fullName(), request.email().toLowerCase(),
                encoder.encode(request.password()), Role.STAFF));
        return response(user);
    }

 public AuthResponse login(LoginRequest request) {

    String email = request.email().trim().toLowerCase();

    AppUser user = users.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Invalid email or password"
        ));

    if (!encoder.matches(request.password(), user.getPassword())) {
        throw new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Invalid email or password"
        );
    }

    return response(user);
}

    private AuthResponse response(AppUser user) {
        return new AuthResponse(jwt.generateToken(user.getEmail(), user.getRole().name()),
                user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
