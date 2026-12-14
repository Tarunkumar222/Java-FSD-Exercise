package com.training.shiftmanagement.service;

import java.util.List;
import com.training.shiftmanagement.dto.ShiftRequest;
import com.training.shiftmanagement.model.Shift;
import com.training.shiftmanagement.repository.ShiftRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ShiftService {
    private final ShiftRepository shifts;
    public ShiftService(ShiftRepository shifts) { this.shifts = shifts; }

    public Shift create(ShiftRequest request, String managerEmail) {
        if (!request.endTime().isAfter(request.startTime()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        return shifts.save(new Shift(request.name(), request.startTime(), request.endTime(), managerEmail));
    }
    public List<Shift> all() { return shifts.findAll(); }
    public Shift get(String id) {
        return shifts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shift not found"));
    }
    public Shift update(String id, ShiftRequest request) {
        if (!request.endTime().isAfter(request.startTime()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        Shift shift = get(id);
        shift.setName(request.name()); shift.setStartTime(request.startTime()); shift.setEndTime(request.endTime());
        return shifts.save(shift);
    }
    public void delete(String id) { shifts.delete(get(id)); }
}
