package com.training.shiftmanagement.model;

import java.time.LocalTime;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "shifts")
public class Shift {
    @Id
    private String id;
    private String name;
    private LocalTime startTime;
    private LocalTime endTime;
    private String createdByManagerId;

    public Shift() {}
    public Shift(String name, LocalTime startTime, LocalTime endTime, String createdByManagerId) {
        this.name = name;
        this.startTime = startTime;
        this.endTime = endTime;
        this.createdByManagerId = createdByManagerId;
    }
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
    public String getCreatedByManagerId() { return createdByManagerId; }
    public void setCreatedByManagerId(String createdByManagerId) { this.createdByManagerId = createdByManagerId; }
}
