package com.training.shiftmanagement.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.training.shiftmanagement.model.ShiftAssignment;

public interface AssignmentRepository extends MongoRepository<ShiftAssignment, String> {
    List<ShiftAssignment> findByStaffIdAndShiftDate(String staffId, LocalDate shiftDate);
    List<ShiftAssignment> findByStaffId(String staffId);
    List<ShiftAssignment> findAllByOrderByShiftDateAsc();
}
