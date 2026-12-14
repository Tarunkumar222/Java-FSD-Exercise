package com.training.shiftmanagement.controller;

import java.security.Principal;
import java.util.List;
import com.training.shiftmanagement.dto.ShiftRequest;
import com.training.shiftmanagement.model.Shift;
import com.training.shiftmanagement.service.ShiftService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shifts")
public class ShiftController {
    private final ShiftService service;
    public ShiftController(ShiftService service) { this.service = service; }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public Shift create(@Valid @RequestBody ShiftRequest request, Principal principal) {
        return service.create(request, principal.getName());
    }

    @GetMapping
    public List<Shift> all() { return service.all(); }

    @GetMapping("/{id}")
    public Shift get(@PathVariable String id) { return service.get(id); }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public Shift update(@PathVariable String id, @Valid @RequestBody ShiftRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public void delete(@PathVariable String id) { service.delete(id); }
}
