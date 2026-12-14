package com.training.shiftmanagement.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.training.shiftmanagement.model.Shift;

public interface ShiftRepository extends MongoRepository<Shift, String> {}
