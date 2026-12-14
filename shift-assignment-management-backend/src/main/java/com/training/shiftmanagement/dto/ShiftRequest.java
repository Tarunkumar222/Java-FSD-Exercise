package com.training.shiftmanagement.dto;

import java.time.LocalTime;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ShiftRequest(@NotBlank String name, @NotNull LocalTime startTime, @NotNull LocalTime endTime) {}
