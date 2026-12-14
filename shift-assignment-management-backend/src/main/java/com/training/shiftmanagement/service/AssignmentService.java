package com.training.shiftmanagement.service;

import java.util.List;
import com.training.shiftmanagement.dto.AssignmentRequest;
import com.training.shiftmanagement.model.*;
import com.training.shiftmanagement.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AssignmentService {
    private final AssignmentRepository assignments;
    private final UserRepository users;
    private final ShiftRepository shifts;

    public AssignmentService(AssignmentRepository assignments, UserRepository users, ShiftRepository shifts) {
        this.assignments = assignments; this.users = users; this.shifts = shifts;
    }

    public ShiftAssignment assign(AssignmentRequest request, String managerEmail) {
        AppUser staff = users.findById(request.staffId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Staff member not found"));
        if (staff.getRole() != Role.STAFF)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only STAFF users can receive assignments");
        Shift newShift = shifts.findById(request.shiftId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shift not found"));

        List<ShiftAssignment> existing = assignments.findByStaffIdAndShiftDate(staff.getId(), request.shiftDate());
        for (ShiftAssignment assignment : existing) {
            Shift oldShift = shifts.findById(assignment.getShiftId()).orElse(null);
            if (oldShift != null &&
                newShift.getStartTime().isBefore(oldShift.getEndTime()) &&
                newShift.getEndTime().isAfter(oldShift.getStartTime())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Assignment rejected: this staff member already has an overlapping shift on this date");
            }
        }
        return assignments.save(new ShiftAssignment(staff.getId(), newShift.getId(), request.shiftDate(), managerEmail));
    }

    public List<ShiftAssignment> all() { return assignments.findAllByOrderByShiftDateAsc(); }
    public List<ShiftAssignment> forStaffEmail(String email) {
        AppUser staff = users.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return assignments.findByStaffId(staff.getId());
    }
}
