package com.training.shiftmanagement.controller;

import java.security.Principal;
import java.util.List;
import com.training.shiftmanagement.dto.AssignmentRequest;
import com.training.shiftmanagement.model.ShiftAssignment;
import com.training.shiftmanagement.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {
    private final AssignmentService service;
    public AssignmentController(AssignmentService service) { this.service = service; }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ShiftAssignment assign(@Valid @RequestBody AssignmentRequest request, Principal principal) {
        return service.assign(request, principal.getName());
    }

    @GetMapping
    @PreAuthorize("hasRole('MANAGER')")
    public List<ShiftAssignment> all() { return service.all(); }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STAFF')")
    public List<ShiftAssignment> mine(Principal principal) {
        // Resolve the logged-in staff account by email; do not accept another staff ID from the client.
        return service.forStaffEmail(principal.getName());
    }
}
