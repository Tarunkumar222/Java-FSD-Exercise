package com.training.shiftmanagement.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AssignmentRequest(@NotBlank String staffId, @NotBlank String shiftId, @NotNull LocalDate shiftDate) {}
