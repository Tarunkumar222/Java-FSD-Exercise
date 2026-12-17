package com.example.approval_workflow_jwt.config;

import com.example.approval_workflow_jwt.model.User;
import com.example.approval_workflow_jwt.model.enums.Role;
import com.example.approval_workflow_jwt.repository.UserRepository;

import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;

@Configuration
public class RoleAccountInitializer {

    @Value("${app.bootstrap.admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap.admin.password:}")
    private String adminPassword;

    @Value("${app.bootstrap.reviewer.email:}")
    private String reviewerEmail;

    @Value("${app.bootstrap.reviewer.password:}")
    private String reviewerPassword;

    @Bean
    ApplicationRunner initializeRoleAccounts(
            UserRepository users,
            PasswordEncoder passwordEncoder) {

        return args -> {
            System.out.println("========== ROLE INITIALIZER RUNNING ==========");
System.out.println("Admin email configured: " + adminEmail);
System.out.println("Reviewer email configured: " + reviewerEmail);
            createAccount(users, passwordEncoder,
                    adminEmail, adminPassword, "System Admin", Role.ADMIN);

            createAccount(users, passwordEncoder,
                    reviewerEmail, reviewerPassword, "Test Reviewer", Role.REVIEWER);
        };
    }

    private void createAccount(
            UserRepository users,
            PasswordEncoder encoder,
            String email,
            String password,
            String name,
            Role role) {

        if (!StringUtils.hasText(email) && !StringUtils.hasText(password)) {
            return;
        }

        if (!StringUtils.hasText(email) || !StringUtils.hasText(password)) {
            throw new IllegalStateException(
                    "Both email and password must be configured for " + role);
        }

        String normalizedEmail = email.trim().toLowerCase();

        var existing = users.findByEmailIgnoreCase(normalizedEmail);

        if (existing.isPresent()) {
            if (existing.get().getRole() != role) {
                throw new IllegalStateException(
                        "Configured email already belongs to another role: "
                                + normalizedEmail);
            }
            return;
        }

        Instant now = Instant.now();

        User user = new User();
        user.setName(name);
        user.setEmail(normalizedEmail);
        user.setPasswordHash(encoder.encode(password));
        user.setRole(role);
        user.setActive(true);
        user.setActiveRequestCount(0);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        users.save(user);

        System.out.println(role + " account initialized: " + normalizedEmail);
    }
}