
package com.training.user_registration.service;

import com.training.user_registration.dto.RegisterRequest;
import com.training.user_registration.dto.UpdateUserRequest;
import com.training.user_registration.dto.UserResponse;
import com.training.user_registration.model.Status;
import com.training.user_registration.model.User;
import com.training.user_registration.repository.UserRepository;
import com.training.user_registration.common.exception.DuplicateEmailException;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Register a new user
    public UserResponse register(RegisterRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException(
                    "An account with this email already exists");
        }

        User user = new User(
                request.getFirstName().trim(),
                request.getLastName().trim(),
                email,
                passwordEncoder.encode(request.getPassword()),
                request.getMobileNumber(),
                Status.ACTIVE
        );

        return toResponse(userRepository.save(user));
    }

    // Get all users
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get user by ID
    public UserResponse getUserById(String id) {
        return toResponse(findUser(id));
    }

    // Update user
    public UserResponse updateUser(
            String id,
            UpdateUserRequest request) {

        User user = findUser(id);

        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateEmailException(
                    "That email is already used by another user");
        }

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(email);
        user.setMobileNumber(request.getMobileNumber());

        return toResponse(userRepository.save(user));
    }

    // Delete user
    public void deleteUser(String id) {
        User user = findUser(id);
        userRepository.delete(user);
    }

    // Find user by ID
    private User findUser(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found with id: " + id));
    }

    // Normalize email
    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    // Convert User entity to UserResponse DTO
    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getMobileNumber()
        );
    }
}
