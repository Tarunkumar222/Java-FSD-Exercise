package com.training.shiftmanagement.model;

import java.time.LocalDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "assignments")
@CompoundIndex(name = "staff_date_idx", def = "{'staffId': 1, 'shiftDate': 1}")
public class ShiftAssignment {
    @Id
    private String id;
    private String staffId;
    private String shiftId;
    private LocalDate shiftDate;
    private String assignedByManagerId;

    public ShiftAssignment() {}
    public ShiftAssignment(String staffId, String shiftId, LocalDate shiftDate, String assignedByManagerId) {
        this.staffId = staffId;
        this.shiftId = shiftId;
        this.shiftDate = shiftDate;
        this.assignedByManagerId = assignedByManagerId;
    }
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getStaffId() { return staffId; }
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public String getShiftId() { return shiftId; }
    public void setShiftId(String shiftId) { this.shiftId = shiftId; }
    public LocalDate getShiftDate() { return shiftDate; }
    public void setShiftDate(LocalDate shiftDate) { this.shiftDate = shiftDate; }
    public String getAssignedByManagerId() { return assignedByManagerId; }
    public void setAssignedByManagerId(String assignedByManagerId) { this.assignedByManagerId = assignedByManagerId; }
}
